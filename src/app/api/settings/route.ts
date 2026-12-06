import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { getSliderSettings } from "@/lib/data";
import { SiteSettings } from "@/models/SiteSettings";

export async function GET() {
  const settings = await getSliderSettings();
  return NextResponse.json({ settings });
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
  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      key: "global",
      autoplay: Boolean(body.autoplay ?? true),
      autoplayDelayMs: Math.max(2000, Math.min(15000, Number(body.autoplayDelayMs) || 6500)),
      transitionSpeedMs: Math.max(300, Math.min(3000, Number(body.transitionSpeedMs) || 1100)),
      effect: body.effect === "slide" ? "slide" : "fade",
      loop: Boolean(body.loop ?? true),
      showArrows: Boolean(body.showArrows ?? true),
      announcementText: String(
        body.announcementText ||
          "Complimentary Express Delivery Above ৳8,500 · Crafted in Dhaka Atelier"
      ),
      showAnnouncement: Boolean(body.showAnnouncement ?? true),
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({ settings: updated });
}
