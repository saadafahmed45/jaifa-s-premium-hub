export type CurrencyCode = "BDT" | "USD";

export type SizeOption = "XS" | "S" | "M" | "L" | "XL" | "Free Size" | "Bespoke";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSizeStock {
  size: SizeOption;
  stock: number;
}

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface ProductItem {
  _id?: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  craftStory: string;
  fabricCare: string;
  category: string;
  categoryLabel: string;
  collectionSlug: string;
  priceBDT: number;
  compareAtPriceBDT?: number | null;
  priceUSD: number;
  compareAtPriceUSD?: number | null;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isSignature?: boolean;
  colors: ProductColor[];
  sizes: ProductSizeStock[];
  images: ProductImage[];
  tags: string[];
  rating: number;
  reviewCount: number;
}

export interface CategoryItem {
  _id?: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  itemCount: number;
  displayOrder: number;
  isFeatured?: boolean;
}

export interface LookbookHotspot {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  label: string;
  productSlug: string;
}

export interface LookbookItem {
  _id?: string;
  slug: string;
  title: string;
  subtitle: string;
  season: string;
  image: string;
  story: string;
  hotspots: LookbookHotspot[];
}

export interface ReviewItem {
  _id?: string;
  productSlug?: string;
  productName: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  quote: string;
  verifiedPurchase: boolean;
  isFeatured?: boolean;
}

export interface CartItem {
  productSlug: string;
  name: string;
  subtitle: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  priceBDT: number;
  priceUSD: number;
}

export interface OrderItemPayload {
  productSlug: string;
  name: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  unitPriceBDT: number;
  unitPriceUSD: number;
}

export interface OrderRecord {
  _id?: string;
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
  items: OrderItemPayload[];
  currency: CurrencyCode;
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
  orderStatus:
    | "pending"
    | "confirmed"
    | "atelier_crafting"
    | "shipped"
    | "delivered"
    | "cancelled";
  trackingNumber?: string;
  courierName?: string;
  adminNotes?: string;
  createdAt?: string;
}

export interface CouponItem {
  _id?: string;
  code: string;
  discountType: "percent" | "fixed_bdt";
  value: number;
  minSpendBDT: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  description: string;
  expiresAt?: string | null;
}

export interface HeroSlideItem {
  _id?: string;
  id?: string;
  slug?: string;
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
  displayOrder?: number;
  isActive?: boolean;
}

export interface SliderSettingsConfig {
  autoplay: boolean;
  autoplayDelayMs: number;
  transitionSpeedMs: number;
  effect: "fade" | "slide";
  loop: boolean;
  showArrows: boolean;
  announcementText: string;
  showAnnouncement: boolean;
}

export interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  provider: "google" | "credentials";
  wishlistCount?: number;
  createdAt?: string;
}

