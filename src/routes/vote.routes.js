import { Router } from 'express'
import { castVote, listVotes, statistics } from '../controllers/vote.controller.js'
import { basicAuth } from '../middlewares/basicAuth.js'

const router = Router()

router.post('/', basicAuth, castVote)
router.get('/', listVotes)
router.get('/statistics', statistics)

export default router