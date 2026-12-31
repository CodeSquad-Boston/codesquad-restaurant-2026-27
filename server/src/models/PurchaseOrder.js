import 'dotenv/config';
import mongoose from 'mongoose';

const purchaseOrderSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    source: { type: String, enum: ['manual', 'sous-chef'], default: 'manual' }, // BOH-18: who drafted it
    status: { type: String, enum: ['draft', 'submitted', 'paid', 'delivered', 'cancelled'], default: 'draft' },
    lines: [{ sku: String, name: String, cases: Number, priceCentsPerCase: Number, _id: false }],
    totalCents: Number,
    freshcoOrderId: String, // BOH-14
    payment: { provider: String, paymentIntentId: String, paidAt: Date }, // BOH-15
    processedEventIds: [String], // BOH-14: ignore duplicate webhooks
    agentReasoning: String, // BOH-18
  },
  { timestamps: true },
);

export const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);
