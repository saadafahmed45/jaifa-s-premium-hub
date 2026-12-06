"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Printer, Trash2, Truck, X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { OrderRecord } from "@/types/store";

interface OrderDetailDrawerProps {
  order: OrderRecord;
  onClose: () => void;
  onUpdated: (message: string) => Promise<void>;
}

const STEPS: OrderRecord["orderStatus"][] = [
  "pending",
  "confirmed",
  "atelier_crafting",
  "shipped",
  "delivered",
];

export function OrderDetailDrawer({
  order,
  onClose,
  onUpdated,
}: OrderDetailDrawerProps) {
  const [orderStatus, setOrderStatus] = useState(order.orderStatus);
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);
  const [courierName, setCourierName] = useState(order.courierName || "");
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
  const [adminNotes, setAdminNotes] = useState(order.adminNotes || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.orderNumber)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderStatus,
            paymentStatus,
            courierName,
            trackingNumber,
            adminNotes,
          }),
        }
      );
      if (res.ok) {
        await onUpdated(`Updated order ${order.orderNumber}`);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const res = await fetch(
      `/api/orders/${encodeURIComponent(order.orderNumber)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await onUpdated(`Removed order ${order.orderNumber}`);
      onClose();
    }
  };

  const activeStepIdx = STEPS.indexOf(orderStatus);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#342327]/55 backdrop-blur-[2px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DFC4C8] bg-[#FDF7F5] shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DFC4C8] bg-[#FFFFFF] px-6 py-4">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A5665]">
              Order Fulfillment & Invoice
            </span>
            <h2 className="font-serif text-2xl text-[#342327]">
              {order.orderNumber}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC4C8] px-3 py-2 text-xs text-[#342327] hover:border-[#342327]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFC4C8] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
          {/* Fulfillment Progress Bar */}
          {orderStatus !== "cancelled" && (
            <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-1 text-[10px] uppercase tracking-wider">
                {STEPS.map((st, idx) => (
                  <div key={st} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className={`h-1.5 w-full rounded-full ${
                        idx <= activeStepIdx ? "bg-[#9A5665]" : "bg-[#F4E1E3]"
                      }`}
                    />
                    <span
                      className={
                        idx <= activeStepIdx
                          ? "font-semibold text-[#342327]"
                          : "text-[#7D6368]"
                      }
                    >
                      {st.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Client & Delivery */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 text-xs">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                Customer Details
              </span>
              <p className="mt-2 font-serif text-lg text-[#342327]">
                {order.customer.name}
              </p>
              <p className="text-[#7D6368]">{order.customer.email}</p>
              <p className="text-[#342327] mt-1">{order.customer.phone}</p>
            </div>

            <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 text-xs">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                Shipping Destination
              </span>
              <p className="mt-2 text-[#342327] leading-relaxed">
                {order.customer.address}
                <br />
                {order.customer.city}, {order.customer.country}{" "}
                {order.customer.postalCode || ""}
              </p>
              {order.customer.notes && (
                <p className="mt-2 rounded bg-[#F4E1E3]/60 px-2.5 py-1.5 text-[11px] text-[#9A5665]">
                  Note: {order.customer.notes}
                </p>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
              Purchased Garments ({order.items.length})
            </h3>
            <div className="mt-4 divide-y divide-[#DFC4C8]/60">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productSlug}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded border border-[#DFC4C8]">
                      <Image
                        src={item.image || "/images/cat-threepiece.jpg"}
                        alt={item.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-serif text-base text-[#342327]">{item.name}</p>
                      <p className="text-[11px] text-[#7D6368]">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-[#342327]">
                    {formatPrice(
                      item.unitPriceBDT * item.quantity,
                      item.unitPriceUSD * item.quantity,
                      order.currency
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#DFC4C8] pt-3 text-xs">
              <div className="flex justify-between text-[#7D6368]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatPrice(order.subtotalBDT, order.subtotalUSD, order.currency)}
                </span>
              </div>
              {order.discountBDT > 0 && (
                <div className="flex justify-between text-[#9A5665]">
                  <span>Discount ({order.promoCode})</span>
                  <span className="tabular-nums">
                    −{formatPrice(order.discountBDT, order.discountUSD, order.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#7D6368]">
                <span>Courier Shipping</span>
                <span className="tabular-nums">
                  {order.shippingBDT === 0
                    ? "Complimentary"
                    : formatPrice(order.shippingBDT, order.shippingUSD, order.currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 font-serif text-xl text-[#342327]">
                <span>Total ({order.paymentMethod.toUpperCase()})</span>
                <span className="tabular-nums">
                  {formatPrice(order.totalBDT, order.totalUSD, order.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Fulfillment Management Form */}
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#9A5665]">
              <Truck className="h-4 w-4" />
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
                Update Fulfillment & Dispatch
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Order Status
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) =>
                    setOrderStatus(e.target.value as OrderRecord["orderStatus"])
                  }
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="atelier_crafting">Atelier Crafting</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as OrderRecord["paymentStatus"])
                  }
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="authorized">Authorized</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Courier Partner
                </label>
                <input
                  type="text"
                  placeholder="Steadfast / Pathao / DHL"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Tracking Number
                </label>
                <input
                  type="text"
                  placeholder="TRK-..."
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                Internal Atelier / Tailoring Note
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Notes for tailor or courier dispatch..."
                className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC4C8] px-3.5 py-2 text-xs text-[#9A3A3A] hover:bg-[#FBEAEA]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Order</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#342327] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Update Order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
