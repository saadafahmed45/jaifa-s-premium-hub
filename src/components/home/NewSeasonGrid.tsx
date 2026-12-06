"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductItem } from "@/types/store";

interface NewSeasonGridProps {
  products: ProductItem[];
}

export function NewSeasonGrid({ products }: NewSeasonGridProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-4 sm:px-8 lg:px-12 lg:pb-28">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#DFC4C8] pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Autumn — Winter Arrivals
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-[-0.01em] text-[#342327]">
            New Season Collection
          </h2>
        </div>

        <Link
          href="/collections/new-arrivals"
          className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#342327] hover:text-[#9A5665]"
        >
          <span>View All Arrivals</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>

      {/* 2 Columns Mobile, 4 Columns Desktop */}
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
        {products.map((product, index) => (
          <ProductCard key={product.slug} product={product} index={index} />
        ))}
      </div>
    </section>
  );
}
