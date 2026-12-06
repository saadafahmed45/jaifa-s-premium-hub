import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getProductBySlug } from "@/lib/data";
import { generateOrderNumber } from "@/lib/format";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { DEFAULT_COUPONS } from "@/data/catalog";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ orders: [] });
  }

  const query =
    session.user.role === "admin"
      ? {}
      : {
          $or: [
            { userId: session.user.id },
            { "customer.email": session.user.email?.toLowerCase() },
          ],
        };

  const orders = await Order.find(query).sort({ createdAt: -1 }).limit(50).lean();
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    const body = await req.json();

    const customer = body.customer || {};
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customer.name || !customer.email || !customer.phone || !customer.address || !customer.city) {
      return NextResponse.json(
        { error: "Please complete all required shipping details." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    }

    const verifiedItems = [];
    let subtotalBDT = 0;
    let subtotalUSD = 0;

    for (const item of rawItems) {
      const product = await getProductBySlug(String(item.productSlug));
      if (!product) {
        return NextResponse.json(
          { error: `Piece unavailable: ${item.productSlug}` },
          { status: 400 }
        );
      }
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      subtotalBDT += product.priceBDT * quantity;
      subtotalUSD += product.priceUSD * quantity;

      verifiedItems.push({
        productSlug: product.slug,
        name: product.name,
        image: product.images[0]?.url || "/images/cat-threepiece.jpg",
        color: String(item.color || product.colors[0]?.name || "Default"),
        size: String(item.size || product.sizes[0]?.size || "M"),
        quantity,
        unitPriceBDT: product.priceBDT,
        unitPriceUSD: product.priceUSD,
      });
    }

    const promoCode = String(body.promoCode || "").trim().toUpperCase();
    let discountBDT = 0;
    let discountUSD = 0;
    let validPromo = false;

    if (promoCode) {
      const dbConn = await connectDB();
      const dbCoupon = dbConn
        ? await Coupon.findOne({ code: promoCode, isActive: true }).lean()
        : null;
      const matchedCoupon =
        dbCoupon || DEFAULT_COUPONS.find((c) => c.code === promoCode && c.isActive);

      if (
        matchedCoupon &&
        matchedCoupon.minSpendBDT <= subtotalBDT &&
        matchedCoupon.usedCount < matchedCoupon.maxUses
      ) {
        validPromo = true;
        if (matchedCoupon.discountType === "fixed_bdt") {
          discountBDT = Math.min(subtotalBDT, matchedCoupon.value);
          discountUSD = Math.min(subtotalUSD, Math.round(matchedCoupon.value / 110));
        } else {
          discountBDT = Math.round(subtotalBDT * (matchedCoupon.value / 100));
          discountUSD = Math.round(subtotalUSD * (matchedCoupon.value / 100));
        }
      }
    }

    const country = String(customer.country || "Bangladesh");
    const isBangladesh = country.toLowerCase() === "bangladesh";
    const shippingBDT =
      subtotalBDT >= 8500 ? 0 : isBangladesh ? (customer.city.toLowerCase().includes("dhaka") ? 150 : 250) : 2800;
    const shippingUSD = subtotalUSD >= 120 ? 0 : isBangladesh ? 3 : 25;

    const totalBDT = Math.max(0, subtotalBDT - discountBDT + shippingBDT);
    const totalUSD = Math.max(0, subtotalUSD - discountUSD + shippingUSD);

    const orderNumber = generateOrderNumber();
    const paymentMethod: "cod" | "card" | "bkash" =
      body.paymentMethod === "card" || body.paymentMethod === "bkash" ? body.paymentMethod : "cod";

    const orderPayload = {
      orderNumber,
      userId: session?.user?.id || null,
      customer: {
        name: String(customer.name).trim(),
        email: String(customer.email).trim().toLowerCase(),
        phone: String(customer.phone).trim(),
        address: String(customer.address).trim(),
        city: String(customer.city).trim(),
        country,
        postalCode: customer.postalCode ? String(customer.postalCode).trim() : "",
        notes: customer.notes ? String(customer.notes).trim() : "",
      },
      items: verifiedItems,
      currency: (body.currency === "USD" ? "USD" : "BDT") as "USD" | "BDT",
      subtotalBDT,
      shippingBDT,
      discountBDT,
      totalBDT,
      subtotalUSD,
      shippingUSD,
      discountUSD,
      totalUSD,
      promoCode: validPromo ? promoCode : undefined,
      paymentMethod,
      paymentStatus: (paymentMethod === "cod" ? "pending" : "authorized") as "pending" | "authorized",
      orderStatus: "confirmed" as const,
    };

    const db = await connectDB();
    if (db) {
      const saved = await Order.create(orderPayload);
      if (validPromo) {
        await Coupon.updateOne({ code: promoCode }, { $inc: { usedCount: 1 } });
      }
      // Decrement stock in MongoDB
      for (const item of verifiedItems) {
        await Product.updateOne(
          { slug: item.productSlug, "sizes.size": item.size },
          { $inc: { "sizes.$.stock": -item.quantity } }
        );
      }
      return NextResponse.json({ order: saved, persisted: true }, { status: 201 });
    }

    return NextResponse.json(
      {
        order: {
          ...orderPayload,
          createdAt: new Date().toISOString(),
        },
        persisted: false,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[JAIFA Order Error]:", err);
    return NextResponse.json({ error: "Unable to complete order." }, { status: 500 });
  }
}
