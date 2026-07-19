import mongoose from 'mongoose';

const orderItemModifierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    menuItemId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    notes: { type: String },
    status: {
      type: String,
      enum: ['pending', 'preparing', 'ready', 'served', 'cancelled'],
      default: 'pending',
    },
    modifiers: [orderItemModifierSchema],
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    tableNumber: { type: Number, required: true, index: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    serviceCharge: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'preparing', 'ready', 'served', 'paid', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'mobile', 'other'],
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    serverId: { type: String, required: true, index: true },
    serverName: { type: String, required: true },
    customerName: { type: String },
    customerCount: { type: Number, required: true },
    notes: { type: String },
    createdAt: { type: Date, required: true, index: true },
    updatedAt: { type: Date, required: true },
    completedAt: { type: Date },
    orderType: {
      type: String,
      enum: ['dine-in', 'takeaway', 'delivery'],
      required: true,
    },
  },
  { timestamps: false, collection: 'orders' }
);

export const Order = mongoose.model('Order', orderSchema);
