import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  image?: string;
  role: "customer" | "admin";
  provider: "google" | "credentials";
  wishlist: string[];
  addresses: {
    label: string;
    recipient: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    postalCode?: string;
    isDefault?: boolean;
  }[];
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String },
    image: { type: String },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    provider: { type: String, enum: ["google", "credentials"], default: "google" },
    wishlist: [{ type: String }],
    addresses: [
      {
        label: String,
        recipient: String,
        phone: String,
        address: String,
        city: String,
        country: String,
        postalCode: String,
        isDefault: Boolean,
      },
    ],
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
