import { NextResponse } from "next/server";
import { connectDB, hasMongoUri } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { ImageAsset } from "@/models/ImageAsset";

export async function GET() {
  const configured = hasMongoUri();
  const db = await connectDB();
  let productCount = 0;
  let imageCount = 0;

  if (db) {
    [productCount, imageCount] = await Promise.all([
      Product.countDocuments(),
      ImageAsset.countDocuments(),
    ]);
  }

  return NextResponse.json({
    ok: true,
    mongoConfigured: configured,
    mongoConnected: Boolean(db),
    productCount,
    imageCount,
  });
}
