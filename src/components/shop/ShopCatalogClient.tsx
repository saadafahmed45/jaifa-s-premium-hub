"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import type { CategoryItem, ProductItem } from "@/types/store";

interface ShopCatalogClientProps {
  products: ProductItem[];
  categories: CategoryItem[];
  title?: string;
  eyebrow?: string;
  description?: string;
  initialCollection?: string;
}

const SIZE_FILTERS = ["all", "XS", "S", "M", "L", "XL", "Bespoke"];

export function ShopCatalogClient({
  products,
  categories,
  title = "The Atelier Archive",
  eyebrow = "Ready to Wear & Couture",
  description = "Discover every handcrafted three-piece ensemble, Kashmiri kurti, raw silk co-ord, and winter phiran curated by JAIFA.",
  initialCollection = "all",
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "all"
  );
  const [collection, setCollection] = useState<string>(
    searchParams.get("collection") || initialCollection
  );
  const [size, setSize] = useState<string>(searchParams.get("size") || "all");
  const [onlySale, setOnlySale] = useState<boolean>(
    searchParams.get("sale") === "true" || initialCollection === "sale"
  );
  const [sort, setSort] = useState<string>(searchParams.get("sort") || "featured");
  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get("q") || "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];

    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }

    if (collection !== "all") {
      if (collection === "new-arrivals") {
        list = list.filter((p) => p.isNewArrival || p.collectionSlug === "new-arrivals");
      } else if (collection === "best-sellers") {
        list = list.filter((p) => p.isBestSeller);
      } else if (collection === "signature") {
        list = list.filter((p) => p.isSignature || p.collectionSlug === "signature");
      } else if (collection === "sale") {
        list = list.filter(
          (p) => Boolean(p.compareAtPriceBDT && p.compareAtPriceBDT > p.priceBDT)
        );
      } else {
        list = list.filter((p) => p.collectionSlug === collection);
      }
    }

    if (onlySale) {
      list = list.filter(
        (p) => Boolean(p.compareAtPriceBDT && p.compareAtPriceBDT > p.priceBDT)
      );
    }

    if (size !== "all") {
      list = list.filter((p) =>
        p.sizes.some((s) => s.size === size && s.stock > 0)
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sort === "price-asc") {
      list.sort((a, b) => a.priceBDT - b.priceBDT);
    } else if (sort === "price-desc") {
      list.sort((a, b) => b.priceBDT - a.priceBDT);
    } else if (sort === "newest") {
      list.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else {
      list.sort(
        (a, b) =>
          Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
          Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller))
      );
    }

    return list;
  }, [products, category, collection, onlySale, size, searchTerm, sort]);

  const resetFilters = () => {
    setCategory("all");
    setCollection("all");
    setSize("all");
    setOnlySale(false);
    setSort("featured");
    setSearchTerm("");
    router.replace("/shop", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border-b border-[#DFC4C8] pb-8"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
          {eyebrow}
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#342327]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#7D6368]">
          {description}
        </p>
      </motion.div>

      {/* Filter & Sort Bar */}
      <div className="mt-7 flex flex-col gap-4 border-b border-[#DFC4C8]/70 pb-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`border px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
              category === "all"
                ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
            }`}
          >
            All Pieces
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`border px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                category === cat.slug
                  ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                  : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 border border-[#DFC4C8] bg-[#FFFFFF] px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#342327] hover:border-[#342327]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Refine</span>
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort pieces"
            className="border border-[#DFC4C8] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#342327] focus:border-[#342327] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <span className="text-xs tabular-nums text-[#7D6368]">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
      </div>

      {/* Expandable Refine Panel */}
      {mobileFiltersOpen && (
        <div className="mt-4 grid grid-cols-1 gap-6 border border-[#DFC4C8] bg-[#F4E1E3]/35 p-5 sm:grid-cols-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
              Search Keyword
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Silk, Jamdani, Wine..."
              className="mt-2 w-full border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-2 text-xs text-[#342327] focus:border-[#342327] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
              Edit / Collection
            </label>
            <select
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              className="mt-2 w-full border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-2 text-xs text-[#342327]"
            >
              <option value="all">All Collections</option>
              <option value="new-arrivals">New Arrivals</option>
              <option value="signature">Signature Edit</option>
              <option value="festive-edit">Festive Edit</option>
              <option value="best-sellers">Best Sellers</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
              Size
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SIZE_FILTERS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSize(sz)}
                  className={`border px-2.5 py-1 text-[11px] uppercase ${
                    size === sz
                      ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                      : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327]"
                  }`}
                >
                  {sz === "all" ? "All" : sz}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-[#342327] cursor-pointer">
              <input
                type="checkbox"
                checked={onlySale}
                onChange={(e) => setOnlySale(e.target.checked)}
                className="accent-[#9A5665]"
              />
              <span>Private Archive Sale Only</span>
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#9A5665] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear All Filters</span>
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="my-16 border border-[#DFC4C8] bg-[#F4E1E3]/30 p-12 text-center">
          <h2 className="font-serif text-3xl text-[#342327]">
            No pieces match your current selection
          </h2>
          <p className="mt-2 text-sm text-[#7D6368]">
            Try clearing active size or category filters to explore our full archive.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[#342327] px-7 py-3 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665]"
          >
            View All Pieces
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
          {filtered.map((product, index) => (
            <ProductCard key={product.slug} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
