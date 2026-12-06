import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Lookbook } from "@/models/Lookbook";
import { Review } from "@/models/Review";
import { ImageAsset } from "@/models/ImageAsset";
import { User } from "@/models/User";
import { Coupon } from "@/models/Coupon";
import { HeroSlide } from "@/models/HeroSlide";
import { SiteSettings } from "@/models/SiteSettings";
import {
  CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_SLIDER_SETTINGS,
  HERO_SLIDES,
  INSTAGRAM_POSTS,
  LOOKBOOKS,
  PRODUCTS,
  REVIEWS,
} from "@/data/catalog";
import type {
  CategoryItem,
  HeroSlideItem,
  LookbookItem,
  ProductItem,
  ReviewItem,
  SliderSettingsConfig,
} from "@/types/store";

function serializeDoc<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function getCategories(): Promise<CategoryItem[]> {
  try {
    const db = await connectDB();
    if (db) {
      const rows = await Category.find().sort({ displayOrder: 1 }).lean();
      if (rows.length > 0) {
        return serializeDoc<CategoryItem[]>(rows);
      }
    }
  } catch (err) {
    console.warn("[JAIFA] getCategories fallback:", err);
  }
  return CATEGORIES;
}

export interface ProductQueryFilter {
  category?: string;
  collection?: string;
  search?: string;
  size?: string;
  sale?: boolean;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
  newArrival?: boolean;
  bestSeller?: boolean;
  signature?: boolean;
  limit?: number;
}

export async function getProducts(filter: ProductQueryFilter = {}): Promise<ProductItem[]> {
  let items: ProductItem[] = PRODUCTS;

  try {
    const db = await connectDB();
    if (db) {
      const dbCount = await Product.countDocuments();
      if (dbCount > 0) {
        const docs = await Product.find().lean();
        items = serializeDoc<ProductItem[]>(docs);
      }
    }
  } catch (err) {
    console.warn("[JAIFA] getProducts fallback:", err);
  }

  let filtered = [...items];

  if (filter.category && filter.category !== "all") {
    filtered = filtered.filter((p) => p.category === filter.category);
  }

  if (filter.collection && filter.collection !== "all") {
    if (filter.collection === "new-arrivals") {
      filtered = filtered.filter((p) => p.isNewArrival || p.collectionSlug === "new-arrivals");
    } else if (filter.collection === "best-sellers") {
      filtered = filtered.filter((p) => p.isBestSeller);
    } else if (filter.collection === "signature") {
      filtered = filtered.filter((p) => p.isSignature || p.collectionSlug === "signature");
    } else if (filter.collection === "sale") {
      filtered = filtered.filter(
        (p) => Boolean(p.compareAtPriceBDT && p.compareAtPriceBDT > p.priceBDT)
      );
    } else {
      filtered = filtered.filter(
        (p) => p.collectionSlug === filter.collection || p.category === filter.collection
      );
    }
  }

  if (filter.newArrival) {
    filtered = filtered.filter((p) => p.isNewArrival);
  }
  if (filter.bestSeller) {
    filtered = filtered.filter((p) => p.isBestSeller);
  }
  if (filter.signature) {
    filtered = filtered.filter((p) => p.isSignature);
  }
  if (filter.sale) {
    filtered = filtered.filter(
      (p) => Boolean(p.compareAtPriceBDT && p.compareAtPriceBDT > p.priceBDT)
    );
  }
  if (filter.size && filter.size !== "all") {
    filtered = filtered.filter((p) =>
      p.sizes.some((s) => s.size === filter.size && s.stock > 0)
    );
  }
  if (filter.search) {
    const q = filter.search.toLowerCase().trim();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (filter.sort === "price-asc") {
    filtered.sort((a, b) => a.priceBDT - b.priceBDT);
  } else if (filter.sort === "price-desc") {
    filtered.sort((a, b) => b.priceBDT - a.priceBDT);
  } else if (filter.sort === "newest") {
    filtered.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
  } else {
    filtered.sort(
      (a, b) =>
        Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
        Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller))
    );
  }

  if (filter.limit && filter.limit > 0) {
    return filtered.slice(0, filter.limit);
  }

  return filtered;
}

export async function getProductBySlug(slug: string): Promise<ProductItem | null> {
  try {
    const db = await connectDB();
    if (db) {
      const doc = await Product.findOne({ slug }).lean();
      if (doc) return serializeDoc<ProductItem>(doc);
    }
  } catch (err) {
    console.warn("[JAIFA] getProductBySlug fallback:", err);
  }
  return PRODUCTS.find((p) => p.slug === slug) || null;
}

export async function getLookbooks(): Promise<LookbookItem[]> {
  try {
    const db = await connectDB();
    if (db) {
      const docs = await Lookbook.find().lean();
      if (docs.length > 0) return serializeDoc<LookbookItem[]>(docs);
    }
  } catch (err) {
    console.warn("[JAIFA] getLookbooks fallback:", err);
  }
  return LOOKBOOKS;
}

export async function getReviews(productSlug?: string): Promise<ReviewItem[]> {
  try {
    const db = await connectDB();
    if (db) {
      const query = productSlug ? { productSlug } : { isFeatured: true };
      const docs = await Review.find(query).sort({ createdAt: -1 }).lean();
      if (docs.length > 0) return serializeDoc<ReviewItem[]>(docs);
    }
  } catch (err) {
    console.warn("[JAIFA] getReviews fallback:", err);
  }
  return productSlug
    ? REVIEWS.filter((r) => r.productSlug === productSlug)
    : REVIEWS.filter((r) => r.isFeatured);
}

