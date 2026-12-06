import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getProductBySlug } from "@/lib/data";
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
  const body = await req.json();
  const updated = await Product.findOneAndUpdate({ slug }, body, { new: true });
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
