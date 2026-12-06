"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function Footer() {
  const { currency, toggleCurrency } = useStore();

  return (
    <footer className="bg-[#342327] text-[#FDF7F5] border-t border-[#DFC4C8]/20">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-3xl tracking-[0.34em] text-[#FDF7F5]">
                JAIFA
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#DFC4C8]">
              An independent South Asian luxury house uniting heritage Jamdani looms,
              Kashmiri Aari embroidery, and quiet architectural tailoring from our
              Dhaka atelier.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 text-xs text-[#DFC4C8]">
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="h-3.5 w-3.5 text-[#DFC4C8]" />
                Road 71, Gulshan-2, Dhaka 1212, Bangladesh
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 text-[#DFC4C8]" />
                +880 1711-004820 (Concierge 10 AM — 8 PM)
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-[#DFC4C8]" />
                atelier@jaifafashion.com
              </span>
            </div>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <h4 className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#DFC4C8]">
              Collections
            </h4>
            <ul className="mt-5 flex flex-col gap-3 text-sm text-[#F4E1E3]">
              <li>
                <Link href="/collections/new-arrivals" className="hover:text-[#FFFFFF] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/collections/signature" className="hover:text-[#FFFFFF] transition-colors">
                  Signature Edit
                </Link>
              </li>
              <li>
                <Link href="/shop?category=three-piece" className="hover:text-[#FFFFFF] transition-colors">
                  Three-Piece Suits
                </Link>
              </li>
              <li>
                <Link href="/shop?category=co-ord-sets" className="hover:text-[#FFFFFF] transition-colors">
                  Co-Ord Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=kurtis" className="hover:text-[#FFFFFF] transition-colors">
                  Kashmiri Kurtis
                </Link>
              </li>
              <li>
                <Link href="/shop?category=phiran" className="hover:text-[#FFFFFF] transition-colors">
                  Handloom Phirans
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#DFC4C8]">
              Client Care
            </h4>
            <ul className="mt-5 flex flex-col gap-3 text-sm text-[#F4E1E3]">
              <li>
                <Link href="/client-care#shipping" className="hover:text-[#FFFFFF] transition-colors">
                  Shipping & Express Delivery
                </Link>
              </li>
              <li>
                <Link href="/client-care#returns" className="hover:text-[#FFFFFF] transition-colors">
                  Returns & Alterations
                </Link>
              </li>
              <li>
                <Link href="/client-care#size-guide" className="hover:text-[#FFFFFF] transition-colors">
                  Size & Bespoke Fit Guide
                </Link>
              </li>
              <li>
                <Link href="/client-care#care" className="hover:text-[#FFFFFF] transition-colors">
                  Garment Preservation Care
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#FFFFFF] transition-colors">
                  Track Order & Account
                </Link>
              </li>
            </ul>
          </div>

          {/* House & Policies */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#DFC4C8]">
              The House
            </h4>
            <ul className="mt-5 flex flex-col gap-3 text-sm text-[#F4E1E3]">
              <li>
                <Link href="/atelier" className="hover:text-[#FFFFFF] transition-colors">
                  Dhaka Heritage & Artisans
                </Link>
              </li>
              <li>
                <Link href="/client-care#privacy" className="hover:text-[#FFFFFF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/client-care#terms" className="hover:text-[#FFFFFF] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#FFFFFF] transition-colors">
                  Atelier Admin Studio
                </Link>
              </li>
            </ul>

            <div className="mt-7 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="JAIFA Instagram"
                className="flex h-9 w-9 items-center justify-center border border-[#DFC4C8]/35 text-[#F4E1E3] hover:border-[#FDF7F5] hover:text-[#FDF7F5]"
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
              </a>
              <button
                type="button"
                onClick={toggleCurrency}
                className="border border-[#DFC4C8]/35 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-[#F4E1E3] hover:border-[#FDF7F5] hover:text-[#FDF7F5]"
              >
                Currency: {currency === "BDT" ? "BDT ৳" : "USD $"}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#DFC4C8]/20 pt-7 text-[11px] tracking-wider text-[#DFC4C8]/80 sm:flex-row">
          <p>© {new Date().getFullYear()} JAIFA Fashion House. Crafted in Dhaka, worn worldwide.</p>
          <p>Pearl Blush · Silk Rose · Velvet Cocoa · Rosewood Atelier Edition</p>
        </div>
      </div>
    </footer>
  );
}