export async function getHeroSlides(activeOnly = true): Promise<HeroSlideItem[]> {
  try {
    const db = await connectDB();
    if (db) {
      const query = activeOnly ? { isActive: true } : {};
      const rows = await HeroSlide.find(query).sort({ displayOrder: 1 }).lean();
      if (rows.length > 0) {
        return serializeDoc<HeroSlideItem[]>(rows);
      }
    }
  } catch (err) {
    console.warn("[JAIFA] getHeroSlides fallback:", err);
  }
  return HERO_SLIDES;
}

export async function getSliderSettings(): Promise<SliderSettingsConfig> {
  try {
    const db = await connectDB();
    if (db) {
      const doc = await SiteSettings.findOne({ key: "global" }).lean();
      if (doc) {
        return {
          autoplay: Boolean(doc.autoplay),
          autoplayDelayMs: Number(doc.autoplayDelayMs) || 6500,
          transitionSpeedMs: Number(doc.transitionSpeedMs) || 1100,
          effect: doc.effect === "slide" ? "slide" : "fade",
          loop: Boolean(doc.loop),
          showArrows: Boolean(doc.showArrows),
          announcementText:
            doc.announcementText || DEFAULT_SLIDER_SETTINGS.announcementText,
          showAnnouncement: Boolean(doc.showAnnouncement),
        };
      }
    }
  } catch (err) {
    console.warn("[JAIFA] getSliderSettings fallback:", err);
  }
  return DEFAULT_SLIDER_SETTINGS;
}

export async function getStorefrontData() {
  const [heroSlides, sliderSettings, categories, allProducts, lookbooks, reviews] =
    await Promise.all([
      getHeroSlides(true),
      getSliderSettings(),
      getCategories(),
      getProducts(),
      getLookbooks(),
      getReviews(),
    ]);

  const newSeason = allProducts.filter((p) => p.isNewArrival).slice(0, 8);
  const bestSellers = allProducts.filter((p) => p.isBestSeller);

  return {
    heroSlides,
    sliderSettings,
    categories,
    newSeason: newSeason.length >= 4 ? newSeason : allProducts.slice(0, 8),
    bestSellers: bestSellers.length >= 4 ? bestSellers : allProducts.slice(0, 6),
    allProducts,
    lookbooks,
    reviews,
    instagramPosts: INSTAGRAM_POSTS,
  };
}

export async function seedDatabase(): Promise<{
  ok: boolean;
  message: string;
  counts?: {
    categories: number;
    products: number;
    lookbooks: number;
    reviews: number;
    imagesStored: number;
  };
}> {
  const db = await connectDB();
  if (!db) {
    return {
      ok: false,
      message: "MONGODB_URI is not configured or unreachable.",
    };
  }

  for (const cat of CATEGORIES) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
  }

  for (const prod of PRODUCTS) {
    await Product.findOneAndUpdate({ slug: prod.slug }, prod, { upsert: true, new: true });
  }

  for (const look of LOOKBOOKS) {
    await Lookbook.findOneAndUpdate({ slug: look.slug }, look, { upsert: true, new: true });
  }

  const existingReviews = await Review.countDocuments();
  if (existingReviews === 0) {
    await Review.insertMany(REVIEWS);
  }

  for (const coupon of DEFAULT_COUPONS) {
    await Coupon.findOneAndUpdate({ code: coupon.code }, coupon, {
      upsert: true,
      new: true,
    });
  }

  for (let i = 0; i < HERO_SLIDES.length; i++) {
    const s = HERO_SLIDES[i];
    const slug = s.slug || s.id || `slide-${i + 1}`;
    await HeroSlide.findOneAndUpdate(
      { slug },
      { ...s, slug, displayOrder: s.displayOrder ?? i + 1, isActive: true },
      { upsert: true, new: true }
    );
  }

  await SiteSettings.findOneAndUpdate(
    { key: "global" },
    { key: "global", ...DEFAULT_SLIDER_SETTINGS },
    { upsert: true, new: true }
  );

  // Ensure demo Atelier Admin account exists
  const adminEmail = (process.env.ADMIN_EMAILS || "atelier@jaifafashion.com")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("JaifaAtelier2026!", 10);
    await User.create({
      name: "JAIFA Atelier Director",
      email: adminEmail,
      passwordHash,
      role: "admin",
      provider: "credentials",
      wishlist: ["mehrunnisa-jamdani-three-piece", "noorjahan-velvet-phiran"],
      addresses: [],
    });
  }

  // Upload public/images/*.jpg into MongoDB ImageAsset storage
  let imagesStored = 0;
  try {
    const imagesDir = path.join(process.cwd(), "public", "images");
    const files = await fs.readdir(imagesDir);
    for (const file of files) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
      const slug = file.replace(/\.[^.]+$/, "");
      const existingAsset = await ImageAsset.findOne({ slug }).select("_id");
      if (!existingAsset) {
        const buffer = await fs.readFile(path.join(imagesDir, file));
        await ImageAsset.create({
          slug,
          filename: file,
          contentType: file.endsWith(".png")
            ? "image/png"
            : file.endsWith(".webp")
            ? "image/webp"
            : "image/jpeg",
          size: buffer.length,
          data: buffer,
          alt: `JAIFA Atelier — ${slug.replace(/-/g, " ")}`,
          folder: "atelier-seed",
          uploadedBy: "seed",
        });
      }
      imagesStored++;
    }
  } catch (err) {
    console.warn("[JAIFA Seed] Image upload warning:", err);
  }

  return {
    ok: true,
    message: "JAIFA database & MongoDB image storage seeded successfully.",
    counts: {
      categories: CATEGORIES.length,
      products: PRODUCTS.length,
      lookbooks: LOOKBOOKS.length,
      reviews: REVIEWS.length,
      imagesStored,
    },
  };
}
