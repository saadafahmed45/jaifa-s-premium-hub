import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DEFAULT_COUPONS } from "@/data/catalog";
import { Coupon } from "@/models/Coupon";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotalBDT = Number(body.subtotalBDT) || 0;

    if (!code) {
      return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });
    }

    let coupon = null;
    const db = await connectDB();
    if (db) {
      coupon = await Coupon.findOne({ code, isActive: true }).lean();
    }
    if (!coupon) {
      coupon = DEFAULT_COUPONS.find((c) => c.code === code && c.isActive) || null;
    }

    if (!coupon) {
      return NextResponse.json(
        { error: "Promo code not recognized or expired." },
        { status: 404 }
      );
    }

    if (coupon.minSpendBDT > subtotalBDT) {
      return NextResponse.json(
        { error: `Minimum spend of ৳${coupon.minSpendBDT} required for ${code}.` },
        { status: 400 }
      );
    }

    if (coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json(
        { error: "This coupon has reached its redemption limit." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        value: coupon.value,
        description: coupon.description,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to validate coupon." }, { status: 400 });
  }
}
