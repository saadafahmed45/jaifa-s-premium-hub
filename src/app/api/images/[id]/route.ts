import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ImageAsset } from "@/models/ImageAsset";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id).trim();

  try {
    const db = await connectDB();
    if (db) {
      const query = mongoose.Types.ObjectId.isValid(cleanId)
        ? { $or: [{ _id: cleanId }, { slug: cleanId }] }
        : { slug: cleanId };

      const asset = await ImageAsset.findOne(query);
      if (asset && asset.data) {
        return new NextResponse(new Uint8Array(asset.data), {
          status: 200,
          headers: {
            "Content-Type": asset.contentType || "image/jpeg",
            "Content-Length": String(asset.data.length),
            "Cache-Control": "public, max-age=31536000, immutable",
            ETag: `"jaifa-img-${asset._id}"`,
          },
        });
      }
    }
  } catch (err) {
    console.warn("[JAIFA Image API] DB lookup error:", err);
  }

  // Graceful fallback to local public/images when DB not seeded or offline
  try {
    const safeSlug = cleanId.replace(/[^a-zA-Z0-9._-]/g, "");
    const candidate = safeSlug.match(/\.(jpg|jpeg|png|webp)$/i)
      ? safeSlug
      : `${safeSlug}.jpg`;
    const filePath = path.join(process.cwd(), "public", "images", candidate);
    const buffer = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image asset not found" }, { status: 404 });
  }
}
