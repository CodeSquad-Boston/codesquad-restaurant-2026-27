import 'dotenv/config';
import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true }, // used in URLs: /restaurants/halsted-smokehouse
    name: { type: String, required: true },
    cuisine: { type: String, required: true, index: true },
    neighborhood: String,
    address: String,
    description: String,
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    rating: { type: Number, min: 0, max: 5 },
    priceLevel: { type: Number, min: 1, max: 4 }, // 1 = $, 4 = $$$$
    prepMinutes: Number,
    hours: { open: String, close: String }, // "11:00" / "22:00", Chicago time
    heroUrl: String, // card + header image
    emoji: String,
    color: String,
  },
  { timestamps: true },
);

/** Is the restaurant open at this moment? Handles places that close after midnight (e.g. 01:00). */
restaurantSchema.methods.isOpenAt = function isOpenAt(date = new Date()) {
  const chicago = date.toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour12: false, hour: '2-digit', minute: '2-digit' });
  const now = chicago.replace(/^24/, '00');
  const { open, close } = this.hours ?? {};
  if (!open || !close) return false;
  return open < close ? now >= open && now < close : now >= open || now < close;
};

export const Restaurant = mongoose.model('Restaurant', restaurantSchema);
