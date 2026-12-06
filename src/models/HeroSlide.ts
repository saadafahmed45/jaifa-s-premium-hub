import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IHeroSlide extends Document {
  slug: string;
  eyebrow: string;
  headline: string;
  italicAccent: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  alt: string;
  displayOrder: number;
  isActive: boolean;
}

const HeroSlideSchema = new Schema<IHeroSlide>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    eyebrow: { type: String, required: true },
    headline: { type: String, required: true },
    italicAccent: { type: String, default: "" },
    description: { type: String, required: true },
    ctaLabel: { type: String, default: "Shop New Collection" },
    ctaHref: { type: String, default: "/shop" },
    secondaryLabel: { type: String, default: "Explore Lookbook" },
    secondaryHref: { type: String, default: "/#shop-the-look" },
    image: { type: String, required: true },
    alt: { type: String, default: "JAIFA Fashion Campaign" },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const HeroSlide: Model<IHeroSlide> =
  mongoose.models.HeroSlide || mongoose.model<IHeroSlide>("HeroSlide", HeroSlideSchema);
