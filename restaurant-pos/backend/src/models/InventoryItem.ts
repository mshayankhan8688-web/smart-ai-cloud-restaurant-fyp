import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    unit: { type: String, required: true },
    quantity: { type: Number, required: true },
    minQuantity: { type: Number, required: true },
    maxQuantity: { type: Number, required: true },
    costPerUnit: { type: Number, required: true },
    supplier: { type: String, required: true },
    lastRestocked: { type: String, required: true },
    expiryDate: { type: String },
  },
  { timestamps: true, collection: 'inventoryitems' }
);

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
