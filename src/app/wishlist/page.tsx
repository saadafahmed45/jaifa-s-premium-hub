"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductItem } from "@/types/store";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = products.filter((p) => wishlist.includes(p.slug));

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[#DFC4C8] pb-8">
        <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
          Saved Curation
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#342327]">
          Your Wishlist ({savedProducts.length})
        </h1>
        <p className="mt-3 text-sm text-[#7D6368]">
          Pieces saved for upcoming occasions. Sign in with Google to preserve your
          curation across devices.
        </p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#7D6368]">
          Retrieving your saved pieces...
        </p>
      ) : savedProducts.length === 0 ? (
        <div className="my-16 border border-[#DFC4C8] bg-[#F4E1E3]/35 p-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#DFC4C8] bg-[#FDF7F5]">
            <Heart className="h-5 w-5 text-[#7D6368]" />
          </div>
          <h2 className="mt-5 font-serif text-3xl text-[#342327]">
            No pieces saved yet
          </h2>
          <p className="mt-2 text-sm text-[#7D6368]">
            Tap the heart icon on any silhouette to preserve it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#342327] px-8 py-3.5 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665]"
          >
            Explore the Collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {savedProducts.map((p, idx) => (
            <ProductCard key={p.slug} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
