import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { Coupon } from "@/models/Coupon";
import { Review } from "@/models/Review";
import { HeroSlide } from "@/models/HeroSlide";
import { SiteSettings } from "@/models/SiteSettings";
import { ImageAsset } from "@/models/ImageAsset";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";
import {
  CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_SLIDER_SETTINGS,
  HERO_SLIDES,
  PRODUCTS,
  REVIEWS,
} from "@/data/catalog";

function buildAnalytics(
  products: { category: string; categoryLabel?: string }[],
  orders: { totalBDT?: number; orderStatus?: string; createdAt?: string | Date }[]
) {
  // Category share donut data
  const catMap = new Map<string, { label: string; count: number }>();
  for (const p of products) {
    const key = p.category || "other";
    const cur = catMap.get(key) || {
      label: p.categoryLabel || key,
      count: 0,
    };
    cur.count += 1;
    catMap.set(key, cur);
  }
  const categoryShare = Array.from(catMap.entries()).map(([slug, val]) => ({
    slug,
    label: val.label,
    count: val.count,
  }));

  // Fulfillment breakdown bars
  const statusKeys = ["confirmed", "atelier_crafting", "shipped", "delivered", "pending"];
  const fulfillmentBreakdown = statusKeys.map((status) => ({
    status,
    label: status.replace("_", " "),
    count: orders.filter((o) => o.orderStatus === status).length,
  }));

  // 6-month sales trend series
  const now = new Date();
  const months: { key: string; label: string; revenueBDT: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    months.push({ key, label, revenueBDT: 0 });
  }
  for (const ord of orders) {
    if (!ord.createdAt) continue;
    const d = new Date(ord.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const slot = months.find((m) => m.key === key);
    if (slot) slot.revenueBDT += Number(ord.totalBDT || 0);
  }

  return { categoryShare, fulfillmentBreakdown, salesTrend: months };
}

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    const analytics = buildAnalytics(PRODUCTS, []);
    return NextResponse.json({
      mongoConnected: false,
      stats: {
        productCount: PRODUCTS.length,
        orderCount: 0,
        revenueBDT: 0,
        customerCount: 1,
        imageCount: 0,
        subscriberCount: 0,
        couponCount: DEFAULT_COUPONS.length,
        reviewCount: REVIEWS.length,
      },
      ...analytics,
      orders: [],
      subscribers: [],
      products: PRODUCTS,
      categories: CATEGORIES,
      users: [],
      coupons: DEFAULT_COUPONS,
      reviews: REVIEWS,
      heroSlides: HERO_SLIDES,
      sliderSettings: DEFAULT_SLIDER_SETTINGS,
      images: [],
    });
  }

  const [
    products,
    categories,
    orders,
    users,
    coupons,
    reviews,
    heroSlides,
    settingsDoc,
    images,
    subscribers,
  ] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).lean(),
    Category.find().sort({ displayOrder: 1 }).lean(),
    Order.find().sort({ createdAt: -1 }).limit(100).lean(),
    User.find().select("_id name email role provider wishlist createdAt").sort({ createdAt: -1 }).lean(),
    Coupon.find().sort({ createdAt: -1 }).lean(),
    Review.find().sort({ createdAt: -1 }).lean(),
    HeroSlide.find().sort({ displayOrder: 1 }).lean(),
    SiteSettings.findOne({ key: "global" }).lean(),
    ImageAsset.find()
      .select("_id slug filename contentType size alt folder createdAt")
      .sort({ createdAt: -1 })
      .limit(80)
      .lean(),
    NewsletterSubscriber.find().sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  const effectiveProducts = products.length ? products : PRODUCTS;
  const effectiveCategories = categories.length ? categories : CATEGORIES;
  const revenueBDT = orders.reduce((sum, o) => sum + Number(o.totalBDT || 0), 0);
  const analytics = buildAnalytics(effectiveProducts, orders);

  return NextResponse.json({
    mongoConnected: true,
    stats: {
      productCount: effectiveProducts.length,
      orderCount: orders.length,
      revenueBDT,
      customerCount: users.length || 1,
      imageCount: images.length,
      subscriberCount: subscribers.length,
      couponCount: coupons.length || DEFAULT_COUPONS.length,
      reviewCount: reviews.length || REVIEWS.length,
    },
    ...analytics,
    orders,
    subscribers: subscribers.map((s) => ({
      email: s.email,
      source: s.source,
      createdAt: (s as unknown as { createdAt?: Date }).createdAt,
    })),
    products: effectiveProducts,
    categories: effectiveCategories,
    users: users.map((u) => ({
      _id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      provider: u.provider,
      wishlistCount: Array.isArray(u.wishlist) ? u.wishlist.length : 0,
      createdAt: u.createdAt,
    })),
    coupons: coupons.length ? coupons : DEFAULT_COUPONS,
    reviews: reviews.length ? reviews : REVIEWS,
    heroSlides: heroSlides.length ? heroSlides : HERO_SLIDES,
    sliderSettings: settingsDoc
      ? {
          autoplay: Boolean(settingsDoc.autoplay),
          autoplayDelayMs: Number(settingsDoc.autoplayDelayMs) || 6500,
          transitionSpeedMs: Number(settingsDoc.transitionSpeedMs) || 1100,
          effect: settingsDoc.effect === "slide" ? "slide" : "fade",
          loop: Boolean(settingsDoc.loop),
          showArrows: Boolean(settingsDoc.showArrows),
          announcementText:
            settingsDoc.announcementText || DEFAULT_SLIDER_SETTINGS.announcementText,
          showAnnouncement: Boolean(settingsDoc.showAnnouncement),
        }
      : DEFAULT_SLIDER_SETTINGS,
    images: images.map((img) => ({
      id: String(img._id),
      slug: img.slug,
      filename: img.filename,
      size: img.size,
      alt: img.alt,
      url: `/api/images/${img._id}`,
    })),
  });
}
