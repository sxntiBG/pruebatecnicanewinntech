import mongoose from 'mongoose'

const voteSchema = new mongoose.Schema(
  {
    voter_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Voter', required: true, unique: true },
    candidate_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true }
  },
  { timestamps: true }
)

// índice para consultas por candidato
voteSchema.index({ candidate_id: 1 })

export default mongoose.model('Vote', voteSchema)