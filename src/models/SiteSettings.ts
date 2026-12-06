import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISiteSettings extends Document {
  key: string;
  autoplay: boolean;
  autoplayDelayMs: number;
  transitionSpeedMs: number;
  effect: "fade" | "slide";
  loop: boolean;
  showArrows: boolean;
  announcementText: string;
  showAnnouncement: boolean;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    autoplay: { type: Boolean, default: true },
    autoplayDelayMs: { type: Number, default: 6500 },
    transitionSpeedMs: { type: Number, default: 1100 },
    effect: { type: String, enum: ["fade", "slide"], default: "fade" },
    loop: { type: Boolean, default: true },
    showArrows: { type: Boolean, default: true },
    announcementText: {
      type: String,
      default: "Complimentary Express Delivery Above ৳8,500 · Crafted in Dhaka Atelier",
    },
    showAnnouncement: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
