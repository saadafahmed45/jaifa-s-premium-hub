import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IReview extends Document {
  productSlug?: string;
  productName: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  quote: string;
  verifiedPurchase: boolean;
  isFeatured: boolean;
}

const ReviewSchema = new Schema<IReview>(
  {
    productSlug: { type: String, index: true },
    productName: { type: String, required: true },
    authorName: { type: String, required: true },
    authorLocation: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    quote: { type: String, required: true },
    verifiedPurchase: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);
