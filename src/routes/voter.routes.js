import { Router } from 'express'
import { createVoter, deleteVoter, getVoter, listVoters } from '../controllers/voter.controller.js'
import { basicAuth } from '../middlewares/basicAuth.js'

const router = Router()

router.post('/', basicAuth, createVoter)
router.get('/', listVoters)
router.get('/:id', getVoter)
router.delete('/:id', basicAuth, deleteVoter)

export default router