import Joi from 'joi'
import Candidate from '../models/Candidate.js'
import Voter from '../models/Voter.js'
import { buildPagination } from '../utils/pagination.js'

const candidateSchema = Joi.object({
  name: Joi.string().min(2).required(),
  party: Joi.string().allow(null, '').optional()
})

export async function createCandidate(req, res) {
  const { error, value } = candidateSchema.validate(req.body, { abortEarly: false })
  if (error) {
    const details = error.details.map(d => d.message)
    return res.status(400).json({ message: 'Datos inválidos', details })
  }

  // Restricción: un candidato no puede ser votante (se compara por nombre)
  const voterExists = await Voter.findOne({ name: value.name })
  if (voterExists) {
    return res.status(409).json({ message: 'El nombre ya está registrado como votante' })
  }

  try {
    const candidate = await Candidate.create(value)
    res.status(201).json(candidate)
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'El candidato ya existe' })
    }
    throw err
  }
}

export async function listCandidates(req, res) {
  const { page, limit, skip, sortOpt } = buildPagination(req.query)
  const filter = {}
  if (req.query.q) {
    filter.$or = [
      { name: { $regex: req.query.q, $options: 'i' } },
      { party: { $regex: req.query.q, $options: 'i' } }
    ]
  }

  const [items, total] = await Promise.all([
    Candidate.find(filter).sort(sortOpt).skip(skip).limit(limit),
    Candidate.countDocuments(filter)
  ])

  res.json({ page, limit, total, items })
}

export async function getCandidate(req, res) {
  const candidate = await Candidate.findById(req.params.id)
  if (!candidate) return res.status(404).json({ message: 'Candidato no encontrado' })
  res.json(candidate)
}

export async function deleteCandidate(req, res) {
  const deleted = await Candidate.findByIdAndDelete(req.params.id)
  if (!deleted) return res.status(404).json({ message: 'Candidato no encontrado' })
  res.json({ message: 'Candidato eliminado' })
}