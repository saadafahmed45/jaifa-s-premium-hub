import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getProductBySlug } from "@/lib/data";
import { PRODUCTS } from "@/data/catalog";
import { Product } from "@/models/Product";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured" }, { status: 503 });
  }

  const { slug } = await params;
  const rawBody = await req.json();
  // Strip immutable Mongoose metadata if passed by client
  const { _id, __v, createdAt, updatedAt, ...safeBody } = rawBody;
  void _id;
  void __v;
  void createdAt;
  void updatedAt;

  if (safeBody.priceBDT !== undefined) {
    safeBody.priceBDT = Number(safeBody.priceBDT) || 0;
  }
  if (safeBody.priceUSD !== undefined) {
    safeBody.priceUSD = Number(safeBody.priceUSD) || 0;
  }
  if ("compareAtPriceBDT" in safeBody) {
    safeBody.compareAtPriceBDT = safeBody.compareAtPriceBDT
      ? Number(safeBody.compareAtPriceBDT)
      : null;
  }
  if ("compareAtPriceUSD" in safeBody) {
    safeBody.compareAtPriceUSD = safeBody.compareAtPriceUSD
      ? Number(safeBody.compareAtPriceUSD)
      : null;
  }

  let updated = await Product.findOneAndUpdate({ slug }, { $set: safeBody }, { new: true });

  // If DB wasn't seeded yet, materialize the fallback product + edits cleanly
  if (!updated) {
    const fallback = PRODUCTS.find((p) => p.slug === slug);
    if (fallback) {
      updated = await Product.create({ ...fallback, ...safeBody, slug });
    }
  }

  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured" }, { status: 503 });
  }

  const { slug } = await params;
  const deleted = await Product.findOneAndDelete({ slug });
  if (!deleted) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
