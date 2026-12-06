"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function SignatureCollection() {
  return (
    <section className="w-full border-y border-[#DFC4C8] bg-[#F4E1E3]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Lifestyle Editorial Photograph */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-[460px] sm:min-h-[600px] lg:col-span-6 lg:min-h-[720px] overflow-hidden"
        >
          <Image
            src="/images/signature-editorial.jpg"
            alt="Signature Zardozi and Jamdani heirloom ensemble"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-top"
          />
        </motion.div>

        {/* Right Editorial Storytelling Canvas */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:col-span-6 lg:px-16 xl:px-24"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
            Signature Atelier Monograph
          </span>

          <h2 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] tracking-[-0.015em] text-[#342327]">
            The Zardozi &<br />
            <span className="italic">Raw Silk</span> Archive
          </h2>

          <p className="mt-6 max-w-lg text-sm sm:text-[15px] leading-[1.75] text-[#342327]/80">
            Reserved for moments that linger in memory. Each Signature piece begins on
            historic Dhaka pit looms and wooden adda frames, where gold dabka coils,
            champagne resham knots, and hand-guided Aari petals converge over pure
            mulberry silk and featherlight Jamdani organza.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 border-y border-[#DFC4C8] py-5 sm:grid-cols-3">
            <div>
              <span className="block font-serif text-2xl text-[#342327]">18 Days</span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#7D6368]">
                Handloom Weaving
              </span>
            </div>
            <div>
              <span className="block font-serif text-2xl text-[#342327]">100% Pure</span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#7D6368]">
                Mulberry & Muslin
              </span>
            </div>
            <div>
              <span className="block font-serif text-2xl text-[#342327]">Bespoke</span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#7D6368]">
                Atelier Tailoring
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/collections/signature"
              className="inline-flex items-center gap-3 bg-[#342327] px-8 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/atelier"
              className="border-b border-[#342327] pb-1 text-xs uppercase tracking-[0.18em] text-[#342327] hover:text-[#9A5665] hover:border-[#9A5665]"
            >
              Read Atelier Notes
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
