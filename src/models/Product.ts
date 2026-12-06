import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IProduct extends Document {
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  craftStory: string;
  fabricCare: string;
  category: string;
  categoryLabel: string;
  collectionSlug: string;
  priceBDT: number;
  compareAtPriceBDT?: number | null;
  priceUSD: number;
  compareAtPriceUSD?: number | null;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isSignature: boolean;
  colors: { name: string; hex: string }[];
  sizes: { size: string; stock: number }[];
  images: { url: string; alt: string; isPrimary?: boolean }[];
  tags: string[];
  rating: number;
  reviewCount: number;
}

const ProductSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    craftStory: { type: String, required: true },
    fabricCare: { type: String, required: true },
    category: { type: String, required: true, index: true },
    categoryLabel: { type: String, required: true },
    collectionSlug: { type: String, required: true, index: true },
    priceBDT: { type: Number, required: true },
    compareAtPriceBDT: { type: Number, default: null },
    priceUSD: { type: Number, required: true },
    compareAtPriceUSD: { type: Number, default: null },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false },
    isSignature: { type: Boolean, default: false, index: true },
    colors: [{ name: String, hex: String }],
    sizes: [{ size: String, stock: Number }],
    images: [{ url: String, alt: String, isPrimary: Boolean }],
    tags: [{ type: String }],
    rating: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 12 },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", subtitle: "text", description: "text", tags: "text" });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
