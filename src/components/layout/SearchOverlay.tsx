"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";
import type { ProductItem } from "@/types/store";

const QUICK_TAGS = [
  "Jamdani",
  "Velvet Phiran",
  "Kashmiri Kurti",
  "Raw Silk Co-Ord",
  "Zardozi",
  "Dupatta",
];

export function SearchOverlay() {
  const { isSearchOpen, closeSearch, currency } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const url = query.trim()
          ? `/api/products?q=${encodeURIComponent(query.trim())}&limit=6`
          : `/api/products?limit=4`;
        const res = await fetch(url, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setResults(data.products || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isSearchOpen]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-[#342327]/50"
          onClick={closeSearch}
        >
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full border-b border-[#DFC4C8] bg-[#FDF7F5] px-5 py-8 sm:px-10 lg:px-16"
          >
            <div className="mx-auto max-w-5xl">
              <div className="flex items-center justify-between border-b border-[#342327] pb-3">
                <div className="flex flex-1 items-center gap-3">
                  <Search className="h-5 w-5 text-[#7D6368]" />
                  <input
                    autoFocus
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Jamdani ensembles, silk co-ords, Kashmiri kurtis..."
                    className="w-full bg-transparent font-serif text-xl sm:text-2xl text-[#342327] placeholder:text-[#7D6368] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="ml-4 p-2 text-[#342327] hover:text-[#9A5665]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Suggested:
                </span>
                {QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-1 text-xs text-[#342327] hover:border-[#342327] transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6368]">
                    {query.trim() ? `Atelier Matches (${results.length})` : "Curated Highlights"}
                  </span>
                  {query.trim() && (
                    <Link
                      href={`/shop?q=${encodeURIComponent(query.trim())}`}
                      onClick={closeSearch}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#9A5665] hover:underline"
                    >
                      <span>View All Results</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                {loading ? (
                  <p className="py-6 text-sm text-[#7D6368]">Searching archive...</p>
                ) : results.length === 0 ? (
                  <p className="py-6 text-sm text-[#7D6368]">
                    No pieces found matching &ldquo;{query}&rdquo;. Try searching by fabric or silhouette.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
                    {results.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/product/${item.slug}`}
                        onClick={closeSearch}
                        className="group flex flex-col"
                      >
                        <div className="relative aspect-[3/4] overflow-hidden border border-[#DFC4C8]/70 bg-[#F4E1E3]/50">
                          <Image
                            src={item.images[0]?.url || "/images/cat-threepiece.jpg"}
                            alt={item.name}
                            fill
                            sizes="180px"
                            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <span className="mt-2 font-serif text-sm text-[#342327] group-hover:text-[#9A5665] line-clamp-1">
                          {item.name}
                        </span>
                        <span className="text-xs tabular-nums text-[#7D6368]">
                          {formatPrice(item.priceBDT, item.priceUSD, currency)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
