"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Database,
  DollarSign,
  Download,
  Edit3,
  Eye,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sliders,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/format";
import { SignInForm } from "@/components/auth/SignInForm";
import {
  CategoryShareChart,
  FulfillmentBarChart,
  SalesTrendChart,
} from "@/components/admin/DashboardCharts";
import { ProductFormDrawer } from "@/components/admin/ProductFormDrawer";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import type {
  AdminUserItem,
  CategoryItem,
  CouponItem,
  HeroSlideItem,
  OrderRecord,
  ProductItem,
  ReviewItem,
  SliderSettingsConfig,
} from "@/types/store";
import { DEFAULT_SLIDER_SETTINGS } from "@/data/catalog";

type AdminSection =
  | "analytics"
  | "users"
  | "products"
  | "categories"
  | "orders"
  | "coupons"
  | "reviews"
  | "hero-slides"
  | "slider-settings"
  | "images";

interface StoredImageMeta {
  id: string;
  slug: string;
  filename: string;
  size: number;
  alt: string;
  url: string;
}

interface SubscriberRow {
  email: string;
  source: string;
  createdAt?: string;
}

interface AnalyticsData {
  salesTrend: { key: string; label: string; revenueBDT: number }[];
  categoryShare: { slug: string; label: string; count: number }[];
  fulfillmentBreakdown: { status: string; label: string; count: number }[];
}

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "analytics", label: "ANALYTICS", icon: LayoutGrid },
  { id: "users", label: "USERS", icon: Users },
  { id: "products", label: "PRODUCTS", icon: ShoppingBag },
  { id: "categories", label: "CATEGORIES", icon: FolderTree },
  { id: "orders", label: "ORDERS", icon: DollarSign },
  { id: "coupons", label: "COUPONS", icon: Tag },
  { id: "reviews", label: "REVIEWS", icon: MessageSquare },
  { id: "hero-slides", label: "HERO SLIDES", icon: Layers },
  { id: "slider-settings", label: "SLIDER SETTINGS", icon: Sliders },
  { id: "images", label: "IMAGE VAULT", icon: ImageIcon },
];

