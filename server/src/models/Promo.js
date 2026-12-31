import 'dotenv/config';
import mongoose from 'mongoose';

const promoSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // e.g. SQUAD-7F3K2Q
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    catalogId: String, // which promoCatalog entry it came from
    discountCents: Number,
    minSubtotalCents: { type: Number, default: 0 },
    expiresAt: Date,
    usedAt: Date, // single use: set only after payment succeeds (RWD-13)
    usedOnOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  },
  { timestamps: true },
);

export const Promo = mongoose.model('Promo', promoSchema);
