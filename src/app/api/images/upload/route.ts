import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB, hasMongoUri } from "@/lib/mongodb";
import { ImageAsset } from "@/models/ImageAsset";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ assets: [], mongoConnected: false });
  }

  const assets = await ImageAsset.find()
    .select("_id slug filename contentType size alt folder uploadedBy createdAt")
    .sort({ createdAt: -1 })
    .limit(60)
    .lean();

  return NextResponse.json({
    mongoConnected: true,
    assets: assets.map((a) => ({
      id: String(a._id),
      slug: a.slug,
      filename: a.filename,
      contentType: a.contentType,
      size: a.size,
      alt: a.alt,
      folder: a.folder,
      url: `/api/images/${a._id}`,
      createdAt: a.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Atelier Admin authorization required." }, { status: 403 });
  }

  if (!hasMongoUri()) {
    return NextResponse.json(
      {
        error:
          "Replace the placeholder MONGODB_URI in .env.local with your real MongoDB Atlas URI (and restart npm run dev) to enable MongoDB image uploads.",
      },
      { status: 503 }
    );
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json(
      { error: "MongoDB database unreachable. Check your MONGODB_URI and Atlas IP allowlist." },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") || "JAIFA Atelier Piece");
    const folder = String(formData.get("folder") || "products");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported format. Upload JPEG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 6 MB maximum size." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseName || "atelier-piece"}-${Date.now().toString(36)}`;

    const asset = await ImageAsset.create({
      slug,
      filename: file.name,
      contentType: file.type,
      size: buffer.length,
      data: buffer,
      alt,
      folder,
      uploadedBy: session.user.email || "admin",
    });

    return NextResponse.json(
      {
        id: String(asset._id),
        slug: asset.slug,
        url: `/api/images/${asset._id}`,
        filename: asset.filename,
        size: asset.size,
        contentType: asset.contentType,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[JAIFA Upload Error]:", err);
    return NextResponse.json({ error: "Failed to store image in MongoDB." }, { status: 500 });
  }
}
