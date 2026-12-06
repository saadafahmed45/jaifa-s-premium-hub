"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function FashionCampaign() {
  return (
    <section className="relative w-full overflow-hidden bg-[#342327]">
      <div className="relative h-[68vh] min-h-[480px] max-h-[760px] w-full">
        <Image
          src="/images/campaign-evening.jpg"
          alt="JAIFA Twilight Evening Silk Campaign"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#342327]/85 via-[#342327]/30 to-transparent md:bg-gradient-to-r md:from-[#342327]/78 md:via-[#342327]/25 md:to-transparent" />

        <div className="absolute inset-0 flex items-end md:items-center">
          <div className="mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 md:pb-0 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-lg text-[#FDF7F5]"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#DFC4C8]">
                Evening Campaign · Dusk at the Colonnade
              </span>
              <h2 className="mt-3 font-serif text-4xl sm:text-6xl font-normal leading-[1.06] text-[#FDF7F5]">
                Nocturne in<br />
                <span className="italic text-[#F4E1E3]">Espresso & Wine</span>
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#F4E1E3]/90">
                Sumptuous mulberry silk ensembles paired with madder-dyed cashmere wraps,
                finished with quiet bronze zari for candlelit winter receptions.
              </p>

              <Link
                href="/#shop-the-look"
                className="mt-7 inline-flex items-center gap-3 border border-[#FDF7F5] bg-transparent px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#FDF7F5] hover:text-[#342327]"
              >
                <span>Shop the Look</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
