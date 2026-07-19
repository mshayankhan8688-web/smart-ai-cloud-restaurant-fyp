import mongoose from 'mongoose';

const topSellingItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    quantity: { type: Number, required: true },
    revenue: { type: Number, required: true },
  },
  { timestamps: true, collection: 'topsellingitems' }
);

export const TopSellingItem = mongoose.model('TopSellingItem', topSellingItemSchema);
