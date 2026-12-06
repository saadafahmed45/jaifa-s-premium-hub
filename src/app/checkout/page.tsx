"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Lock, ShoppingBag, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { cart, subtotalBDT, subtotalUSD, currency, clearCart, showToast } = useStore();

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "Dhaka",
    country: "Bangladesh",
    postalCode: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash" | "card">("cod");
  const [promoInput, setPromoInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountType: "percent" | "fixed_bdt";
    value: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const customerName = customer.name || session?.user?.name || "";
  const customerEmail = customer.email || session?.user?.email || "";

  let discountBDT = 0;
  let discountUSD = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "fixed_bdt") {
      discountBDT = Math.min(subtotalBDT, appliedCoupon.value);
      discountUSD = Math.min(subtotalUSD, Math.round(appliedCoupon.value / 110));
    } else {
      discountBDT = Math.round(subtotalBDT * (appliedCoupon.value / 100));
      discountUSD = Math.round(subtotalUSD * (appliedCoupon.value / 100));
    }
  }

  const isBangladesh = customer.country.toLowerCase() === "bangladesh";
  const shippingBDT =
    subtotalBDT >= 8500
      ? 0
      : isBangladesh
      ? customer.city.toLowerCase().includes("dhaka")
        ? 150
        : 250
      : 2800;
  const shippingUSD = subtotalUSD >= 120 ? 0 : isBangladesh ? 3 : 25;

  const totalBDT = Math.max(0, subtotalBDT - discountBDT + shippingBDT);
  const totalUSD = Math.max(0, subtotalUSD - discountUSD + shippingUSD);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotalBDT }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Promo code not recognized.");
      return;
    }
    setAppliedCoupon(data.coupon);
    showToast(data.coupon.description || `Coupon ${data.coupon.code} applied.`);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            ...customer,
            name: customerName,
            email: customerEmail,
          },
          items: cart,
          currency,
          promoCode: appliedCoupon?.code || "",
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete checkout.");
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          `jaifa_order_${data.order.orderNumber}`,
          JSON.stringify(data.order)
        );
      } catch {
        // ignore
      }

      clearCart();
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Connection error while placing order.");
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#DFC4C8] bg-[#F4E1E3]/40">
          <ShoppingBag className="h-6 w-6 text-[#7D6368]" />
        </div>
        <h1 className="mt-6 font-serif text-4xl text-[#342327]">
          Your Shopping Bag is Empty
        </h1>
        <p className="mt-3 text-sm text-[#7D6368]">
          Select handcrafted silhouettes from our archive before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-block bg-[#342327] px-8 py-3.5 text-xs uppercase tracking-[0.22em] text-[#FDF7F5] hover:bg-[#9A5665]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[#DFC4C8] pb-6">
        <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
          Atelier Checkout
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#342327]">
          Complete Your Order
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Shipping & Payment Form */}
        <form onSubmit={handleSubmitOrder} className="space-y-8 lg:col-span-7">
          {error && (
            <div className="border border-[#9A5665] bg-[#9A5665]/10 px-4 py-3 text-xs text-[#9A5665]">
              {error}
            </div>
          )}

          {/* Client Information */}
          <div className="border border-[#DFC4C8] bg-[#FFFFFF] p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#342327]">
              1. Client & Delivery Address
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                  placeholder="Ayesha Chowdhury"
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                  placeholder="client@example.com"
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                  placeholder="+880 17XX-XXXXXX"
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Street Address / Residence *
                </label>
                <input
                  required
                  type="text"
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, address: e.target.value }))
                  }
                  placeholder="House 14, Road 71, Gulshan-2"
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={customer.city}
                  onChange={(e) => setCustomer((c) => ({ ...c, city: e.target.value }))}
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Country *
                </label>
                <select
                  value={customer.country}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, country: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                >
                  <option value="Bangladesh">Bangladesh</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United States">United States</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Canada">Canada</option>
                  <option value="Singapore">Singapore</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Bespoke Tailoring or Delivery Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customer.notes}
                  onChange={(e) => setCustomer((c) => ({ ...c, notes: e.target.value }))}
                  placeholder="Custom kurta length, gift wrapping note, or preferred delivery hours..."
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-4 py-3 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="border border-[#DFC4C8] bg-[#FFFFFF] p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#342327]">
              2. Payment Method
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: "cod" as const,
                  title: "Cash on Delivery",
                  desc: "Dhaka & Nationwide",
                },
                {
                  id: "bkash" as const,
                  title: "bKash / Nagad",
                  desc: "Instant Mobile Transfer",
                },
                {
                  id: "card" as const,
                  title: "Card Payment",
                  desc: "Visa · Mastercard · Amex",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`border p-4 text-left transition-colors ${
                    paymentMethod === m.id
                      ? "border-[#342327] bg-[#F4E1E3]/60"
                      : "border-[#DFC4C8] bg-[#FDF7F5] hover:border-[#342327]/50"
                  }`}
                >
                  <span className="block text-xs font-medium uppercase tracking-[0.14em] text-[#342327]">
                    {m.title}
                  </span>
                  <span className="mt-1 block text-[11px] text-[#7D6368]">
                    {m.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2.5 bg-[#342327] py-4 text-xs font-medium uppercase tracking-[0.24em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>
              {submitting
                ? "Confirming Atelier Order..."
                : `Confirm Order · ${formatPrice(totalBDT, totalUSD, currency)}`}
            </span>
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#DFC4C8] bg-[#F4E1E3]/40 p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#342327]">Order Summary</h2>

            <div className="mt-5 divide-y divide-[#DFC4C8]/70">
              {cart.map((item) => (
                <div
                  key={`${item.productSlug}-${item.size}-${item.color}`}
                  className="flex gap-4 py-4 first:pt-0"
                >
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#DFC4C8]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-serif text-base text-[#342327]">{item.name}</p>
                      <p className="text-[11px] text-[#7D6368]">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-medium tabular-nums text-[#342327]">
                      {formatPrice(
                        item.priceBDT * item.quantity,
                        item.priceUSD * item.quantity,
                        currency
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <form onSubmit={handleApplyPromo} className="mt-5 flex gap-2 border-t border-[#DFC4C8] pt-5">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D6368]" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. JAIFA10)"
                  className="w-full border border-[#DFC4C8] bg-[#FFFFFF] py-2.5 pl-9 pr-3 text-xs uppercase tracking-wider focus:border-[#342327] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="border border-[#342327] bg-[#FFFFFF] px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
              >
                Apply
              </button>
            </form>

            {/* Totals */}
            <div className="mt-6 space-y-2.5 border-t border-[#DFC4C8] pt-5 text-sm">
              <div className="flex justify-between text-[#342327]/80">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatPrice(subtotalBDT, subtotalUSD, currency)}
                </span>
              </div>
              {discountBDT > 0 && appliedCoupon && (
                <div className="flex justify-between text-[#9A5665]">
                  <span>Atelier Privilege ({appliedCoupon.code})</span>
                  <span className="tabular-nums">
                    −{formatPrice(discountBDT, discountUSD, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#342327]/80">
                <span>Courier Delivery</span>
                <span className="tabular-nums">
                  {shippingBDT === 0
                    ? "Complimentary"
                    : formatPrice(shippingBDT, shippingUSD, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#DFC4C8] pt-3 font-serif text-2xl text-[#342327]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatPrice(totalBDT, totalUSD, currency)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
