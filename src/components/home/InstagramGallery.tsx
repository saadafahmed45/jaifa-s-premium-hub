"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { InstagramPost } from "@/data/catalog";

interface InstagramGalleryProps {
  posts: InstagramPost[];
}

export function InstagramGallery({ posts }: InstagramGalleryProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 md:py-24 lg:px-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
            Visual Diary
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#342327]">
            From the Atelier Journal
          </h2>
        </div>

        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#342327] hover:text-[#9A5665]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
          <span>@jaifa.atelier</span>
        </a>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: i * 0.05 }}
          >
            <Link
              href={`/product/${post.productSlug}`}
              className="group relative block aspect-[3/4] overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]"
            >
              <Image
                src={post.image}
                alt={post.caption}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 18vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-[#342327]/70 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="text-[11px] leading-relaxed text-[#FDF7F5] line-clamp-3">
                  {post.caption}
                </p>
                <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#DFC4C8]">
                  Shop Featured Piece
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
