import 'dotenv/config';
import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    diner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    url: String, // /uploads/<file> (RWD-10)
    caption: { type: String, maxlength: 120 },
    status: { type: String, enum: ['pending', 'featured', 'rejected'], default: 'pending', index: true },
    reviewedAt: Date,
  },
  { timestamps: true },
);

export const Photo = mongoose.model('Photo', photoSchema);
