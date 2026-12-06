"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductItem } from "@/types/store";

import "swiper/css";

interface BestSellersCarouselProps {
  products: ProductItem[];
}

export function BestSellersCarousel({ products }: BestSellersCarouselProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#DFC4C8] pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Most Requested Pieces
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-[-0.01em] text-[#342327]">
            House Best Sellers
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/collections/best-sellers"
            className="hidden sm:inline-block text-xs uppercase tracking-[0.2em] text-[#342327] hover:text-[#9A5665]"
          >
            View All
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous best sellers"
              className="bestseller-prev flex h-10 w-10 items-center justify-center border border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] transition-colors hover:border-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next best sellers"
              className="bestseller-next flex h-10 w-10 items-center justify-center border border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] transition-colors hover:border-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-10">
        <Swiper
          modules={[Navigation]}
          navigation={{
            prevEl: ".bestseller-prev",
            nextEl: ".bestseller-next",
          }}
          spaceBetween={16}
          slidesPerView={1.35}
          breakpoints={{
            540: { slidesPerView: 2.1, spaceBetween: 20 },
            900: { slidesPerView: 3, spaceBetween: 24 },
            1200: { slidesPerView: 4, spaceBetween: 28 },
          }}
        >
          {products.map((product, index) => (
            <SwiperSlide key={product.slug}>
              <ProductCard product={product} index={index} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
