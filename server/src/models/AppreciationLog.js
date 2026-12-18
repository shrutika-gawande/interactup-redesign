import mongoose from 'mongoose';

const appreciationLogSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' },
    memberName: { type: String, required: true, trim: true },
    delta: { type: String, required: true },
    reason: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export default mongoose.model('AppreciationLog', appreciationLogSchema);
