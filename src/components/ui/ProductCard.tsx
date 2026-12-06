"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import type { ProductItem } from "@/types/store";

interface ProductCardProps {
  product: ProductItem;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const {
    currency,
    addToCart,
    toggleWishlist,
    isWishlisted,
    openQuickView,
  } = useStore();

  const [addingSize, setAddingSize] = useState<string | null>(null);
  const wishlisted = isWishlisted(product.slug);

  const primaryImg = product.images[0]?.url || "/images/cat-threepiece.jpg";
  const secondaryImg = product.images[1]?.url || primaryImg;

  const discountPct =
    currency === "USD"
      ? getDiscountPercent(product.priceUSD, product.compareAtPriceUSD)
      : getDiscountPercent(product.priceBDT, product.compareAtPriceBDT);

  const availableSizes = product.sizes.filter((s) => s.stock > 0);
  const defaultColor = product.colors[0]?.name || "Signature";

  const handleQuickAdd = (sizeLabel: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingSize(sizeLabel);
    addToCart({
      productSlug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      image: primaryImg,
      color: defaultColor,
      size: sizeLabel,
      quantity: 1,
      priceBDT: product.priceBDT,
      priceUSD: product.priceUSD,
    });
    setTimeout(() => setAddingSize(null), 500);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay: Math.min(index * 0.06, 0.36),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4E1E3]/60 border border-[#DFC4C8]/45">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImg}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.03]"
          />
          {secondaryImg !== primaryImg && (
            <Image
              src={secondaryImg}
              alt={product.images[1]?.alt || `${product.name} detail`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-[1.04]"
            />
          )}
        </Link>

        {/* Top-left refined editorial tags */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1.5">
          {discountPct ? (
            <span className="bg-[#9A5665] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FDF7F5]">
              {discountPct}% Off
            </span>
          ) : product.isSignature ? (
            <span className="bg-[#342327] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FDF7F5]">
              Signature
            </span>
          ) : product.isNewArrival ? (
            <span className="bg-[#FDF7F5]/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#342327] border border-[#DFC4C8]">
              New Season
            </span>
          ) : null}
        </div>

        {/* Top-right Wishlist + Quick View */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <button
            type="button"
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.slug, product.name);
            }}
            className={`flex h-9 w-9 items-center justify-center border transition-all duration-300 ${
              wishlisted
                ? "border-[#9A5665] bg-[#9A5665] text-[#FDF7F5]"
                : "border-[#DFC4C8]/70 bg-[#FDF7F5]/92 text-[#342327] hover:border-[#342327] hover:bg-[#FFFFFF]"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            aria-label={`Quick view ${product.name}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            className="flex h-9 w-9 items-center justify-center border border-[#DFC4C8]/70 bg-[#FDF7F5]/92 text-[#342327] opacity-100 md:opacity-0 md:translate-y-1 transition-all duration-300 hover:border-[#342327] hover:bg-[#FFFFFF] md:group-hover:opacity-100 md:group-hover:translate-y-0"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom Hover Quick-Add Bar (Desktop) + Touch Quick-Add (Mobile) */}
        <div className="absolute inset-x-0 bottom-0 z-10 translate-y-full bg-[#FDF7F5]/96 px-3 py-3 border-t border-[#DFC4C8] transition-transform duration-300 ease-out hidden md:block group-hover:translate-y-0">
          <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
            <span>Quick Add to Bag</span>
            <span>{defaultColor}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.slice(0, 5).map((sz) => (
              <button
                key={sz.size}
                type="button"
                onClick={(e) => handleQuickAdd(sz.size, e)}
                className={`flex-1 min-w-[34px] border px-2 py-1.5 text-[11px] font-medium tracking-wider transition-colors ${
                  addingSize === sz.size
                    ? "border-[#9A5665] bg-[#9A5665] text-[#FDF7F5]"
                    : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
                }`}
              >
                {sz.size === "Free Size" ? "One Size" : sz.size}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile compact add-to-bag pill */}
        <button
          type="button"
          aria-label={`Add ${product.name} to bag`}
          onClick={(e) => handleQuickAdd(availableSizes[0]?.size || "M", e)}
          className="md:hidden absolute bottom-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center bg-[#342327]/90 text-[#FDF7F5] border border-[#DFC4C8]/40"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Product Metadata */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
            {product.categoryLabel}
          </span>
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-2.5 w-2.5 rounded-full border border-[#DFC4C8]"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-serif text-lg sm:text-[21px] font-normal leading-snug text-[#342327] transition-colors group-hover:text-[#9A5665]"
        >
          {product.name}
        </Link>

        <p className="line-clamp-1 text-xs text-[#7D6368]">{product.subtitle}</p>

        <div className="mt-1 flex items-baseline gap-2.5 text-sm font-medium tabular-nums text-[#342327]">
          <span>{formatPrice(product.priceBDT, product.priceUSD, currency)}</span>
          {discountPct && product.compareAtPriceBDT && product.compareAtPriceUSD && (
            <span className="text-xs font-normal text-[#7D6368] line-through">
              {formatPrice(product.compareAtPriceBDT, product.compareAtPriceUSD, currency)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
