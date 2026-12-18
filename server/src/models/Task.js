import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    points: { type: Number, required: true, min: 1 },
    description: { type: String, default: '', trim: true },
    claimedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }]
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);
