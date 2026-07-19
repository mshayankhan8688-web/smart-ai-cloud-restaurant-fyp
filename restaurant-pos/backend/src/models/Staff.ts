import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'manager', 'chef', 'server', 'cashier'],
      required: true,
      index: true,
    },
    avatar: { type: String, default: '' },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on-leave'],
      default: 'active',
    },
    shift: {
      type: String,
      enum: ['morning', 'evening', 'night', 'flexible'],
      required: true,
    },
    startDate: { type: String, required: true },
    pin: { type: String, required: true },
  },
  { timestamps: true, collection: 'staff' }
);

export const Staff = mongoose.model('Staff', staffSchema);
