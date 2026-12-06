import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ users: [], mongoConnected: false });
  }

  const users = await User.find()
    .select("_id name email role provider wishlist createdAt")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    mongoConnected: true,
    users: users.map((u) => ({
      _id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      provider: u.provider,
      wishlistCount: Array.isArray(u.wishlist) ? u.wishlist.length : 0,
      createdAt: u.createdAt,
    })),
  });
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
  const role = body.role === "admin" ? "admin" : "customer";
  if (!id) {
    return NextResponse.json({ error: "User ID required." }, { status: 400 });
  }

  const updated = await User.findByIdAndUpdate(id, { role }, { new: true }).select(
    "_id name email role provider wishlist createdAt"
  );
  if (!updated) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ user: updated });
}
