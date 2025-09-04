import { Router } from 'express'
import { createCandidate, deleteCandidate, getCandidate, listCandidates } from '../controllers/candidate.controller.js'
import { basicAuth } from '../middlewares/basicAuth.js'

const router = Router()

router.post('/', basicAuth, createCandidate)
router.get('/', listCandidates)
router.get('/:id', getCandidate)
router.delete('/:id', basicAuth, deleteCandidate)

export default router