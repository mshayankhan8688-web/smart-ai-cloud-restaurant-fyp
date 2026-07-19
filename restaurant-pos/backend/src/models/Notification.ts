import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['order', 'inventory', 'system', 'staff'],
      required: true,
    },
    read: { type: Boolean, default: false, index: true },
    createdAt: { type: Date, required: true, index: true },
  },
  { timestamps: false, collection: 'notifications' }
);

export const Notification = mongoose.model('Notification', notificationSchema);
