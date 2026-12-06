import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { REVIEWS } from "@/data/catalog";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";

export async function GET() {
  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ reviews: REVIEWS });
  }
  const rows = await Review.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ reviews: rows.length > 0 ? rows : REVIEWS });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const productSlug = String(body.productSlug || "");
    const productName = String(body.productName || "JAIFA Atelier Piece");
    const authorName = String(body.authorName || "").trim();
    const authorLocation = String(body.authorLocation || "Dhaka").trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const title = String(body.title || "").trim();
    const quote = String(body.quote || "").trim();

    if (!authorName || !title || !quote) {
      return NextResponse.json(
        { error: "Name, headline, and review reflection are required." },
        { status: 400 }
      );
    }

    const db = await connectDB();
    if (db) {
      const review = await Review.create({
        productSlug,
        productName,
        authorName,
        authorLocation,
        rating,
        title,
        quote,
        verifiedPurchase: true,
        isFeatured: Boolean(body.isFeatured),
      });

      if (productSlug) {
        const all = await Review.find({ productSlug }).select("rating");
        if (all.length > 0) {
          const avg =
            all.reduce((acc, item) => acc + Number(item.rating || 5), 0) / all.length;
          await Product.findOneAndUpdate(
            { slug: productSlug },
            { rating: Number(avg.toFixed(1)), reviewCount: all.length }
          );
        }
      }

      return NextResponse.json({ ok: true, review }, { status: 201 });
    }

    return NextResponse.json(
      {
        ok: true,
        review: {
          productSlug,
          productName,
          authorName,
          authorLocation,
          rating,
          title,
          quote,
          verifiedPurchase: true,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[JAIFA Review]:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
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
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Review ID required." }, { status: 400 });
  }
  const updated = await Review.findByIdAndUpdate(
    id,
    {
      ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
      ...(body.verifiedPurchase !== undefined
        ? { verifiedPurchase: Boolean(body.verifiedPurchase) }
        : {}),
    },
    { new: true }
  );
  return NextResponse.json({ review: updated });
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
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Review ID required." }, { status: 400 });
  }
  await Review.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
