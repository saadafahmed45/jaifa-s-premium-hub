import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { DEFAULT_COUPONS } from "@/data/catalog";
import { Coupon } from "@/models/Coupon";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ coupons: DEFAULT_COUPONS, mongoConnected: false });
  }

  const rows = await Coupon.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({
    mongoConnected: true,
    coupons: rows.length > 0 ? rows : DEFAULT_COUPONS,
  });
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
    const code = String(body.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
    }

    const coupon = await Coupon.findOneAndUpdate(
      { code },
      {
        code,
        discountType: body.discountType === "fixed_bdt" ? "fixed_bdt" : "percent",
        value: Math.max(1, Number(body.value) || 10),
        minSpendBDT: Math.max(0, Number(body.minSpendBDT) || 0),
        maxUses: Math.max(1, Number(body.maxUses) || 500),
        isActive: body.isActive !== false,
        description: body.description || "JAIFA Atelier Client Privilege",
      },
      { upsert: true, new: true }
    );
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create coupon." }, { status: 400 });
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
  const code = String(body.code || "").trim().toUpperCase();
  const updated = await Coupon.findOneAndUpdate(
    { code },
    { isActive: Boolean(body.isActive) },
    { new: true }
  );
  if (!updated) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }
  return NextResponse.json({ coupon: updated });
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
  const code = searchParams.get("code")?.toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Coupon code required." }, { status: 400 });
  }
  await Coupon.findOneAndDelete({ code });
  return NextResponse.json({ ok: true });
}
