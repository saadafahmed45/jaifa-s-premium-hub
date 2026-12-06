import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ILookbook extends Document {
  slug: string;
  title: string;
  subtitle: string;
  season: string;
  image: string;
  story: string;
  hotspots: {
    id: string;
    x: number;
    y: number;
    label: string;
    productSlug: string;
  }[];
}

const LookbookSchema = new Schema<ILookbook>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    season: { type: String, required: true },
    image: { type: String, required: true },
    story: { type: String, required: true },
    hotspots: [
      {
        id: String,
        x: Number,
        y: Number,
        label: String,
        productSlug: String,
      },
    ],
  },
  { timestamps: true }
);

export const Lookbook: Model<ILookbook> =
  mongoose.models.Lookbook || mongoose.model<ILookbook>("Lookbook", LookbookSchema);
