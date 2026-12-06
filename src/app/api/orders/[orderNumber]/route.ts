import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await params;
  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured" }, { status: 404 });
  }
  const order = await Order.findOne({ orderNumber }).lean();
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured" }, { status: 503 });
  }

  const { orderNumber } = await params;
  const body = await req.json();

  const updateFields: Record<string, unknown> = {};
  if (body.orderStatus) updateFields.orderStatus = body.orderStatus;
  if (body.paymentStatus) updateFields.paymentStatus = body.paymentStatus;
  if (body.trackingNumber !== undefined) updateFields.trackingNumber = String(body.trackingNumber);
  if (body.courierName !== undefined) updateFields.courierName = String(body.courierName);
  if (body.adminNotes !== undefined) updateFields.adminNotes = String(body.adminNotes);

  const updated = await Order.findOneAndUpdate(
    { orderNumber },
    { $set: updateFields },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const db = await connectDB();
  if (!db) {
    return NextResponse.json({ error: "MongoDB not configured" }, { status: 503 });
  }

  const { orderNumber } = await params;
  const deleted = await Order.findOneAndDelete({ orderNumber });
  if (!deleted) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
