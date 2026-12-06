"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function BrandStory() {
  return (
    <section className="w-full border-t border-[#DFC4C8] bg-[#FDF7F5] py-16 md:py-24 lg:py-28">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Story Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 lg:order-1 lg:col-span-6"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            The Dhaka Atelier
          </span>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal leading-[1.08] text-[#342327]">
            Slow Handwork.<br />
            <span className="italic">Unrushed Luxury.</span>
          </h2>
          <p className="mt-6 text-sm sm:text-[15px] leading-[1.8] text-[#342327]/80">
            Born in Dhaka between historic Jamdani weaving riverbanks and contemporary
            studio pattern rooms, JAIFA rejects seasonal excess. Every garment is
            numbered, cut in small runs, and hand-finished by master embroidery artisans
            whose craft passes down across generations.
          </p>

          <div className="mt-8 space-y-5 border-t border-[#DFC4C8] pt-6">
            <div className="flex gap-4">
              <span className="font-serif text-xl italic text-[#9A5665]">01</span>
              <div>
                <h3 className="font-serif text-xl text-[#342327]">Artisan-Led Lineage</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#7D6368]">
                  Direct partnerships with Narayanganj Jamdani weavers and Kashmiri Aari specialists.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="font-serif text-xl italic text-[#9A5665]">02</span>
              <div>
                <h3 className="font-serif text-xl text-[#342327]">Pure Natural Textiles</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#7D6368]">
                  100-count muslin, unbleached Bengal linen, mulberry raw silk, and habotai linings.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="font-serif text-xl italic text-[#9A5665]">03</span>
              <div>
                <h3 className="font-serif text-xl text-[#342327]">Bespoke Tailoring Notes</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#7D6368]">
                  Complimentary custom length and sleeve adjustments crafted at our Gulshan atelier.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/atelier"
            className="mt-8 inline-flex items-center gap-3 bg-[#342327] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
          >
            <span>Discover Our Craft</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        {/* Layered Editorial Photography */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 relative lg:order-2 lg:col-span-6"
        >
          <div className="relative ml-auto aspect-[3/4] w-full max-w-lg overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]">
            <Image
              src="/images/brand-craft.jpg"
              alt="Master artisan hand-embroidering gold zari onto ivory Jamdani muslin"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
            />
          </div>

          {/* Subtle Architectural Accent Card */}
          <div className="mt-5 sm:mt-0 sm:absolute sm:-bottom-8 sm:left-0 max-w-xs border border-[#DFC4C8] bg-[#F4E1E3] p-5">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A5665]">
              Atelier Standard
            </span>
            <p className="mt-1.5 font-serif text-lg leading-snug text-[#342327]">
              &ldquo;True luxury is felt in the quiet weight of silk and the patience of the hand.&rdquo;
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
