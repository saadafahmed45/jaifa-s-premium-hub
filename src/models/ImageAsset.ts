import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IImageAsset extends Document {
  slug: string;
  filename: string;
  contentType: string;
  size: number;
  data: Buffer;
  alt: string;
  folder: string;
  uploadedBy?: string;
  createdAt: Date;
}

const ImageAssetSchema = new Schema<IImageAsset>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
    alt: { type: String, default: "JAIFA Fashion Editorial" },
    folder: { type: String, default: "editorial" },
    uploadedBy: { type: String, default: "system" },
  },
  { timestamps: true }
);

export const ImageAsset: Model<IImageAsset> =
  mongoose.models.ImageAsset || mongoose.model<IImageAsset>("ImageAsset", ImageAssetSchema);
