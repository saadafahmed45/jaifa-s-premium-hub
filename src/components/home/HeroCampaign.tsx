"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import type { HeroSlideItem, SliderSettingsConfig } from "@/types/store";
import { DEFAULT_SLIDER_SETTINGS } from "@/data/catalog";

import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

interface HeroCampaignProps {
  slides: HeroSlideItem[];
  settings?: SliderSettingsConfig;
}

export function HeroCampaign({
  slides,
  settings = DEFAULT_SLIDER_SETTINGS,
}: HeroCampaignProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="relative w-full overflow-hidden bg-[#342327]">
      <Swiper
        modules={[Autoplay, EffectFade, Pagination, Navigation]}
        effect={settings.effect}
        fadeEffect={{ crossFade: true }}
        autoplay={
          settings.autoplay
            ? { delay: settings.autoplayDelayMs, disableOnInteraction: false }
            : false
        }
        speed={settings.transitionSpeedMs}
        loop={settings.loop && slides.length > 1}
        pagination={{ clickable: true }}
        navigation={{
          prevEl: ".hero-prev-btn",
          nextEl: ".hero-next-btn",
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="jaifa-swiper h-[78svh] min-h-[540px] max-h-[880px] w-full"
      >
        {slides.map((slide, idx) => (
          <SwiperSlide
            key={slide.id || slide.slug || idx}
            className="relative h-full w-full overflow-hidden"
          >
            {/* Image with subtle active zoom */}
            <div
              key={`${slide.id}-${activeIndex === idx ? "active" : "idle"}`}
              className={`relative h-full w-full ${
                activeIndex === idx ? "jaifa-hero-zoom" : ""
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-center md:object-[center_22%]"
              />
            </div>

            {/* Subtle readability scrim at lower & left edge only */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#342327]/80 via-[#342327]/25 to-transparent md:bg-gradient-to-r md:from-[#342327]/72 md:via-[#342327]/28 md:to-transparent" />

            {/* Editorial Typography Composition */}
            <div className="absolute inset-0 flex items-end md:items-center">
              <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 sm:px-8 md:pb-0 lg:px-12">
                <motion.div
                  key={`text-${slide.id}-${activeIndex}`}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl text-[#FDF7F5]"
                >
                  <span className="inline-block border-l border-[#DFC4C8] pl-3 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#F4E1E3]">
                    {slide.eyebrow}
                  </span>

                  <h1 className="mt-4 font-serif text-4xl sm:text-6xl lg:text-[72px] font-normal leading-[1.02] tracking-[-0.02em] text-[#FDF7F5]">
                    {slide.headline}
                    <br />
                    <span className="italic font-normal text-[#F4E1E3]">
                      {slide.italicAccent}
                    </span>
                  </h1>

                  <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#F4E1E3]/90">
                    {slide.description}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link
                      href={slide.ctaHref}
                      className="inline-flex items-center gap-3 bg-[#FDF7F5] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#342327] transition-colors duration-300 hover:bg-[#9A5665] hover:text-[#FDF7F5]"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <Link
                      href={slide.secondaryHref}
                      className="inline-flex items-center gap-2 border border-[#FDF7F5]/55 px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] text-[#FDF7F5] transition-colors hover:border-[#FDF7F5] hover:bg-[#FDF7F5]/10"
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </SwiperSlide>
        ))}

        {/* Custom Desktop Arrow Controls */}
        {settings.showArrows && (
          <div className="pointer-events-none absolute bottom-7 right-5 sm:right-8 lg:right-12 z-20 hidden sm:flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous campaign slide"
              className="hero-prev-btn pointer-events-auto flex h-10 w-10 items-center justify-center border border-[#FDF7F5]/40 bg-[#342327]/40 text-[#FDF7F5] transition-colors hover:bg-[#FDF7F5] hover:text-[#342327]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next campaign slide"
              className="hero-next-btn pointer-events-auto flex h-10 w-10 items-center justify-center border border-[#FDF7F5]/40 bg-[#342327]/40 text-[#FDF7F5] transition-colors hover:bg-[#FDF7F5] hover:text-[#342327]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </Swiper>
    </section>
  );
}
