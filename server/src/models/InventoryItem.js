import 'dotenv/config';
import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true }, // matches MenuItem.ingredients[].name
    unit: { type: String, required: true }, // lb, oz, each, slice
    onHand: { type: Number, required: true, min: 0 },
    parLevel: { type: Number, required: true, min: 0 }, // "we should always have at least this much"
    supplierSku: String, // FreshCo catalog SKU
  },
  { timestamps: true },
);
inventoryItemSchema.index({ restaurant: 1, name: 1 }, { unique: true });
inventoryItemSchema.virtual('status').get(function status() {
  if (this.onHand <= 0) return 'out';
  return this.onHand < this.parLevel ? 'low' : 'ok';
});
inventoryItemSchema.set('toJSON', { virtuals: true });

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
