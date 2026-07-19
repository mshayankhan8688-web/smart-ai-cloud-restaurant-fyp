import mongoose from 'mongoose';

const ordersByHourSchema = new mongoose.Schema(
  {
    hour: { type: String, required: true, unique: true },
    orders: { type: Number, required: true },
  },
  { timestamps: true, collection: 'ordersbyhours' }
);

export const OrdersByHour = mongoose.model('OrdersByHour', ordersByHourSchema);
