import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICategory extends Document {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  itemCount: number;
  displayOrder: number;
  isFeatured: boolean;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    itemCount: { type: Number, default: 0 },
    displayOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);
