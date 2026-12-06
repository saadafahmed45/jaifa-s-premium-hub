"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotalBDT,
    subtotalUSD,
    currency,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const freeShippingTargetBDT = 8500;
  const progress = Math.min(100, Math.round((subtotalBDT / freeShippingTargetBDT) * 100));
  const remainingBDT = Math.max(0, freeShippingTargetBDT - subtotalBDT);
  const remainingUSD = Math.max(0, Math.round(remainingBDT / 110));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[75] bg-[#342327]/45"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 top-0 z-[80] flex w-full max-w-md flex-col border-l border-[#DFC4C8] bg-[#FDF7F5] text-[#342327]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#DFC4C8] px-6 py-5">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#7D6368]">
                  JAIFA Atelier Bag
                </span>
                <h2 className="font-serif text-2xl font-normal">
                  Your Selection ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close shopping bag"
                onClick={closeCart}
                className="flex h-9 w-9 items-center justify-center border border-[#DFC4C8] hover:bg-[#342327] hover:text-[#FDF7F5] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Complimentary Shipping Progress */}
            <div className="border-b border-[#DFC4C8]/70 bg-[#F4E1E3]/55 px-6 py-3.5">
              <p className="text-xs text-[#342327]">
                {remainingBDT === 0
                  ? "Complimentary Express Courier unlocked for your order."
                  : `Add ${formatPrice(remainingBDT, remainingUSD, currency)} more for complimentary express delivery.`}
              </p>
              <div className="mt-2 h-[2px] w-full bg-[#DFC4C8]">
                <div
                  className="h-full bg-[#9A5665] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center border border-[#DFC4C8] bg-[#F4E1E3]/40">
                    <ShoppingBag className="h-6 w-6 text-[#7D6368]" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-normal">Your bag is empty</h3>
                  <p className="mt-2 max-w-xs text-sm text-[#7D6368]">
                    Discover handcrafted Jamdani three-piece silhouettes, Kashmiri kurtis, and velvet phirans.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 bg-[#342327] px-7 py-3 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665] transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-[#DFC4C8]/60">
                  {cart.map((item) => (
                    <div
                      key={`${item.productSlug}-${item.size}-${item.color}`}
                      className="flex gap-4 py-5 first:pt-0"
                    >
                      <Link
                        href={`/product/${item.productSlug}`}
                        onClick={closeCart}
                        className="relative h-28 w-21 shrink-0 overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]/40"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="84px"
                          className="object-cover object-top"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.productSlug}`}
                              onClick={closeCart}
                              className="font-serif text-lg leading-snug hover:text-[#9A5665]"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() =>
                                removeFromCart(item.productSlug, item.size, item.color)
                              }
                              className="text-[#7D6368] hover:text-[#9A5665]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-[#7D6368]">
                            {item.color} · Size {item.size}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#DFC4C8] bg-[#FFFFFF]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateCartQuantity(
                                  item.productSlug,
                                  item.size,
                                  item.color,
                                  item.quantity - 1
                                )
                              }
                              className="px-2.5 py-1 text-[#342327] hover:bg-[#F4E1E3]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateCartQuantity(
                                  item.productSlug,
                                  item.size,
                                  item.color,
                                  item.quantity + 1
                                )
                              }
                              className="px-2.5 py-1 text-[#342327] hover:bg-[#F4E1E3]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-medium tabular-nums">
                            {formatPrice(
                              item.priceBDT * item.quantity,
                              item.priceUSD * item.quantity,
                              currency
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#DFC4C8] bg-[#FFFFFF] px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#7D6368]">
                    Subtotal
                  </span>
                  <span className="font-serif text-2xl tabular-nums text-[#342327]">
                    {formatPrice(subtotalBDT, subtotalUSD, currency)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#7D6368]">
                  Complimentary muslin garment preservation bag included with every piece.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="w-full bg-[#342327] py-3.5 text-center text-xs font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
                  >
                    Proceed to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full border border-[#DFC4C8] py-3 text-center text-xs uppercase tracking-[0.2em] text-[#342327] hover:border-[#342327]"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
