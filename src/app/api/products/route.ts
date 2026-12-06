import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getProducts } from "@/lib/data";
import { Product } from "@/models/Product";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const collection = searchParams.get("collection") || undefined;
  const search = searchParams.get("q") || searchParams.get("search") || undefined;
  const size = searchParams.get("size") || undefined;
  const sale = searchParams.get("sale") === "true";
  const sort = (searchParams.get("sort") as "featured" | "newest" | "price-asc" | "price-desc") || "featured";
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : undefined;

  const products = await getProducts({
    category,
    collection,
    search,
    size,
    sale,
    sort,
    limit,
  });

  return NextResponse.json({ products, total: products.length });
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });
  }

  try {
    const body = await req.json();
    const rawSlug =
      body.slug ||
      String(body.name || "atelier-piece")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const existing = await Product.findOne({ slug: rawSlug });
    const slug = existing ? `${rawSlug}-${Date.now().toString(36)}` : rawSlug;

    const created = await Product.create({
      slug,
      sku: body.sku || `JF-${Date.now().toString().slice(-4)}`,
      name: body.name,
      subtitle: body.subtitle || "Dhaka Atelier Edition",
      description: body.description || "",
      craftStory: body.craftStory || "Handcrafted in the JAIFA Dhaka Atelier.",
      fabricCare: body.fabricCare || "Dry Clean Only",
      category: body.category || "three-piece",
      categoryLabel: body.categoryLabel || "Three-Piece Ensembles",
      collectionSlug: body.collectionSlug || "new-arrivals",
      priceBDT: Number(body.priceBDT) || 9500,
      compareAtPriceBDT: body.compareAtPriceBDT ? Number(body.compareAtPriceBDT) : null,
      priceUSD: Number(body.priceUSD) || Math.round((Number(body.priceBDT) || 9500) / 110),
      compareAtPriceUSD: body.compareAtPriceUSD ? Number(body.compareAtPriceUSD) : null,
      isNewArrival: Boolean(body.isNewArrival ?? true),
      isBestSeller: Boolean(body.isBestSeller ?? false),
      isFeatured: Boolean(body.isFeatured ?? false),
      isSignature: Boolean(body.isSignature ?? false),
      colors: Array.isArray(body.colors) && body.colors.length
        ? body.colors
        : [{ name: "Warm Ivory", hex: "#FDF7F5" }],
      sizes: Array.isArray(body.sizes) && body.sizes.length
        ? body.sizes
        : [
            { size: "S", stock: 5 },
            { size: "M", stock: 8 },
            { size: "L", stock: 5 },
          ],
      images: Array.isArray(body.images) && body.images.length
        ? body.images
        : [{ url: "/images/cat-threepiece.jpg", alt: body.name, isPrimary: true }],
      tags: Array.isArray(body.tags) ? body.tags : [],
      rating: 5,
      reviewCount: 1,
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("[JAIFA Product Create]:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 400 });
  }
}
