import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ wishlist: [] });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ wishlist: [] });
  }

  const user = await User.findOne({ email: session.user.email.toLowerCase() }).select("wishlist");
  return NextResponse.json({ wishlist: user?.wishlist || [] });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ ok: true, synced: false });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ ok: true, synced: false });
  }

  const body = await req.json();
  const wishlist = Array.isArray(body.wishlist)
    ? body.wishlist.map(String).slice(0, 100)
    : [];

  await User.findOneAndUpdate(
    { email: session.user.email.toLowerCase() },
    { $set: { wishlist } },
    { new: true }
  );

  return NextResponse.json({ ok: true, synced: true, wishlist });
}
