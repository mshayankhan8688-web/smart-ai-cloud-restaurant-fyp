import mongoose from 'mongoose';

const revenueByCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    value: { type: Number, required: true },
    color: { type: String, required: true },
  },
  { timestamps: true, collection: 'revenuebycategories' }
);

export const RevenueByCategory = mongoose.model('RevenueByCategory', revenueByCategorySchema);
