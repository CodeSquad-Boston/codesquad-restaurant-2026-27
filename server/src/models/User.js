import 'dotenv/config';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false }, // never sent to the client
    role: { type: String, enum: ['diner', 'manager'], default: 'diner' },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }, // managers only
    home: { lat: Number, lng: Number }, // diners: default delivery spot
    bestMeals: [{ restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }, menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' } }], // RWD-05
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
