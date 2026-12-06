import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getCategories } from "@/lib/data";
import { Category } from "@/models/Category";

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json({ categories });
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
      String(body.name || "category")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const created = await Category.findOneAndUpdate(
      { slug: rawSlug },
      {
        slug: rawSlug,
        name: body.name,
        subtitle: body.subtitle || "Curated Silhouette",
        description: body.description || "Handcrafted in the JAIFA Dhaka Atelier.",
        image: body.image || "/images/cat-threepiece.jpg",
        itemCount: Number(body.itemCount) || 0,
        displayOrder: Number(body.displayOrder) || 10,
        isFeatured: body.isFeatured !== false,
      },
      { upsert: true, new: true }
    );
    return NextResponse.json({ category: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save category." }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });
  }

  const body = await req.json();
  const slug = String(body.slug || "");
  if (!slug) {
    return NextResponse.json({ error: "Category slug required." }, { status: 400 });
  }

  const updated = await Category.findOneAndUpdate(
    { slug },
    {
      name: body.name,
      subtitle: body.subtitle,
      description: body.description,
      image: body.image,
      displayOrder: Number(body.displayOrder) || 1,
      isFeatured: body.isFeatured !== false,
    },
    { upsert: true, new: true }
  );
  return NextResponse.json({ category: updated });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Category slug required." }, { status: 400 });
  }
  await Category.findOneAndDelete({ slug });
  return NextResponse.json({ ok: true });
}
