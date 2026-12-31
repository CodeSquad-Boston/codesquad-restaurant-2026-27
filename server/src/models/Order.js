import 'dotenv/config';
import mongoose from 'mongoose';
import { ORDER_FLOW } from '@codesquad/shared';

const orderLineSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: String, // copied at order time so old orders still read right if the menu changes
    priceCents: Number, // unit price INCLUDING options, looked up by the server (never from the client)
    qty: { type: Number, min: 1, max: 20 },
    options: [String],
    notes: { type: String, maxlength: 140 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: Number, index: true }, // friendly ticket number for the kitchen board
    diner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    lines: { type: [orderLineSchema], validate: (v) => v.length > 0 },
    status: { type: String, enum: Object.keys(ORDER_FLOW), default: 'pending_payment', index: true },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
    totals: { subtotal: Number, discount: Number, tax: Number, deliveryFee: Number, tip: Number, total: Number },
    dropoff: { lat: Number, lng: Number, address: String },
    promoCode: String, // RWD-13
    payment: { provider: String, sessionId: String, paidAt: Date }, // FOH-15
    delivery: { provider: String, deliveryId: String, feeCents: Number, etaMinutes: Number }, // FOH-16
    placedAt: Date,
  },
  { timestamps: true },
);

export const Order = mongoose.model('Order', orderSchema);
