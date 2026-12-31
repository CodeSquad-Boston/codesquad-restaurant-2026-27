import 'dotenv/config';
import mongoose from 'mongoose';

// An append-only LEDGER (RWD-12). A diner's Stars balance is the SUM of their entries.
// We never store a "balance" number that could drift out of sync, and we never edit or delete an entry.
const pointsEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true }, // +50 for a featured photo, -200 for a redemption
    reason: { type: String, enum: ['featured-photo', 'redemption', 'order', 'adjustment'], required: true },
    ref: { type: mongoose.Schema.Types.ObjectId }, // the Photo or Promo this entry is about
  },
  { timestamps: true },
);
// One featured-photo payout per photo, enforced by the database (RWD-11: "featuring twice never pays twice")
pointsEntrySchema.index({ reason: 1, ref: 1 }, { unique: true, partialFilterExpression: { reason: 'featured-photo' } });

export const PointsEntry = mongoose.model('PointsEntry', pointsEntrySchema);
