"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import type { ProductItem } from "@/types/store";

function QuickViewContent({ product }: { product: ProductItem }) {
  const { closeQuickView, currency, addToCart, toggleWishlist, isWishlisted } =
    useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.find((s) => s.stock > 0)?.size || product.sizes[0]?.size || "M"
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Signature"
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView]);

  const wishlisted = isWishlisted(product.slug);
  const discountPct =
    currency === "USD"
      ? getDiscountPercent(product.priceUSD, product.compareAtPriceUSD)
      : getDiscountPercent(product.priceBDT, product.compareAtPriceBDT);

  const handleAdd = () => {
    addToCart({
      productSlug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      image: product.images[0]?.url || "/images/cat-threepiece.jpg",
      color: selectedColor,
      size: selectedSize,
      quantity: 1,
      priceBDT: product.priceBDT,
      priceUSD: product.priceUSD,
    });
    closeQuickView();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeQuickView}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#342327]/55 p-4 md:p-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden border border-[#DFC4C8] bg-[#FDF7F5] md:grid-cols-12 max-h-[90vh]"
      >
        <button
          type="button"
          aria-label="Close quick view"
          onClick={closeQuickView}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center border border-[#DFC4C8] bg-[#FDF7F5] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Gallery */}
        <div className="relative bg-[#F4E1E3]/50 md:col-span-6 flex flex-col">
          <div className="relative aspect-[3/4] w-full overflow-hidden">
            <Image
              src={
                product.images[selectedImage]?.url ||
                product.images[0]?.url ||
                "/images/cat-threepiece.jpg"
              }
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 450px"
              className="object-cover object-top"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 border-t border-[#DFC4C8]/60 bg-[#FDF7F5] p-3">
              {product.images.map((img, i) => (
                <button
                  key={img.url + i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-16 w-12 overflow-hidden border transition-all ${
                    selectedImage === i
                      ? "border-[#9A5665] ring-1 ring-[#9A5665]"
                      : "border-[#DFC4C8] opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt={img.alt} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Product Details */}
        <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 md:col-span-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#9A5665]">
              {product.categoryLabel}
            </span>
            <h3 className="mt-2 font-serif text-3xl font-normal leading-tight text-[#342327]">
              {product.name}
            </h3>
            <p className="mt-1 text-sm text-[#7D6368]">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#DFC4C8]/70 pb-4">
              <span className="text-xl font-medium tabular-nums text-[#342327]">
                {formatPrice(product.priceBDT, product.priceUSD, currency)}
              </span>
              {discountPct && product.compareAtPriceBDT && product.compareAtPriceUSD && (
                <>
                  <span className="text-sm text-[#7D6368] line-through">
                    {formatPrice(
                      product.compareAtPriceBDT,
                      product.compareAtPriceUSD,
                      currency
                    )}
                  </span>
                  <span className="bg-[#9A5665] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FDF7F5]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#342327]/80">
              {product.description}
            </p>

            <div className="mt-5">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#7D6368]">
                Color: <strong className="font-medium text-[#342327]">{selectedColor}</strong>
              </span>
              <div className="mt-2 flex gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition-colors ${
                      selectedColor === c.name
                        ? "border-[#342327] bg-[#F4E1E3]/60 text-[#342327]"
                        : "border-[#DFC4C8] bg-[#FFFFFF] text-[#7D6368]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-[#DFC4C8]"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#7D6368]">
                  Select Size
                </span>
                <Link
                  href="/client-care#size-guide"
                  onClick={closeQuickView}
                  className="text-[11px] underline underline-offset-4 text-[#342327]/75 hover:text-[#9A5665]"
                >
                  Size & Fit Guide
                </Link>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    disabled={s.stock <= 0}
                    onClick={() => setSelectedSize(s.size)}
                    className={`min-w-[46px] border px-3 py-2 text-xs font-medium tracking-wider transition-colors ${
                      s.stock <= 0
                        ? "cursor-not-allowed border-[#DFC4C8]/50 text-[#7D6368]/45 line-through"
                        : selectedSize === s.size
                        ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                        : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 pt-4 border-t border-[#DFC4C8]/70">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 bg-[#342327] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
              >
                Add to Bag
              </button>
              <button
                type="button"
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product.slug, product.name)}
                className={`flex w-12 items-center justify-center border transition-colors ${
                  wishlisted
                    ? "border-[#9A5665] bg-[#9A5665] text-[#FDF7F5]"
                    : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
            <Link
              href={`/product/${product.slug}`}
              onClick={closeQuickView}
              className="inline-flex items-center justify-center gap-2 py-2 text-xs uppercase tracking-[0.18em] text-[#342327] hover:text-[#9A5665]"
            >
              <span>View Full Piece Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function QuickViewModal() {
  const { quickViewProduct } = useStore();
  return (
    <AnimatePresence>
      {quickViewProduct && (
        <QuickViewContent key={quickViewProduct.slug} product={quickViewProduct} />
      )}
    </AnimatePresence>
  );
}
