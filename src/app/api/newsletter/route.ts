import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const source = String(body.source || "homepage");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const db = await connectDB();
    if (db) {
      const existing = await NewsletterSubscriber.findOne({ email });
      if (existing) {
        return NextResponse.json({
          ok: true,
          alreadySubscribed: true,
          message: "You are already inscribed on the JAIFA Private Dispatch.",
        });
      }
      await NewsletterSubscriber.create({ email, source });
      return NextResponse.json(
        {
          ok: true,
          message: "Welcome to the JAIFA Atelier Dispatch. Enjoy 10% off your first piece with code JAIFA10.",
        },
        { status: 201 }
      );
    }

    return NextResponse.json({
      ok: true,
      persisted: false,
      message: "Welcome to the JAIFA Atelier Dispatch. Use code JAIFA10 for 10% off your first piece.",
    });
  } catch (err) {
    console.error("[JAIFA Newsletter]:", err);
    return NextResponse.json({ error: "Unable to process subscription." }, { status: 500 });
  }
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
  const email = searchParams.get("email")?.toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Email required." }, { status: 400 });
  }
  await NewsletterSubscriber.findOneAndDelete({ email });
  return NextResponse.json({ ok: true });
}
