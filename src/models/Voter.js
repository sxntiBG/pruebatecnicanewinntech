import mongoose from 'mongoose'

const voterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    has_voted: { type: Boolean, default: false }
  },
  { timestamps: true }
)

export default mongoose.model('Voter', voterSchema)