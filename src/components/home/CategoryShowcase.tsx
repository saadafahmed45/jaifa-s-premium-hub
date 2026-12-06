"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { CategoryItem } from "@/types/store";

interface CategoryShowcaseProps {
  categories: CategoryItem[];
}

export function CategoryShowcase({ categories }: CategoryShowcaseProps) {
  const ordered = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);
  const anchor = ordered[0];
  const rest = ordered.slice(1, 5);

  if (!anchor) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#DFC4C8] pb-6 md:flex-row md:items-end"
      >
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Curated Silhouettes
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-[-0.01em] text-[#342327]">
            Explore by Category
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#7D6368]">
          From handloom Jamdani three-piece suites to winter Kashmiri Aari phirans,
          each category embodies measured drape and artisan discipline.
        </p>
      </motion.div>

      {/* Asymmetric Editorial Showcase Grid */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        {/* Large Left Anchor Category */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-2 lg:col-span-6 lg:row-span-2"
        >
          <Link
            href={`/shop?category=${anchor.slug}`}
            className="group relative flex h-full min-h-[460px] lg:min-h-[680px] w-full flex-col justify-end overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]"
          >
            <Image
              src={anchor.image}
              alt={anchor.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#342327]/80 via-[#342327]/15 to-transparent" />
            <div className="relative z-10 flex items-end justify-between gap-4 p-7 sm:p-9 text-[#FDF7F5]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#DFC4C8]">
                  {anchor.subtitle}
                </span>
                <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl font-normal">
                  {anchor.name}
                </h3>
                <p className="mt-2 max-w-sm text-xs sm:text-sm text-[#F4E1E3]/90">
                  {anchor.description}
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#FDF7F5]/45 bg-[#342327]/35 text-[#FDF7F5] transition-all duration-300 group-hover:bg-[#FDF7F5] group-hover:text-[#342327]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </motion.div>

        {/* Right 2x2 Asymmetric Editorial Cards */}
        {rest.map((cat, idx) => (
          <motion.div
            key={cat.slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.7,
              delay: 0.08 * (idx + 1),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-3"
          >
            <Link
              href={`/shop?category=${cat.slug}`}
              className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#342327]/80 via-[#342327]/15 to-transparent" />
              <div className="relative z-10 flex items-end justify-between gap-2 p-5 sm:p-6 text-[#FDF7F5]">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#DFC4C8]">
                    {cat.subtitle}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-normal leading-tight">
                    {cat.name}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#FDF7F5]/40 text-[#FDF7F5] transition-colors group-hover:bg-[#FDF7F5] group-hover:text-[#342327]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
