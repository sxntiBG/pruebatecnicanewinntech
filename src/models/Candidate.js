import mongoose from 'mongoose'

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    party: { type: String, default: null, trim: true },
    votes: { type: Number, default: 0 }
  },
  { timestamps: true }
)

export default mongoose.model('Candidate', candidateSchema)