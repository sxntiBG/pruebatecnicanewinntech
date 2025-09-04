import Joi from 'joi'
import Vote from '../models/Vote.js'
import Voter from '../models/Voter.js'
import Candidate from '../models/Candidate.js'

const voteSchema = Joi.object({
  voter_id: Joi.string().required(),
  candidate_id: Joi.string().required()
})

export async function castVote(req, res) {
  const { error, value } = voteSchema.validate(req.body, { abortEarly: false })
  if (error) {
    const details = error.details.map(d => d.message)
    return res.status(400).json({ message: 'Datos inválidos', details })
  }

  const voter = await Voter.findById(value.voter_id)
  if (!voter) return res.status(404).json({ message: 'Votante no encontrado' })

  const candidate = await Candidate.findById(value.candidate_id)
  if (!candidate) return res.status(404).json({ message: 'Candidato no encontrado' })

  // Validaciones: que no haya votado previamente
  if (voter.has_voted) {
    return res.status(409).json({ message: 'El votante ya emitió su voto' })
  }

  // Integridad de datos: registrar voto, marcar has_voted, incrementar votos del candidato
  const session = await Vote.startSession()
  session.startTransaction()
  try {
    await Vote.create([
      { voter_id: voter._id, candidate_id: candidate._id }
    ], { session })

    await Voter.updateOne({ _id: voter._id }, { $set: { has_voted: true } }, { session })
    await Candidate.updateOne({ _id: candidate._id }, { $inc: { votes: 1 } }, { session })

    await session.commitTransaction()
    res.status(201).json({ message: 'Voto registrado' })
  } catch (err) {
    await session.abortTransaction()
    if (err.code === 11000) {
      return res.status(409).json({ message: 'El votante ya emitió su voto' })
    }
    throw err
  } finally {
    session.endSession()
  }
}

export async function listVotes(req, res) {
  const votes = await Vote.find()
    .populate('voter_id', 'name email')
    .populate('candidate_id', 'name party')
    .sort({ createdAt: -1 })
  res.json(votes)
}

export async function statistics(req, res) {
  // Total de votos por candidato + porcentaje
  const totalVotes = await Vote.countDocuments()
  const byCandidate = await Candidate.find().select('name party votes')
  const results = byCandidate.map(c => ({
    candidate_id: c._id,
    name: c.name,
    party: c.party,
    votes: c.votes,
    percentage: totalVotes > 0 ? Number(((c.votes / totalVotes) * 100).toFixed(2)) : 0
  }))

  const totalVotersVoted = await Voter.countDocuments({ has_voted: true })

  res.json({
    total_votes: totalVotes,
    total_voters_voted: totalVotersVoted,
    results
  })
}