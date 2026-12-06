"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";
import type { LookbookItem, ProductItem } from "@/types/store";

interface ShopTheLookProps {
  lookbooks: LookbookItem[];
  products: ProductItem[];
}

export function ShopTheLook({ lookbooks, products }: ShopTheLookProps) {
  const { currency, addToCart } = useStore();
  const [activeLookIdx, setActiveLookIdx] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    lookbooks[0]?.hotspots[0]?.id || ""
  );
  const [selectedSize, setSelectedSize] = useState<Record<string, string>>({});

  const activeLook = lookbooks[activeLookIdx] || lookbooks[0];

  const mappedPieces = useMemo(() => {
    if (!activeLook) return [];
    return activeLook.hotspots
      .map((spot) => ({
        spot,
        product: products.find((p) => p.slug === spot.productSlug),
      }))
      .filter((entry): entry is { spot: typeof entry.spot; product: ProductItem } =>
        Boolean(entry.product)
      );
  }, [activeLook, products]);

  const handleSelectLook = (idx: number) => {
    setActiveLookIdx(idx);
    const firstSpot = lookbooks[idx]?.hotspots[0]?.id || "";
    setSelectedHotspotId(firstSpot);
  };

  const handleAddPiece = (product: ProductItem) => {
    const size =
      selectedSize[product.slug] ||
      product.sizes.find((s) => s.stock > 0)?.size ||
      "M";
    addToCart({
      productSlug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      image: product.images[0]?.url || "/images/cat-threepiece.jpg",
      color: product.colors[0]?.name || "Signature",
      size,
      quantity: 1,
      priceBDT: product.priceBDT,
      priceUSD: product.priceUSD,
    });
  };

  if (!activeLook) return null;

  return (
    <section
      id="shop-the-look"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 md:py-24 lg:px-12"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#DFC4C8] pb-6 md:flex-row md:items-end"
      >
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Editorial Styling
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-[-0.01em] text-[#342327]">
            Shop the Look
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {lookbooks.map((look, idx) => (
            <button
              key={look.slug}
              type="button"
              onClick={() => handleSelectLook(idx)}
              className={`border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                activeLookIdx === idx
                  ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                  : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
              }`}
            >
              Look 0{idx + 1}: {look.title}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Interactive Hotspot Editorial Photograph */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]">
            <Image
              src={activeLook.image}
              alt={activeLook.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />

            {activeLook.hotspots.map((spot, i) => {
              const isActive = selectedHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  aria-label={`Select ${spot.label}`}
                  onClick={() => setSelectedHotspotId(spot.id)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 focus:outline-none"
                >
                  <span
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 ${
                      isActive
                        ? "scale-110 border-[#FDF7F5] bg-[#9A5665] text-[#FDF7F5] shadow-md"
                        : "border-[#342327]/30 bg-[#FDF7F5]/90 text-[#342327] hover:scale-110 hover:bg-[#342327] hover:text-[#FDF7F5]"
                    }`}
                  >
                    {!isActive && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-[#FDF7F5]/60" />
                    )}
                    <span className="relative text-[10px] font-semibold">0{i + 1}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#7D6368]">
            Tap any numbered point on the portrait to inspect the individual garment or add it to your bag.
          </p>
        </div>

        {/* Linked Garments Panel */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="border-b border-[#DFC4C8]/70 pb-4">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A5665]">
              {activeLook.season} · {activeLook.subtitle}
            </span>
            <h3 className="mt-1.5 font-serif text-3xl text-[#342327]">
              {activeLook.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#342327]/75">
              {activeLook.story}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {mappedPieces.map(({ spot, product }, idx) => {
              const isSelected = selectedHotspotId === spot.id;
              const currentSize =
                selectedSize[product.slug] ||
                product.sizes.find((s) => s.stock > 0)?.size ||
                "M";

              return (
                <div
                  key={spot.id}
                  onClick={() => setSelectedHotspotId(spot.id)}
                  className={`flex cursor-pointer flex-col sm:flex-row gap-4 border p-4 transition-all duration-300 ${
                    isSelected
                      ? "border-[#9A5665] bg-[#FFFFFF] shadow-sm"
                      : "border-[#DFC4C8] bg-[#FDF7F5] hover:border-[#342327]/50"
                  }`}
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative h-32 w-24 shrink-0 overflow-hidden border border-[#DFC4C8]/60 bg-[#F4E1E3]/50"
                  >
                    <Image
                      src={product.images[0]?.url || "/images/cat-threepiece.jpg"}
                      alt={product.name}
                      fill
                      sizes="96px"
                      className="object-cover object-top"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A5665]">
                            Piece 0{idx + 1} · {product.categoryLabel}
                          </span>
                          <Link
                            href={`/product/${product.slug}`}
                            className="mt-0.5 block font-serif text-xl text-[#342327] hover:text-[#9A5665]"
                          >
                            {product.name}
                          </Link>
                        </div>
                        <span className="text-sm font-medium tabular-nums text-[#342327]">
                          {formatPrice(product.priceBDT, product.priceUSD, currency)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#7D6368]">{product.subtitle}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes
                          .filter((s) => s.stock > 0)
                          .slice(0, 4)
                          .map((s) => (
                            <button
                              key={s.size}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSize((prev) => ({
                                  ...prev,
                                  [product.slug]: s.size,
                                }));
                              }}
                              className={`border px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                                currentSize === s.size
                                  ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                                  : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327]"
                              }`}
                            >
                              {s.size === "Free Size" ? "One Size" : s.size}
                            </button>
                          ))}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddPiece(product);
                        }}
                        className="inline-flex items-center gap-2 bg-[#342327] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>Add to Bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/shop"
            className="mt-1 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#342327] hover:text-[#9A5665]"
          >
            <span>Browse Full Editorial Wardrobe</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
