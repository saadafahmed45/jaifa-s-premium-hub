import { NextResponse } from "next/server";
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