const STATUS_BADGE_STYLES: Record<string, string> = {
  confirmed: "bg-[#E6F4EE] text-[#1D7350]",
  atelier_crafting: "bg-[#F4E1E3] text-[#9A5665]",
  shipped: "bg-[#E9F0FB] text-[#2B58A3]",
  delivered: "bg-[#342327] text-[#FDF7F5]",
  pending: "bg-[#FDF3E3] text-[#9B6A1F]",
  cancelled: "bg-[#FBEAEA] text-[#9A3A3A]",
};

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminStudioClient({
  googleEnabled,
  demoAuthEnabled,
}: {
  googleEnabled: boolean;
  demoAuthEnabled: boolean;
}) {
  const { data: session, status } = useSession();
  const [section, setSection] = useState<AdminSection>("analytics");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [mongoConnected, setMongoConnected] = useState(false);
  const [stats, setStats] = useState({
    productCount: 0,
    orderCount: 0,
    revenueBDT: 0,
    customerCount: 1,
    imageCount: 0,
    subscriberCount: 0,
    couponCount: 0,
    reviewCount: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    salesTrend: [],
    categoryShare: [],
    fulfillmentBreakdown: [],
  });
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>([]);
  const [sliderSettings, setSliderSettings] =
    useState<SliderSettingsConfig>(DEFAULT_SLIDER_SETTINGS);
  const [images, setImages] = useState<StoredImageMeta[]>([]);

  const [seeding, setSeeding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [notice, setNotice] = useState("");

  // Filters & Drawers
  const [productSearch, setProductSearch] = useState("");
  const [productCatFilter, setProductCatFilter] = useState("all");
  const [productDrawerOpen, setProductDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderPaymentFilter, setOrderPaymentFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const [usersTab, setUsersTab] = useState<"accounts" | "subscribers">("accounts");

  // Category Form (Create & Edit)
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    subtitle: "",
    description: "",
    image: "/images/cat-threepiece.jpg",
    displayOrder: "6",
  });

  // Coupon Form (Create & Edit)
  const [editingCouponCode, setEditingCouponCode] = useState<string | null>(null);
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "percent" as "percent" | "fixed_bdt",
    value: "15",
    minSpendBDT: "0",
    maxUses: "500",
    description: "",
  });

  // Hero Slide Form (Create & Edit)
  const [editingSlideSlug, setEditingSlideSlug] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState({
    eyebrow: "",
    headline: "",
    italicAccent: "",
    description: "",
    ctaLabel: "Shop Collection",
    ctaHref: "/shop",
    image: "/images/hero-1.jpg",
  });

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats");
    if (!res.ok) return;
    const data = await res.json();
    setMongoConnected(Boolean(data.mongoConnected));
    setStats(data.stats);
    setAnalytics({
      salesTrend: data.salesTrend || [],
      categoryShare: data.categoryShare || [],
      fulfillmentBreakdown: data.fulfillmentBreakdown || [],
    });
    setProducts(data.products || []);
    setCategories(data.categories || []);
    setOrders(data.orders || []);
    setUsers(data.users || []);
    setSubscribers(data.subscribers || []);
    setCoupons(data.coupons || []);
    setReviews(data.reviews || []);
    setHeroSlides(data.heroSlides || []);
    setSliderSettings(data.sliderSettings || DEFAULT_SLIDER_SETTINGS);
    setImages(data.images || []);
  }, []);

  useEffect(() => {
    if (session?.user?.role !== "admin") return;
    let active = true;
    fetch("/api/admin/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setMongoConnected(Boolean(data.mongoConnected));
        setStats(data.stats);
        setAnalytics({
          salesTrend: data.salesTrend || [],
          categoryShare: data.categoryShare || [],
          fulfillmentBreakdown: data.fulfillmentBreakdown || [],
        });
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setOrders(data.orders || []);
        setUsers(data.users || []);
        setSubscribers(data.subscribers || []);
        setCoupons(data.coupons || []);
        setReviews(data.reviews || []);
        setHeroSlides(data.heroSlides || []);
        setSliderSettings(data.sliderSettings || DEFAULT_SLIDER_SETTINGS);
        setImages(data.images || []);
      });
    return () => {
      active = false;
    };
  }, [session?.user?.role]);

  const handleSeed = async () => {
    setSeeding(true);
    setNotice("");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setNotice(
        data.ok
          ? `Seeded MongoDB: ${data.counts?.products} products & ${data.counts?.imagesStored} images stored.`
          : data.message || "Configure MONGODB_URI in .env.local first."
      );
      await loadStats();
    } finally {
      setSeeding(false);
    }
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "slide" | "category" | "vault" = "vault"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("alt", file.name);
      form.append("folder", target);
      const res = await fetch("/api/images/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Upload failed.");
      } else {
        setNotice(`Image stored in MongoDB: ${data.url}`);
        if (target === "slide") setSlideForm((s) => ({ ...s, image: data.url }));
        if (target === "category") setCategoryForm((c) => ({ ...c, image: data.url }));
        await loadStats();
      }
    } finally {
      setUploading(false);
    }
  };

  // Product quick actions
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductDrawerOpen(true);
  };

  const openEditProduct = (p: ProductItem) => {
    setEditingProduct(p);
    setProductDrawerOpen(true);
  };

  const handleToggleProductFlag = async (
    slug: string,
    field: "isNewArrival" | "isBestSeller" | "isSignature",
    val: boolean
  ) => {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: val }),
    });
    if (res.ok) {
      setNotice(`Updated ${slug}`);
      await loadStats();
    }
  };

  const handleDeleteProduct = async (slug: string) => {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice(`Removed ${slug}`);
      await loadStats();
    }
  };

  // Category actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingCatSlug ? "PATCH" : "POST";
    const res = await fetch("/api/categories", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingCatSlug ? { slug: editingCatSlug } : {}),
        name: categoryForm.name,
        subtitle: categoryForm.subtitle,
        description: categoryForm.description,
        image: categoryForm.image,
        displayOrder: Number(categoryForm.displayOrder) || 6,
      }),
    });
    if (res.ok) {
      setNotice(
        editingCatSlug
          ? `Updated category: ${categoryForm.name}`
          : `Saved category: ${categoryForm.name}`
      );
      setEditingCatSlug(null);
      setCategoryForm({
        name: "",
        subtitle: "",
        description: "",
        image: "/images/cat-threepiece.jpg",
        displayOrder: "6",
      });
      await loadStats();
    }
  };

  const handleStartEditCategory = (cat: CategoryItem) => {
    setEditingCatSlug(cat.slug);
    setCategoryForm({
      name: cat.name,
      subtitle: cat.subtitle,
      description: cat.description,
      image: cat.image,
      displayOrder: String(cat.displayOrder ?? 1),
    });
  };

  const handleDeleteCategory = async (slug: string) => {
    await fetch(`/api/categories?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    await loadStats();
  };

  // Order quick status
  const handleQuickOrderStatus = async (orderNumber: string, orderStatus: string) => {
    await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    setNotice(`Order ${orderNumber} -> ${orderStatus.replace("_", " ")}`);
    await loadStats();
  };

  // User & subscriber actions
  const handleToggleUserRole = async (id: string, currentRole: "customer" | "admin") => {
    const nextRole = currentRole === "admin" ? "customer" : "admin";
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: nextRole }),
    });
    setNotice(`Updated user role to ${nextRole}`);
    await loadStats();
  };

  const handleDeleteSubscriber = async (email: string) => {
    await fetch(`/api/newsletter?email=${encodeURIComponent(email)}`, {
      method: "DELETE",
    });
    await loadStats();
  };

  // Coupon actions
  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(couponForm),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(
        editingCouponCode
          ? `Updated coupon ${data.coupon.code}`
          : `Created coupon ${data.coupon.code}`
      );
      setEditingCouponCode(null);
      setCouponForm({
        code: "",
        discountType: "percent",
        value: "15",
        minSpendBDT: "0",
        maxUses: "500",
        description: "",
      });
      await loadStats();
    } else {
      setNotice(data.error || "Unable to save coupon.");
    }
  };

  const handleEditCoupon = (c: CouponItem) => {
    setEditingCouponCode(c.code);
    setCouponForm({
      code: c.code,
      discountType: c.discountType,
      value: String(c.value),
      minSpendBDT: String(c.minSpendBDT),
      maxUses: String(c.maxUses),
      description: c.description,
    });
  };

  const handleToggleCoupon = async (code: string, isActive: boolean) => {
    await fetch("/api/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, isActive }),
    });
    await loadStats();
  };

  const handleDeleteCoupon = async (code: string) => {
    await fetch(`/api/coupons?code=${encodeURIComponent(code)}`, { method: "DELETE" });
    await loadStats();
  };

  // Review actions
  const handleToggleReviewFeatured = async (id: string, isFeatured: boolean) => {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isFeatured }),
    });
    await loadStats();
  };

  const handleDeleteReview = async (id: string) => {
    await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadStats();
  };

  // Hero slides actions
  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingSlideSlug ? "PATCH" : "POST";
    const res = await fetch("/api/hero-slides", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingSlideSlug ? { slug: editingSlideSlug } : {}),
        ...slideForm,
        displayOrder: editingSlideSlug ? undefined : heroSlides.length + 1,
      }),
    });
    if (res.ok) {
      setNotice(
        editingSlideSlug
          ? `Updated slide: ${slideForm.headline}`
          : `Added campaign slide: ${slideForm.headline}`
      );
      setEditingSlideSlug(null);
      setSlideForm({
        eyebrow: "",
        headline: "",
        italicAccent: "",
        description: "",
        ctaLabel: "Shop Collection",
        ctaHref: "/shop",
        image: "/images/hero-1.jpg",
      });
      await loadStats();
    }
  };

  const handleEditSlide = (slide: HeroSlideItem) => {
    setEditingSlideSlug(slide.slug || slide.id || null);
    setSlideForm({
      eyebrow: slide.eyebrow,
      headline: slide.headline,
      italicAccent: slide.italicAccent,
      description: slide.description,
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
      image: slide.image,
    });
  };

  const handleToggleSlide = async (slug: string, isActive: boolean) => {
    await fetch("/api/hero-slides", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, isActive }),
    });
    await loadStats();
  };

  const handleDeleteSlide = async (slug: string) => {
    await fetch(`/api/hero-slides?slug=${encodeURIComponent(slug)}`, { method: "DELETE" });
    await loadStats();
  };

  // Slider settings save
  const handleSaveSliderSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sliderSettings),
      });
      if (res.ok) {
        setNotice("Slider & Storefront Settings saved to MongoDB.");
        await loadStats();
      } else {
        const d = await res.json();
        setNotice(d.error || "Unable to save settings.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF7F5] text-sm text-[#7D6368]">
        Loading Atelier Core...
      </div>
    );
  }

  if (session?.user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#FDF7F5] px-5 py-8">
        <div className="mx-auto max-w-lg">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#7D6368] hover:text-[#342327]"
          >
            ← Back to Storefront
          </Link>
        </div>
        {session?.user && (
          <div className="mx-auto mt-4 max-w-lg rounded-lg border border-[#9A5665] bg-[#F4E1E3] p-4 text-center text-xs text-[#342327]">
            Signed in as <strong>{session.user.email}</strong> (Customer role). Sign in
            with an authorized admin email below to unlock the Atelier Console.
          </div>
        )}
        <Suspense
          fallback={
            <div className="p-16 text-center text-sm text-[#7D6368]">
              Loading sign in...
            </div>
          }
        >
          <SignInForm
            googleEnabled={googleEnabled}
            demoAuthEnabled={demoAuthEnabled}
            mode="admin"
            defaultCallbackUrl="/admin"
          />
        </Suspense>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchCat = productCatFilter === "all" || p.category === productCatFilter;
    const matchQuery =
      !productSearch.trim() ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase());
    return matchCat && matchQuery;
  });

  const filteredOrders = orders.filter((o) => {
    const matchStatus =
      orderStatusFilter === "all" || o.orderStatus === orderStatusFilter;
    const matchPayment =
      orderPaymentFilter === "all" || o.paymentStatus === orderPaymentFilter;
    const q = orderSearch.toLowerCase().trim();
    const matchQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customer.name.toLowerCase().includes(q) ||
      o.customer.email.toLowerCase().includes(q) ||
      o.customer.phone.toLowerCase().includes(q);
    return matchStatus && matchPayment && matchQuery;
  });

  const lowStockProducts = products.filter((p) =>
    p.sizes.some((s) => s.stock <= 3)
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#FFFFFF] border-r border-[#DFC4C8] px-4 py-6">
      <div>
        <div className="px-3 pb-6">
          <span className="block text-[9px] font-medium uppercase tracking-[0.26em] text-[#7D6368]">
            ATELIER CORE
          </span>
          <Link
            href="/"
            className="mt-1 block font-serif text-xl tracking-[0.18em] text-[#342327]"
          >
            JAIFA SHOP
          </Link>
        </div>

        <nav className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[11px] font-medium tracking-[0.16em] transition-colors ${
                  active
                    ? "bg-[#342327] text-[#FDF7F5]"
                    : "text-[#7D6368] hover:bg-[#F4E1E3]/60 hover:text-[#342327]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#DFC4C8]/70 pt-4 space-y-2">
        <div className="px-2">
          <p className="truncate text-xs font-medium text-[#342327]">
            {session.user.name}
          </p>
          <p className="truncate text-[10px] text-[#7D6368]">
            {mongoConnected ? "MongoDB Connected" : "Local Fallback Mode"}
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center justify-between rounded-lg border border-[#DFC4C8] px-3 py-2 text-[11px] text-[#342327] hover:bg-[#F4E1E3]/50"
        >
          <span>View Storefront</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[11px] text-[#7D6368] hover:bg-[#F4E1E3]/50 hover:text-[#9A5665]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FDF7F5]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 bg-[#342327]/50 lg:hidden"
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full w-64 bg-[#FFFFFF]">
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-2 text-xs text-[#342327]"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <span className="font-serif text-lg tracking-[0.22em] text-[#342327]">
            JAIFA SHOP
          </span>
        </div>

        {notice && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-[#DFC4C8] bg-[#F4E1E3]/70 px-4 py-3 text-xs text-[#342327]">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#9A5665]" />
              <span>{notice}</span>
            </div>
            <button type="button" onClick={() => setNotice("")}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* ==================== 1. ANALYTICS (EXECUTIVE DASHBOARD) ==================== */}
        {section === "analytics" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#342327]">
                  Executive Dashboard
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#7D6368]">
                  Live updates on revenue flow, customer acquisitions, and stock inventory statistics.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-medium text-[#342327] hover:bg-[#F4E1E3]/50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${seeding ? "animate-spin" : ""}`} />
                  <span>{seeding ? "Seeding..." : "Seed DB"}</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#342327] px-4 py-2.5 text-xs font-medium text-[#FDF7F5] hover:bg-[#9A5665] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Product</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSection("orders")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#342327] hover:border-[#342327]"
                >
                  <span>View Orders</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="flex items-start justify-between rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7D6368]">
                    TOTAL REVENUE
                  </span>
                  <p className="mt-2 font-sans text-2xl font-semibold tabular-nums text-[#342327]">
                    {formatPrice(
                      stats.revenueBDT,
                      Math.round(stats.revenueBDT / 110),
                      "BDT"
                    )}
                  </p>
                  <p className="mt-2 text-[11px] text-[#1D7350]">
                    ↗ +12.4% <span className="text-[#7D6368]">vs last month</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F4EE] text-[#1D7350]">
                  <DollarSign className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7D6368]">
                    TOTAL ORDERS
                  </span>
                  <p className="mt-2 font-sans text-2xl font-semibold tabular-nums text-[#342327]">
                    {stats.orderCount}
                  </p>
                  <p className="mt-2 text-[11px] text-[#1D7350]">
                    ↗ +8.2% <span className="text-[#7D6368]">vs last month</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E9F0FB] text-[#2B58A3]">
                  <ShoppingBag className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7D6368]">
                    TOTAL CUSTOMERS
                  </span>
                  <p className="mt-2 font-sans text-2xl font-semibold tabular-nums text-[#342327]">
                    {stats.customerCount}
                  </p>
                  <p className="mt-2 text-[11px] text-[#1D7350]">
                    ↗ {stats.subscriberCount}{" "}
                    <span className="text-[#7D6368]">newsletter subscribers</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4E1E3] text-[#9A5665]">
                  <Users className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7D6368]">
                    ACTIVE CATALOG
                  </span>
                  <p className="mt-2 font-sans text-2xl font-semibold tabular-nums text-[#342327]">
                    {stats.productCount} items
                  </p>
                  <p className="mt-2 text-[11px] text-[#B87A1F]">
                    {lowStockProducts.length} low-stock{" "}
                    <span className="text-[#7D6368]">alerts</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FDF3E3] text-[#B87A1F]">
                  <Package className="h-4.5 w-4.5" />
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-8">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#9A5665]" />
                    <h2 className="font-serif text-xl text-[#342327]">
                      Sales Trend Over Time
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4E1E3] px-3 py-1 text-[10px] font-medium text-[#342327]">
                    Last 6 Months
                  </span>
                </div>
                <SalesTrendChart data={analytics.salesTrend} />
              </div>

              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-4">
                <div className="mb-3 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#9A5665]" />
                  <h2 className="font-serif text-xl text-[#342327]">Category Share</h2>
                </div>
                <CategoryShareChart data={analytics.categoryShare} />
              </div>
            </div>

            {/* Bottom Row: Recent Orders + Fulfillment + Low Stock Alerts */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-xl text-[#342327]">
                    Recent Storefront Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection("orders")}
                    className="text-xs font-medium text-[#342327] hover:text-[#9A5665]"
                  >
                    See all →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#7D6368]">
                    No storefront orders yet. Completed orders from /checkout will appear here in real time.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#DFC4C8]/70 text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                          <th className="py-2.5">Order ID</th>
                          <th className="py-2.5">Customer</th>
                          <th className="py-2.5">Price</th>
                          <th className="py-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFC4C8]/40">
                        {orders.slice(0, 5).map((ord) => (
                          <tr
                            key={ord.orderNumber}
                            onClick={() => setSelectedOrder(ord)}
                            className="cursor-pointer hover:bg-[#FDF7F5]"
                          >
                            <td className="py-3 font-medium text-[#342327]">
                              {ord.orderNumber}
                            </td>
                            <td className="py-3 text-[#342327]/85">
                              {ord.customer.name}
                            </td>
                            <td className="py-3 tabular-nums text-[#342327]">
                              {formatPrice(ord.totalBDT, ord.totalUSD, ord.currency)}
                            </td>
                            <td className="py-3 text-right">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                                  STATUS_BADGE_STYLES[ord.orderStatus] ||
                                  "bg-[#F4E1E3] text-[#342327]"
                                }`}
                              >
                                {ord.orderStatus.replace("_", " ")}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-5">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#9A5665]" />
                  <h2 className="font-serif text-xl text-[#342327]">
                    Fulfillment Status
                  </h2>
                </div>
                <FulfillmentBarChart data={analytics.fulfillmentBreakdown} />
              </div>
            </div>

            {lowStockProducts.length > 0 && (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#B87A1F]">
                    <AlertTriangle className="h-4 w-4" />
                    <h2 className="font-serif text-xl text-[#342327]">
                      Low Stock Inventory Alerts
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="text-xs text-[#7D6368] hover:text-[#342327]"
                  >
                    Manage Inventory →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {lowStockProducts.slice(0, 4).map((p) => {
                    const lowSizes = p.sizes.filter((s) => s.stock <= 3);
                    return (
                      <div
                        key={p.slug}
                        className="flex items-center justify-between rounded-lg border border-[#DFC4C8]/80 bg-[#FDF7F5] p-3"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate text-xs font-medium text-[#342327]">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-[#9A5665]">
                            {lowSizes.map((s) => `${s.size}: ${s.stock}`).join(" · ")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="shrink-0 rounded border border-[#342327] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
                        >
                          Restock
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== 2. USERS & SUBSCRIBERS ==================== */}
        {section === "users" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-3xl text-[#342327]">
                  Clients & Dispatch Subscribers
                </h1>
                <p className="mt-1 text-xs text-[#7D6368]">
                  Manage registered user roles and newsletter dispatch contacts.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUsersTab("accounts")}
                  className={`rounded-lg px-4 py-2 text-xs font-medium ${
                    usersTab === "accounts"
                      ? "bg-[#342327] text-[#FDF7F5]"
                      : "border border-[#DFC4C8] bg-[#FFFFFF] text-[#342327]"
                  }`}
                >
                  Registered Users ({users.length})
                </button>
                <button
                  type="button"
                  onClick={() => setUsersTab("subscribers")}
                  className={`rounded-lg px-4 py-2 text-xs font-medium ${
                    usersTab === "subscribers"
                      ? "bg-[#342327] text-[#FDF7F5]"
                      : "border border-[#DFC4C8] bg-[#FFFFFF] text-[#342327]"
                  }`}
                >
                  Subscribers ({subscribers.length})
                </button>
              </div>
            </div>

            {usersTab === "accounts" ? (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 overflow-x-auto">
                {users.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#7D6368]">
                    No user documents found in MongoDB yet. Click &ldquo;Seed DB&rdquo; in Analytics or sign in once MongoDB is connected.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DFC4C8] text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                        <th className="py-3">Name</th>
                        <th className="py-3">Email</th>
                        <th className="py-3">Provider</th>
                        <th className="py-3">Wishlist</th>
                        <th className="py-3">Role</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFC4C8]/50">
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td className="py-3.5 font-medium text-[#342327]">{u.name}</td>
                          <td className="py-3.5 text-[#7D6368]">{u.email}</td>
                          <td className="py-3.5 uppercase text-[10px] tracking-wider">
                            {u.provider}
                          </td>
                          <td className="py-3.5 tabular-nums">
                            {u.wishlistCount ?? 0} saved
                          </td>
                          <td className="py-3.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                u.role === "admin"
                                  ? "bg-[#342327] text-[#FDF7F5]"
                                  : "bg-[#F4E1E3] text-[#342327]"
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleUserRole(u._id, u.role)}
                              className="rounded border border-[#DFC4C8] px-3 py-1 text-[10px] uppercase tracking-wider hover:border-[#342327]"
                            >
                              Make {u.role === "admin" ? "Customer" : "Admin"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#342327]">
                    Atelier Dispatch Subscribers
                  </span>
                  {subscribers.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          "jaifa-subscribers.csv",
                          [
                            ["Email", "Source", "Subscribed At"],
                            ...subscribers.map((s) => [
                              s.email,
                              s.source,
                              s.createdAt || "",
                            ]),
                          ]
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC4C8] px-3 py-1.5 text-xs hover:border-[#342327]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>

                {subscribers.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#7D6368]">
                    No newsletter subscribers yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#DFC4C8]/50">
                    {subscribers.map((sub) => (
                      <div
                        key={sub.email}
                        className="flex items-center justify-between py-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#342327]">{sub.email}</p>
                          <p className="text-[11px] text-[#7D6368]">
                            Source: {sub.source}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubscriber(sub.email)}
                          className="rounded p-1.5 text-[#7D6368] hover:text-[#9A3A3A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. PRODUCTS (FULL E-COMMERCE INVENTORY TABLE + EDIT DRAWER) ==================== */}
        {section === "products" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-3xl text-[#342327]">
                  Products & Inventory
                </h1>
                <p className="mt-1 text-xs text-[#7D6368]">
                  Edit garment pricing, size stock matrices, color swatches, and gallery photography.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-2 rounded-lg bg-[#342327] px-5 py-2.5 text-xs font-medium text-[#FDF7F5] hover:bg-[#9A5665]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>

            {/* Search & Filter Strip */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-2 text-xs focus:border-[#342327] focus:outline-none"
              />
              <select
                value={productCatFilter}
                onChange={(e) => setProductCatFilter(e.target.value)}
                className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2 text-xs"
              >
                <option value="all">All Categories ({products.length})</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Structured E-Commerce Table */}
            <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DFC4C8] bg-[#FDF7F5]/80 text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                    <th className="px-5 py-3.5">Piece</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Badges</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFC4C8]/50">
                  {filteredProducts.map((p) => {
                    const totalStock = p.sizes.reduce((s, row) => s + row.stock, 0);
                    const hasLow = p.sizes.some((row) => row.stock <= 3);
                    return (
                      <tr key={p.slug} className="hover:bg-[#FDF7F5]/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded border border-[#DFC4C8]">
                              <Image
                                src={p.images[0]?.url || "/images/cat-threepiece.jpg"}
                                alt={p.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-serif text-base text-[#342327]">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-[#7D6368]">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#342327]">{p.categoryLabel}</td>
                        <td className="px-4 py-3.5 tabular-nums">
                          <span className="font-medium text-[#342327]">
                            {formatPrice(p.priceBDT, p.priceUSD, "BDT")}
                          </span>
                          {p.compareAtPriceBDT && (
                            <span className="ml-1.5 text-[11px] text-[#7D6368] line-through">
                              ৳{p.compareAtPriceBDT.toLocaleString("en-IN")}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-medium tabular-nums text-[#342327]">
                            {totalStock} units
                          </span>
                          {hasLow && (
                            <span className="ml-2 rounded-full bg-[#FDF3E3] px-2 py-0.5 text-[10px] text-[#B87A1F]">
                              Low
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleProductFlag(
                                  p.slug,
                                  "isNewArrival",
                                  !p.isNewArrival
                                )
                              }
                              className={`rounded-full px-2.5 py-0.5 text-[10px] ${
                                p.isNewArrival
                                  ? "bg-[#342327] text-[#FDF7F5]"
                                  : "border border-[#DFC4C8] text-[#7D6368]"
                              }`}
                            >
                              New
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleProductFlag(
                                  p.slug,
                                  "isBestSeller",
                                  !p.isBestSeller
                                )
                              }
                              className={`rounded-full px-2.5 py-0.5 text-[10px] ${
                                p.isBestSeller
                                  ? "bg-[#9A5665] text-[#FDF7F5]"
                                  : "border border-[#DFC4C8] text-[#7D6368]"
                              }`}
                            >
                              Best
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleProductFlag(
                                  p.slug,
                                  "isSignature",
                                  !p.isSignature
                                )
                              }
                              className={`rounded-full px-2.5 py-0.5 text-[10px] ${
                                p.isSignature
                                  ? "bg-[#F4E1E3] text-[#342327] font-medium"
                                  : "border border-[#DFC4C8] text-[#7D6368]"
                              }`}
                            >
                              Sig
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-medium text-[#342327] hover:border-[#342327]"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <Link
                              href={`/product/${p.slug}`}
                              target="_blank"
                              aria-label={`View ${p.name}`}
                              className="rounded-lg border border-[#DFC4C8] p-1.5 text-[#7D6368] hover:text-[#342327]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.slug)}
                              aria-label={`Delete ${p.name}`}
                              className="rounded-lg p-1.5 text-[#7D6368] hover:bg-[#FBEAEA] hover:text-[#9A3A3A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 4. CATEGORIES (WITH EDIT SUPPORT) ==================== */}
        {section === "categories" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#342327]">Categories</h1>
              <p className="mt-1 text-xs text-[#7D6368]">
                Create, edit, or reorder storefront category showcases.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleSaveCategory}
                className="space-y-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-5 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#342327]">
                    {editingCatSlug ? `Edit: ${editingCatSlug}` : "+ Add Category"}
                  </h2>
                  {editingCatSlug && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatSlug(null);
                        setCategoryForm({
                          name: "",
                          subtitle: "",
                          description: "",
                          image: "/images/cat-threepiece.jpg",
                          displayOrder: "6",
                        });
                      }}
                      className="text-xs text-[#9A5665] underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <input
                  required
                  type="text"
                  placeholder="Category Name (e.g. Abaya & Nikab)"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm((c) => ({ ...c, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Subtitle"
                    value={categoryForm.subtitle}
                    onChange={(e) =>
                      setCategoryForm((c) => ({ ...c, subtitle: e.target.value }))
                    }
                    className="col-span-2 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Order"
                    value={categoryForm.displayOrder}
                    onChange={(e) =>
                      setCategoryForm((c) => ({ ...c, displayOrder: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={categoryForm.image}
                    onChange={(e) =>
                      setCategoryForm((c) => ({ ...c, image: e.target.value }))
                    }
                    className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                  />
                  <label className="cursor-pointer rounded-lg border border-[#DFC4C8] bg-[#F4E1E3]/60 px-3 py-2 text-xs">
                    {uploading ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImage(e, "category")}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description..."
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm((c) => ({ ...c, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={!mongoConnected}
                  className="w-full rounded-lg bg-[#342327] py-3 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-45"
                >
                  {editingCatSlug ? "Update Category" : "Save Category"}
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {categories.map((cat) => (
                  <div
                    key={cat.slug}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded border border-[#DFC4C8]">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg text-[#342327]">{cat.name}</h3>
                        <p className="text-xs text-[#7D6368]">
                          /{cat.slug} · Order #{cat.displayOrder} · {cat.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditCategory(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DFC4C8] px-3 py-1.5 text-[11px] text-[#342327] hover:border-[#342327]"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.slug)}
                        className="rounded-lg p-2 text-[#7D6368] hover:bg-[#FBEAEA] hover:text-[#9A3A3A]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. ORDERS (FULL E-COMMERCE ORDER MANAGEMENT SYSTEM) ==================== */}
        {section === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-3xl text-[#342327]">
                  Order Management System
                </h1>
                <p className="mt-1 text-xs text-[#7D6368]">
                  Inspect client orders, print packing slips, assign courier tracking, and update payment & fulfillment states.
                </p>
              </div>
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "jaifa-orders.csv",
                      [
                        [
                          "Order Number",
                          "Customer",
                          "Email",
                          "Phone",
                          "City",
                          "Payment Method",
                          "Payment Status",
                          "Order Status",
                          "Total",
                          "Currency",
                        ],
                        ...filteredOrders.map((o) => [
                          o.orderNumber,
                          o.customer.name,
                          o.customer.email,
                          o.customer.phone,
                          o.customer.city,
                          o.paymentMethod,
                          o.paymentStatus,
                          o.orderStatus,
                          String(o.currency === "USD" ? o.totalUSD : o.totalBDT),
                          o.currency,
                        ]),
                      ]
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#342327] hover:border-[#342327]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {/* Order Status Summary Counters */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Total Orders", val: orders.length, filter: "all" },
                {
                  label: "Confirmed & Crafting",
                  val: orders.filter(
                    (o) =>
                      o.orderStatus === "confirmed" ||
                      o.orderStatus === "atelier_crafting" ||
                      o.orderStatus === "pending"
                  ).length,
                  filter: "confirmed",
                },
                {
                  label: "In Transit / Shipped",
                  val: orders.filter((o) => o.orderStatus === "shipped").length,
                  filter: "shipped",
                },
                {
                  label: "Delivered",
                  val: orders.filter((o) => o.orderStatus === "delivered").length,
                  filter: "delivered",
                },
              ].map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => setOrderStatusFilter(card.filter)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    orderStatusFilter === card.filter
                      ? "border-[#342327] bg-[#FFFFFF]"
                      : "border-[#DFC4C8] bg-[#FFFFFF]/80 hover:border-[#342327]/50"
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                    {card.label}
                  </span>
                  <p className="mt-1 font-serif text-2xl tabular-nums text-[#342327]">
                    {card.val}
                  </p>
                </button>
              ))}
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-4 sm:flex-row">
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order #, Customer Name, Email, or Phone..."
                className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-2 text-xs focus:border-[#342327] focus:outline-none"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="atelier_crafting">Atelier Crafting</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                value={orderPaymentFilter}
                onChange={(e) => setOrderPaymentFilter(e.target.value)}
                className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              >
                <option value="all">All Payments</option>
                <option value="pending">Payment Pending</option>
                <option value="authorized">Authorized</option>
                <option value="paid">Paid</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-12 text-center text-sm text-[#7D6368]">
                No orders match your current search or filter.
              </div>
            ) : (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFC4C8] bg-[#FDF7F5]/80 text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-4 py-3.5">Customer & City</th>
                      <th className="px-4 py-3.5">Items</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Fulfillment</th>
                      <th className="px-5 py-3.5 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFC4C8]/50">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.orderNumber} className="hover:bg-[#FDF7F5]/60">
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="font-semibold text-[#9A5665] hover:underline"
                          >
                            {ord.orderNumber}
                          </button>
                          {ord.trackingNumber && (
                            <p className="text-[10px] text-[#7D6368]">
                              {ord.courierName || "Courier"}: {ord.trackingNumber}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-[#342327]">{ord.customer.name}</p>
                          <p className="text-[11px] text-[#7D6368]">
                            {ord.customer.city}, {ord.customer.country} ·{" "}
                            {ord.customer.phone}
                          </p>
                        </td>
                        <td className="px-4 py-4 tabular-nums text-[#342327]">
                          {ord.items.reduce((sum, i) => sum + i.quantity, 0)} piece(s)
                        </td>
                        <td className="px-4 py-4">
                          <span className="uppercase text-[10px] font-medium text-[#342327]">
                            {ord.paymentMethod}
                          </span>
                          <span className="block text-[10px] capitalize text-[#7D6368]">
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-medium tabular-nums text-[#342327]">
                          {formatPrice(ord.totalBDT, ord.totalUSD, ord.currency)}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) =>
                              handleQuickOrderStatus(ord.orderNumber, e.target.value)
                            }
                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize focus:outline-none ${
                              STATUS_BADGE_STYLES[ord.orderStatus] || "bg-[#F4E1E3]"
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="atelier_crafting">Atelier Crafting</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-medium text-[#342327] hover:border-[#342327]"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==================== 6. COUPONS (WITH EDIT SUPPORT) ==================== */}
        {section === "coupons" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#342327]">
                Coupons & Privileges
              </h1>
              <p className="mt-1 text-xs text-[#7D6368]">
                Create, edit, or pause percentage and fixed-amount promo codes validated live at checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleSaveCoupon}
                className="space-y-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-5 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#342327]">
                    {editingCouponCode ? `Edit: ${editingCouponCode}` : "+ Create Coupon"}
                  </h2>
                  {editingCouponCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponCode(null);
                        setCouponForm({
                          code: "",
                          discountType: "percent",
                          value: "15",
                          minSpendBDT: "0",
                          maxUses: "500",
                          description: "",
                        });
                      }}
                      className="text-xs text-[#9A5665] underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <input
                  required
                  type="text"
                  disabled={Boolean(editingCouponCode)}
                  placeholder="Code (e.g. EID15)"
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm((c) => ({ ...c, code: e.target.value.toUpperCase() }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm uppercase disabled:opacity-60"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) =>
                      setCouponForm((c) => ({
                        ...c,
                        discountType:
                          e.target.value === "fixed_bdt" ? "fixed_bdt" : "percent",
                      }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-xs"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed_bdt">Fixed (৳ BDT)</option>
                  </select>
                  <input
                    required
                    type="number"
                    placeholder="Value"
                    value={couponForm.value}
                    onChange={(e) =>
                      setCouponForm((c) => ({ ...c, value: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Min Spend (BDT)"
                    value={couponForm.minSpendBDT}
                    onChange={(e) =>
                      setCouponForm((c) => ({ ...c, minSpendBDT: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max Redemptions"
                    value={couponForm.maxUses}
                    onChange={(e) =>
                      setCouponForm((c) => ({ ...c, maxUses: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Description (e.g. Festive 15% Off)"
                  value={couponForm.description}
                  onChange={(e) =>
                    setCouponForm((c) => ({ ...c, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={!mongoConnected}
                  className="w-full rounded-lg bg-[#342327] py-3 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-45"
                >
                  {editingCouponCode ? "Update Coupon" : "Create Coupon"}
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="rounded bg-[#F4E1E3] px-2.5 py-1 text-xs font-semibold tracking-widest text-[#342327]">
                          {c.code}
                        </span>
                        <span className="text-xs font-medium text-[#9A5665]">
                          {c.discountType === "percent"
                            ? `${c.value}% Off`
                            : `৳${c.value} Off`}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#342327]">{c.description}</p>
                      <p className="text-[11px] text-[#7D6368]">
                        Min spend ৳{c.minSpendBDT} · Used {c.usedCount}/{c.maxUses}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditCoupon(c)}
                        className="rounded-lg border border-[#DFC4C8] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-[#342327]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCoupon(c.code, !c.isActive)}
                        className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase ${
                          c.isActive
                            ? "bg-[#E6F4EE] text-[#1D7350]"
                            : "bg-[#F4E1E3] text-[#7D6368]"
                        }`}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="rounded p-1.5 text-[#7D6368] hover:bg-[#FBEAEA] hover:text-[#9A3A3A]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. REVIEWS ==================== */}
        {section === "reviews" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#342327]">
                Reviews & Testimonials
              </h1>
              <p className="mt-1 text-xs text-[#7D6368]">
                Approve client reviews and feature select notes in the homepage carousel.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {reviews.map((rev, idx) => (
                <div
                  key={rev._id || `${rev.authorName}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#9A5665]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#7D6368]">
                        {rev.productName}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-lg text-[#342327]">
                      {rev.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#342327]/80">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#DFC4C8]/60 pt-3">
                    <span className="text-xs font-medium text-[#342327]">
                      {rev.authorName} · {rev.authorLocation}
                    </span>
                    {rev._id && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleReviewFeatured(rev._id!, !rev.isFeatured)
                          }
                          className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                            rev.isFeatured
                              ? "bg-[#342327] text-[#FDF7F5]"
                              : "border border-[#DFC4C8] text-[#7D6368]"
                          }`}
                        >
                          {rev.isFeatured ? "Featured" : "Feature"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id!)}
                          className="rounded p-1.5 text-[#7D6368] hover:text-[#9A3A3A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 8. HERO SLIDES (WITH EDIT SUPPORT) ==================== */}
        {section === "hero-slides" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#342327]">
                Hero Campaign Slides
              </h1>
              <p className="mt-1 text-xs text-[#7D6368]">
                Create, edit, and toggle the full-width editorial slides at the top of your storefront.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleSaveSlide}
                className="space-y-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 lg:col-span-5 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#342327]">
                    {editingSlideSlug ? "Edit Slide" : "+ Add Campaign Slide"}
                  </h2>
                  {editingSlideSlug && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlideSlug(null);
                        setSlideForm({
                          eyebrow: "",
                          headline: "",
                          italicAccent: "",
                          description: "",
                          ctaLabel: "Shop Collection",
                          ctaHref: "/shop",
                          image: "/images/hero-1.jpg",
                        });
                      }}
                      className="text-xs text-[#9A5665] underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <input
                  required
                  type="text"
                  placeholder="Eyebrow (e.g. Eid Luxe Edit '26)"
                  value={slideForm.eyebrow}
                  onChange={(e) =>
                    setSlideForm((s) => ({ ...s, eyebrow: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Headline"
                    value={slideForm.headline}
                    onChange={(e) =>
                      setSlideForm((s) => ({ ...s, headline: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Italic Accent"
                    value={slideForm.italicAccent}
                    onChange={(e) =>
                      setSlideForm((s) => ({ ...s, italicAccent: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Editorial campaign summary..."
                  value={slideForm.description}
                  onChange={(e) =>
                    setSlideForm((s) => ({ ...s, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="CTA Label"
                    value={slideForm.ctaLabel}
                    onChange={(e) =>
                      setSlideForm((s) => ({ ...s, ctaLabel: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="CTA Link"
                    value={slideForm.ctaHref}
                    onChange={(e) =>
                      setSlideForm((s) => ({ ...s, ctaHref: e.target.value }))
                    }
                    className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={slideForm.image}
                    onChange={(e) =>
                      setSlideForm((s) => ({ ...s, image: e.target.value }))
                    }
                    className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                  />
                  <label className="cursor-pointer rounded-lg border border-[#DFC4C8] bg-[#F4E1E3]/60 px-3 py-2 text-xs">
                    {uploading ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImage(e, "slide")}
                      className="hidden"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={!mongoConnected}
                  className="w-full rounded-lg bg-[#342327] py-3 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-45"
                >
                  {editingSlideSlug ? "Update Slide" : "Save Hero Slide"}
                </button>
              </form>

              <div className="space-y-4 lg:col-span-7">
                {heroSlides.map((slide, idx) => {
                  const slugKey = slide.slug || slide.id || `slide-${idx}`;
                  return (
                    <div
                      key={slugKey}
                      className="flex flex-col gap-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded border border-[#DFC4C8]">
                        <Image
                          src={slide.image}
                          alt={slide.alt}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#9A5665]">
                          {slide.eyebrow}
                        </span>
                        <h3 className="font-serif text-xl text-[#342327]">
                          {slide.headline} <em>{slide.italicAccent}</em>
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#7D6368]">
                          {slide.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {slide.slug && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEditSlide(slide)}
                              className="rounded-lg border border-[#DFC4C8] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-[#342327]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleSlide(slide.slug!, slide.isActive === false)
                              }
                              className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                                slide.isActive !== false
                                  ? "bg-[#E6F4EE] text-[#1D7350]"
                                  : "bg-[#F4E1E3] text-[#7D6368]"
                              }`}
                            >
                              {slide.isActive !== false ? "Active" : "Hidden"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSlide(slide.slug!)}
                              className="rounded p-1.5 text-[#7D6368] hover:text-[#9A3A3A]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 9. SLIDER SETTINGS ==================== */}
        {section === "slider-settings" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#342327]">
                Slider & Storefront Settings
              </h1>
              <p className="mt-1 text-xs text-[#7D6368]">
                Control Swiper hero transitions, autoplay timing, arrows, and announcement strip behavior.
              </p>
            </div>

            <form
              onSubmit={handleSaveSliderSettings}
              className="max-w-2xl space-y-5 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] p-3.5 text-xs">
                  <span>Hero Autoplay</span>
                  <input
                    type="checkbox"
                    checked={sliderSettings.autoplay}
                    onChange={(e) =>
                      setSliderSettings((s) => ({ ...s, autoplay: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#9A5665]"
                  />
                </label>

                <label className="flex items-center justify-between rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] p-3.5 text-xs">
                  <span>Infinite Loop</span>
                  <input
                    type="checkbox"
                    checked={sliderSettings.loop}
                    onChange={(e) =>
                      setSliderSettings((s) => ({ ...s, loop: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#9A5665]"
                  />
                </label>

                <label className="flex items-center justify-between rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] p-3.5 text-xs">
                  <span>Show Arrow Controls</span>
                  <input
                    type="checkbox"
                    checked={sliderSettings.showArrows}
                    onChange={(e) =>
                      setSliderSettings((s) => ({ ...s, showArrows: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#9A5665]"
                  />
                </label>

                <label className="flex items-center justify-between rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] p-3.5 text-xs">
                  <span>Show Announcement Bar</span>
                  <input
                    type="checkbox"
                    checked={sliderSettings.showAnnouncement}
                    onChange={(e) =>
                      setSliderSettings((s) => ({
                        ...s,
                        showAnnouncement: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#9A5665]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                    Transition Effect
                  </label>
                  <select
                    value={sliderSettings.effect}
                    onChange={(e) =>
                      setSliderSettings((s) => ({
                        ...s,
                        effect: e.target.value === "slide" ? "slide" : "fade",
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-xs"
                  >
                    <option value="fade">Luxury Cross-Fade</option>
                    <option value="slide">Smooth Slide</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                    Autoplay Delay (ms)
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={15000}
                    step={500}
                    value={sliderSettings.autoplayDelayMs}
                    onChange={(e) =>
                      setSliderSettings((s) => ({
                        ...s,
                        autoplayDelayMs: Number(e.target.value) || 6500,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                    Speed (ms)
                  </label>
                  <input
                    type="number"
                    min={300}
                    max={3000}
                    step={100}
                    value={sliderSettings.transitionSpeedMs}
                    onChange={(e) =>
                      setSliderSettings((s) => ({
                        ...s,
                        transitionSpeedMs: Number(e.target.value) || 1100,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                  Top Announcement Text
                </label>
                <input
                  type="text"
                  value={sliderSettings.announcementText}
                  onChange={(e) =>
                    setSliderSettings((s) => ({
                      ...s,
                      announcementText: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings || !mongoConnected}
                className="rounded-lg bg-[#342327] px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-45"
              >
                {savingSettings ? "Saving..." : "Save Slider Settings"}
              </button>
            </form>
          </div>
        )}

        {/* ==================== 10. IMAGE VAULT ==================== */}
        {section === "images" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-[#9A5665]">
                  <Database className="h-4 w-4" />
                  <span className="text-[11px] uppercase tracking-[0.2em]">
                    MongoDB Image Storage · /api/images/[id]
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#342327]/80">
                  Upload fashion photography straight into MongoDB documents for serverless Vercel serving.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#342327] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#FDF7F5] hover:bg-[#9A5665]">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Storing..." : "Upload Image Asset"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadImage(e, "vault")}
                  className="hidden"
                />
              </label>
            </div>

            {images.length === 0 ? (
              <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-10 text-center text-sm text-[#7D6368]">
                No image documents stored in MongoDB yet. Click <strong>Seed DB</strong> on Analytics or upload an image above.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-2.5"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#F4E1E3]">
                      <Image
                        src={img.url}
                        alt={img.alt}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                    <p className="mt-2 truncate text-[11px] font-medium text-[#342327]">
                      {img.filename}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(img.url);
                        setNotice(`Copied URL: ${img.url}`);
                      }}
                      className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#9A5665] hover:underline"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy URL</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Add/Edit Slide-Over Drawer */}
      {productDrawerOpen && (
        <ProductFormDrawer
          key={editingProduct?.slug || "new-product"}
          product={editingProduct}
          categories={categories}
          mongoConnected={mongoConnected}
          onClose={() => setProductDrawerOpen(false)}
          onSaved={async (msg) => {
            setNotice(msg);
            await loadStats();
          }}
        />
      )}

      {/* Order Detail & Invoice Slide-Over Drawer */}
      {selectedOrder && (
        <OrderDetailDrawer
          key={selectedOrder.orderNumber}
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdated={async (msg) => {
            setNotice(msg);
            await loadStats();
          }}
        />
      )}
    </div>
  );
}
