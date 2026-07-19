import mongoose from 'mongoose';

const salesRecordSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    revenue: { type: Number, required: true },
    orders: { type: Number, required: true },
    averageOrderValue: { type: Number, required: true },
    profit: { type: Number, required: true },
  },
  { timestamps: true, collection: 'salesrecords' }
);

export const SalesRecord = mongoose.model('SalesRecord', salesRecordSchema);
