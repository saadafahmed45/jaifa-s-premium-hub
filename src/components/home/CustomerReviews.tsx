"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import type { ReviewItem } from "@/types/store";

import "swiper/css";
import "swiper/css/pagination";

interface CustomerReviewsProps {
  reviews: ReviewItem[];
}

export function CustomerReviews({ reviews }: CustomerReviewsProps) {
  return (
    <section className="w-full border-y border-[#DFC4C8] bg-[#F4E1E3] py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="text-center"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
            Client Notes
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal text-[#342327]">
            Worn Around the World
          </h2>
        </motion.div>

        <div className="mt-12">
          <Swiper
            modules={[Pagination]}
            pagination={{ clickable: true }}
            spaceBetween={20}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2, spaceBetween: 24 },
              1120: { slidesPerView: 3, spaceBetween: 28 },
            }}
            className="jaifa-reviews-swiper pb-12"
          >
            {reviews.map((rev, idx) => (
              <SwiperSlide key={`${rev.authorName}-${idx}`} className="h-auto">
                <article className="flex h-full flex-col justify-between border border-[#DFC4C8] bg-[#FDF7F5] p-7 sm:p-8">
                  <div>
                    <div className="flex items-center gap-1 text-[#9A5665]">
                      {Array.from({ length: rev.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-normal text-[#342327]">
                      &ldquo;{rev.title}&rdquo;
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#342327]/80">
                      {rev.quote}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#DFC4C8]/70 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#342327]">
                          {rev.authorName}
                        </p>
                        <p className="text-[11px] text-[#7D6368]">{rev.authorLocation}</p>
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#9A5665]">
                          Verified Client
                        </span>
                      )}
                    </div>
                    {rev.productSlug && (
                      <Link
                        href={`/product/${rev.productSlug}`}
                        className="mt-2 inline-block text-[11px] text-[#7D6368] underline underline-offset-4 hover:text-[#342327]"
                      >
                        {rev.productName}
                      </Link>
                    )}
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
