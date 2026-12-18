import mongoose from 'mongoose';

const offerRequestSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    memberName: { type: String, required: true },
    officialEmail: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'approved'], default: 'pending' }
  },
  { timestamps: true }
);

export default mongoose.model('OfferRequest', offerRequestSchema);
