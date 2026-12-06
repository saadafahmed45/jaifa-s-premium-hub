"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Package } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { OrderRecord } from "@/types/store";

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.order) {
          setOrder(data.order);
        } else {
          try {
            const cached = sessionStorage.getItem(`jaifa_order_${orderNumber}`);
            if (cached) setOrder(JSON.parse(cached));
          } catch {
            // ignore
          }
        }
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center text-sm text-[#7D6368]">
        Retrieving your atelier order confirmation...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <div className="border border-[#DFC4C8] bg-[#FFFFFF] p-8 sm:p-12">
        <div className="flex items-center gap-3 text-[#9A5665]">
          <CheckCircle2 className="h-6 w-6" />
          <span className="text-[11px] font-medium uppercase tracking-[0.24em]">
            Order Confirmed
          </span>
        </div>

        <h1 className="mt-3 font-serif text-4xl font-normal text-[#342327]">
          Thank You for Choosing JAIFA
        </h1>
        <p className="mt-2 text-sm text-[#7D6368]">
          Reference Number:{" "}
          <strong className="font-medium text-[#342327]">{orderNumber}</strong>
        </p>

        {order ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#DFC4C8] py-6 sm:grid-cols-2 text-sm">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Delivery Recipient
                </span>
                <p className="mt-1 font-medium text-[#342327]">{order.customer.name}</p>
                <p className="text-[#342327]/80">{order.customer.address}</p>
                <p className="text-[#342327]/80">
                  {order.customer.city}, {order.customer.country}
                </p>
                <p className="mt-1 text-xs text-[#7D6368]">{order.customer.phone}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Atelier Status
                </span>
                <div className="mt-2 inline-flex items-center gap-2 border border-[#DFC4C8] bg-[#F4E1E3]/50 px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-[#342327]">
                  <Package className="h-3.5 w-3.5 text-[#9A5665]" />
                  <span>{order.orderStatus.replace("_", " ")}</span>
                </div>
                <p className="mt-3 text-xs text-[#7D6368]">
                  Payment: {order.paymentMethod.toUpperCase()} ·{" "}
                  <strong className="text-[#342327]">
                    {formatPrice(order.totalBDT, order.totalUSD, order.currency)}
                  </strong>
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                Selected Pieces
              </span>
              {order.items.map((item, i) => (
                <div
                  key={`${item.productSlug}-${i}`}
                  className="flex items-center justify-between border-b border-[#DFC4C8]/50 pb-3 text-sm"
                >
                  <div>
                    <p className="font-serif text-lg text-[#342327]">{item.name}</p>
                    <p className="text-xs text-[#7D6368]">
                      {item.color} · Size {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium text-[#342327]">
                    {formatPrice(
                      item.unitPriceBDT * item.quantity,
                      item.unitPriceUSD * item.quantity,
                      order.currency
                    )}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-6 text-sm text-[#342327]/80">
            Your order has been registered with our Gulshan concierge team.
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/shop"
            className="bg-[#342327] px-7 py-3.5 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665]"
          >
            Continue Browsing
          </Link>
          <Link
            href="/account"
            className="border border-[#DFC4C8] px-7 py-3.5 text-xs uppercase tracking-[0.2em] text-[#342327] hover:border-[#342327]"
          >
            View My Account
          </Link>
        </div>
      </div>
    </div>
  );
}
