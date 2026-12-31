import 'dotenv/config';
import mongoose from 'mongoose';

const optionChoiceSchema = new mongoose.Schema({ label: String, priceCents: { type: Number, default: 0 } }, { _id: false });
const optionGroupSchema = new mongoose.Schema(
  { name: String, type: { type: String, enum: ['single', 'multi'] }, required: Boolean, max: Number, choices: [optionChoiceSchema] },
  { _id: false },
);

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true },
    description: String,
    category: { type: String, required: true },
    priceCents: { type: Number, required: true, min: 0 }, // integer cents!
    tags: [String],
    photoUrl: String,
    isAvailable: { type: Boolean, default: true }, // false = 86'd (BOH-05 / BOH-13)
    options: [optionGroupSchema],
    // The recipe: what comes off the shelf when this dish starts cooking (BOH-12)
    ingredients: [{ name: String, qty: Number, unit: String, _id: false }],
    // Filled by the concierge embedding script (FOH-18). select:false keeps 384 numbers out of normal responses.
    embedding: { type: [Number], select: false },
  },
  { timestamps: true },
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
