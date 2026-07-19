import mongoose from 'mongoose';

const menuCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    icon: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true, collection: 'menucategories' }
);

export const MenuCategory = mongoose.model('MenuCategory', menuCategorySchema);
