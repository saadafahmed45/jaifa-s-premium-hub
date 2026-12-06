import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getHeroSlides } from "@/lib/data";
import { HeroSlide } from "@/models/HeroSlide";

export async function GET() {
  const slides = await getHeroSlides(false);
  return NextResponse.json({ slides });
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
      `${String(body.headline || "slide")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

    const slide = await HeroSlide.findOneAndUpdate(
      { slug: rawSlug },
      {
        slug: rawSlug,
        eyebrow: body.eyebrow || "Seasonal Edit",
        headline: body.headline || "Heirloom Craft,",
        italicAccent: body.italicAccent || "Quiet Modernity",
        description: body.description || "Handcrafted in Dhaka Atelier.",
        ctaLabel: body.ctaLabel || "Shop New Collection",
        ctaHref: body.ctaHref || "/shop",
        secondaryLabel: body.secondaryLabel || "Explore Lookbook",
        secondaryHref: body.secondaryHref || "/#shop-the-look",
        image: body.image || "/images/hero-1.jpg",
        alt: body.alt || body.headline || "JAIFA Campaign Slide",
        displayOrder: Number(body.displayOrder) || 1,
        isActive: body.isActive !== false,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ slide }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save hero slide." }, { status: 400 });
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
    return NextResponse.json({ error: "Slide slug required." }, { status: 400 });
  }

  const updated = await HeroSlide.findOneAndUpdate({ slug }, body, { new: true });
  return NextResponse.json({ slide: updated });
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
    return NextResponse.json({ error: "Slide slug required." }, { status: 400 });
  }
  await HeroSlide.findOneAndDelete({ slug });
  return NextResponse.json({ ok: true });
}
