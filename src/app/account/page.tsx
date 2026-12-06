"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Heart, LogOut, Package, Shield, Sparkles } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";
import type { OrderRecord } from "@/types/store";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const { wishlist } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersFetched, setOrdersFetched] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data) => {
        if (active) setOrders(data.orders || []);
      })
      .finally(() => {
        if (active) setOrdersFetched(true);
      });
    return () => {
      active = false;
    };
  }, [status]);

  const loadingOrders = status === "authenticated" && !ordersFetched;

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center text-sm text-[#7D6368]">
        Verifying your Atelier session...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#9A5665]">
          Client Concierge
        </span>
        <h1 className="mt-3 font-serif text-4xl text-[#342327]">
          Sign In to Your Atelier Profile
        </h1>
        <p className="mt-3 text-sm text-[#7D6368]">
          Access your saved pieces, track bespoke alterations, and inspect past orders.
        </p>
        <Link
          href="/auth/signin"
          className="mt-7 inline-block bg-[#342327] px-8 py-3.5 text-xs uppercase tracking-[0.22em] text-[#FDF7F5] hover:bg-[#9A5665]"
        >
          Sign In / Continue with Google
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#DFC4C8] pb-8 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Client Profile
          </span>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#342327]">
            Welcome, {session.user.name}
          </h1>
          <p className="mt-1 text-sm text-[#7D6368]">{session.user.email}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {session.user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 border border-[#9A5665] bg-[#9A5665] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#FDF7F5]"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Atelier Admin Studio</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-2 border border-[#DFC4C8] bg-[#FFFFFF] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#342327] hover:border-[#342327]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary Tiles */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Link
          href="/wishlist"
          className="border border-[#DFC4C8] bg-[#FFFFFF] p-6 hover:border-[#342327] transition-colors"
        >
          <Heart className="h-5 w-5 text-[#9A5665]" />
          <p className="mt-3 font-serif text-3xl text-[#342327]">{wishlist.length}</p>
          <p className="text-xs uppercase tracking-[0.18em] text-[#7D6368]">
            Saved Wishlist Pieces
          </p>
        </Link>

        <div className="border border-[#DFC4C8] bg-[#FFFFFF] p-6">
          <Package className="h-5 w-5 text-[#9A5665]" />
          <p className="mt-3 font-serif text-3xl text-[#342327]">{orders.length}</p>
          <p className="text-xs uppercase tracking-[0.18em] text-[#7D6368]">
            Atelier Orders
          </p>
        </div>

        <Link
          href="/shop"
          className="border border-[#DFC4C8] bg-[#F4E1E3]/50 p-6 hover:border-[#342327] transition-colors"
        >
          <Sparkles className="h-5 w-5 text-[#9A5665]" />
          <p className="mt-3 font-serif text-2xl text-[#342327]">AW &apos;26 Edit</p>
          <p className="text-xs uppercase tracking-[0.18em] text-[#7D6368]">
            Explore New Arrivals →
          </p>
        </Link>
      </div>

      {/* Order History */}
      <section className="mt-12">
        <h2 className="font-serif text-3xl text-[#342327]">Order Archive</h2>
        {loadingOrders ? (
          <p className="mt-4 text-sm text-[#7D6368]">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="mt-4 border border-[#DFC4C8] bg-[#F4E1E3]/30 p-8 text-sm text-[#7D6368]">
            No persisted orders found under your profile yet. Placed orders will appear
            here automatically once MongoDB is connected.
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderNumber}
                className="flex flex-col justify-between gap-4 border border-[#DFC4C8] bg-[#FFFFFF] p-6 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A5665]">
                    {order.orderStatus.replace("_", " ")}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl text-[#342327]">
                    {order.orderNumber}
                  </h3>
                  <p className="text-xs text-[#7D6368]">
                    {order.items.length} piece(s) · {order.customer.city},{" "}
                    {order.customer.country}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-serif text-xl tabular-nums text-[#342327]">
                    {formatPrice(order.totalBDT, order.totalUSD, order.currency)}
                  </span>
                  <Link
                    href={`/orders/${order.orderNumber}`}
                    className="border border-[#342327] px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
                  >
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
