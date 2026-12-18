import mongoose from 'mongoose';

const peerReviewSchema = new mongoose.Schema(
  {
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    reviewerName: { type: String, required: true },
    targetMemberName: { type: String, required: true },
    project: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    feedback: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export default mongoose.model('PeerReview', peerReviewSchema);
