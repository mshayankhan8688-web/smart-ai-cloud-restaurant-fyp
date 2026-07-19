import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    number: { type: Number, required: true, unique: true },
    capacity: { type: Number, required: true },
    status: {
      type: String,
      enum: ['available', 'occupied', 'reserved', 'cleaning'],
      default: 'available',
      index: true,
    },
    section: { type: String, required: true },
    serverId: { type: String },
    orderId: { type: String },
  },
  { timestamps: true, collection: 'tables' }
);

export const Table = mongoose.model('Table', tableSchema);
