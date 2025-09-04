import Joi from 'joi'
import Voter from '../models/Voter.js'
import Candidate from '../models/Candidate.js'
import { buildPagination } from '../utils/pagination.js'

const voterSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required()
})

export async function createVoter(req, res) {
  const { error, value } = voterSchema.validate(req.body, { abortEarly: false })
  if (error) {
    const details = error.details.map(d => d.message)
    return res.status(400).json({ message: 'Datos inválidos', details })
  }

  // Restricción: un votante no puede ser candidato (se compara por nombre)
  const candidateExists = await Candidate.findOne({ name: value.name })
  if (candidateExists) {
    return res.status(409).json({ message: 'El nombre ya está registrado como candidato' })
  }

  try {
    const voter = await Voter.create(value)
    res.status(201).json(voter)
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'El correo ya está registrado' })
    }
    throw err
  }
}

export async function listVoters(req, res) {
  const { page, limit, skip, sortOpt } = buildPagination(req.query)
  const filter = {}
  if (req.query.q) {
    filter.$or = [
      { name: { $regex: req.query.q, $options: 'i' } },
      { email: { $regex: req.query.q, $options: 'i' } }
    ]
  }
  if (typeof req.query.has_voted !== 'undefined') {
    filter.has_voted = req.query.has_voted === 'true'
  }

  const [items, total] = await Promise.all([
    Voter.find(filter).sort(sortOpt).skip(skip).limit(limit),
    Voter.countDocuments(filter)
  ])

  res.json({ page, limit, total, items })
}

export async function getVoter(req, res) {
  const voter = await Voter.findById(req.params.id)
  if (!voter) return res.status(404).json({ message: 'Votante no encontrado' })
  res.json(voter)
}

export async function deleteVoter(req, res) {
  const deleted = await Voter.findByIdAndDelete(req.params.id)
  if (!deleted) return res.status(404).json({ message: 'Votante no encontrado' })
  res.json({ message: 'Votante eliminado' })
}