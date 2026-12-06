import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IOrder extends Document {
  orderNumber: string;
  userId?: string | null;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    postalCode?: string;
    notes?: string;
  };
  items: {
    productSlug: string;
    name: string;
    image: string;
    color: string;
    size: string;
    quantity: number;
    unitPriceBDT: number;
    unitPriceUSD: number;
  }[];
  currency: "BDT" | "USD";
  subtotalBDT: number;
  shippingBDT: number;
  discountBDT: number;
  totalBDT: number;
  subtotalUSD: number;
  shippingUSD: number;
  discountUSD: number;
  totalUSD: number;
  promoCode?: string;
  paymentMethod: "cod" | "card" | "bkash";
  paymentStatus: "pending" | "paid" | "authorized";
  orderStatus: "pending" | "confirmed" | "atelier_crafting" | "shipped" | "delivered" | "cancelled";
  trackingNumber?: string;
  courierName?: string;
  adminNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, index: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      country: { type: String, default: "Bangladesh" },
      postalCode: String,
      notes: String,
    },
    items: [
      {
        productSlug: String,
        name: String,
        image: String,
        color: String,
        size: String,
        quantity: Number,
        unitPriceBDT: Number,
        unitPriceUSD: Number,
      },
    ],
    currency: { type: String, enum: ["BDT", "USD"], default: "BDT" },
    subtotalBDT: Number,
    shippingBDT: Number,
    discountBDT: Number,
    totalBDT: Number,
    subtotalUSD: Number,
    shippingUSD: Number,
    discountUSD: Number,
    totalUSD: Number,
    promoCode: String,
    paymentMethod: { type: String, enum: ["cod", "card", "bkash"], default: "cod" },
    paymentStatus: { type: String, enum: ["pending", "paid", "authorized"], default: "pending" },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "atelier_crafting", "shipped", "delivered", "cancelled"],
      default: "confirmed",
    },
    trackingNumber: { type: String, default: "" },
    courierName: { type: String, default: "" },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
