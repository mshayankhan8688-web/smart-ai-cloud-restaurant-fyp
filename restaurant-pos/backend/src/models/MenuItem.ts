import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true, index: true },
    image: { type: String, default: '' },
    available: { type: Boolean, default: true, index: true },
    preparationTime: { type: Number, required: true },
    allergens: [{ type: String }],
    isPopular: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'menuitems' }
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
