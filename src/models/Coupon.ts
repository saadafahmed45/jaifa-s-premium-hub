import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  discountType: "percent" | "fixed_bdt";
  value: number;
  minSpendBDT: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  description: string;
  expiresAt?: Date | null;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    discountType: { type: String, enum: ["percent", "fixed_bdt"], default: "percent" },
    value: { type: Number, required: true, min: 1 },
    minSpendBDT: { type: Number, default: 0 },
    maxUses: { type: Number, default: 500 },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: "Atelier Client Privilege" },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);
