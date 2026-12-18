import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    role: { type: String, default: 'Member', trim: true },
    tenure: { type: String, default: '2025–26', trim: true },
    tag: { type: String, default: 'The Newcomer', trim: true },
    appreciationPoints: { type: Number, default: 0 },
    demeritPoints: { type: Number, default: 0 },
    streakWins: { type: Number, default: 0 },
    isCommittee: { type: Boolean, default: true },
    offerRequested: { type: Boolean, default: false },
    offerEmail: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Member', memberSchema);
