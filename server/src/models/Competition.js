import mongoose from 'mongoose';

const competitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    status: { type: String, default: '🔥 Active' },
    focus: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

export default mongoose.model('Competition', competitionSchema);
