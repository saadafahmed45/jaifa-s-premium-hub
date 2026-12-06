import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { seedDatabase } from "@/lib/data";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Atelier Admin authorization required." },
        { status: 403 }
      );
    }
  }

  const result = await seedDatabase();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
