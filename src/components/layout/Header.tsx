"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const CATEGORY_LINKS = [
  { label: "Three-Piece Ensembles", href: "/shop?category=three-piece" },
  { label: "Co-Ord Sets", href: "/shop?category=co-ord-sets" },
  { label: "Kashmiri Kurtis", href: "/shop?category=kurtis" },
  { label: "Handloom Phirans", href: "/shop?category=phiran" },
  { label: "Silk & Organza Dupattas", href: "/shop?category=dupattas" },
];

const CURATED_EDITS = [
  { label: "Autumn — Winter '26", href: "/collections/new-arrivals" },
  { label: "Signature Zardozi", href: "/collections/signature" },
  { label: "Festive Evening Edit", href: "/collections/festive-edit" },
  { label: "Best Sellers", href: "/collections/best-sellers" },
  { label: "Private Archive Sale", href: "/collections/sale" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const {
    cartCount,
    wishlist,
    currency,
    toggleCurrency,
    openCart,
    openSearch,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [announcementText, setAnnouncementText] = useState(
    "Complimentary Express Delivery Above ৳8,500 · Crafted in Dhaka Atelier"
  );
  const [megaPath, setMegaPath] = useState<string | null>(null);
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const [accountPath, setAccountPath] = useState<string | null>(null);
  const megaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const megaOpen = megaPath === pathname;
  const mobileOpen = mobilePath === pathname;
  const accountOpen = accountPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        if (typeof data.settings.announcementText === "string") {
          setAnnouncementText(data.settings.announcementText);
        }
        if (typeof data.settings.showAnnouncement === "boolean") {
          setShowAnnouncement(data.settings.showAnnouncement);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleMegaEnter = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    setMegaPath(pathname);
  };

  const handleMegaLeave = () => {
    megaTimerRef.current = setTimeout(() => setMegaPath(null), 180);
  };

  const isHome = pathname === "/";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Minimal Announcement Bar */}
      <AnimatePresence>
        {showAnnouncement && (
          <motion.div
            initial={{ height: 36, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative flex h-9 items-center justify-between border-b border-[#DFC4C8] bg-[#F4E1E3] px-4 sm:px-8 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#342327]"
          >
            <div className="hidden md:flex items-center gap-3 text-[#7D6368]">
              <button
                type="button"
                onClick={toggleCurrency}
                className="hover:text-[#9A5665] transition-colors"
                title="Switch currency"
              >
                {currency === "BDT" ? "BDT (৳)" : "USD ($)"}
              </button>
            </div>
            <p className="mx-auto text-center truncate px-6">
              {announcementText}
            </p>
            <button
              type="button"
              aria-label="Dismiss announcement"
              onClick={() => setShowAnnouncement(false)}
              className="text-[#7D6368] hover:text-[#342327]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sticky Header */}
      <div
        onMouseLeave={handleMegaLeave}
        className={`relative transition-all duration-500 ${
          scrolled || megaOpen || !isHome
            ? "border-b border-[#DFC4C8] bg-[#FDF7F5]"
            : "border-b border-[#DFC4C8]/45 bg-[#FDF7F5]/92 backdrop-blur-sm"
        }`}
      >
        <div
          className={`mx-auto grid max-w-[1440px] grid-cols-3 items-center px-4 sm:px-8 lg:px-12 transition-all duration-300 ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          {/* Left Navigation */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobilePath(pathname)}
              className="flex lg:hidden items-center justify-center p-1.5 text-[#342327]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Search mobile"
              onClick={openSearch}
              className="flex lg:hidden items-center justify-center p-1.5 text-[#342327]"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <nav className="hidden lg:flex items-center gap-7 text-[11px] font-medium uppercase tracking-[0.2em] text-[#342327]">
              <Link
                href="/collections/new-arrivals"
                className="hover:text-[#9A5665] transition-colors whitespace-nowrap"
              >
                New Arrivals
              </Link>

              <button
                type="button"
                onMouseEnter={handleMegaEnter}
                onClick={() => setMegaPath((prev) => (prev === pathname ? null : pathname))}
                className={`inline-flex items-center gap-1 uppercase tracking-[0.2em] transition-colors ${
                  megaOpen ? "text-[#9A5665]" : "hover:text-[#9A5665]"
                }`}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    megaOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/shop"
                className="hover:text-[#9A5665] transition-colors whitespace-nowrap"
              >
                Shop All
              </Link>

              <Link
                href="/#shop-the-look"
                className="hidden xl:inline-block hover:text-[#9A5665] transition-colors whitespace-nowrap"
              >
                Lookbook
              </Link>
            </nav>
          </div>

          {/* Centered Brand Wordmark */}
          <div className="flex justify-center">
            <Link
              href="/"
              className="group flex flex-col items-center text-center"
            >
              <span className="font-serif text-2xl sm:text-[28px] font-normal tracking-[0.34em] text-[#342327] pl-[0.34em] transition-colors group-hover:text-[#9A5665]">
                JAIFA
              </span>
              <span className="hidden sm:block text-[8px] uppercase tracking-[0.36em] text-[#7D6368] pl-[0.36em]">
                Dhaka Atelier
              </span>
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <Link
              href="/atelier"
              className="hidden xl:inline-block text-[11px] font-medium uppercase tracking-[0.2em] text-[#342327] hover:text-[#9A5665] transition-colors"
            >
              Atelier
            </Link>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search pieces"
              className="hidden lg:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#342327] hover:text-[#9A5665] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex items-center justify-center p-1 text-[#342327] hover:text-[#9A5665] transition-colors"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#9A5665] text-[9px] font-medium text-[#FDF7F5]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account Dropdown */}
            <div className="relative">
              {session?.user ? (
                <button
                  type="button"
                  onClick={() => setAccountPath((prev) => (prev === pathname ? null : pathname))}
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 p-1 text-[#342327] hover:text-[#9A5665]"
                >
                  {session.user.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || "Account"}
                      width={24}
                      height={24}
                      className="rounded-full border border-[#DFC4C8]"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DFC4C8] bg-[#F4E1E3] text-[10px] font-medium uppercase">
                      {session.user.name?.[0] || "J"}
                    </span>
                  )}
                </button>
              ) : (
                <Link
                  href="/auth/signin"
                  aria-label="Sign in"
                  className="flex items-center p-1 text-[#342327] hover:text-[#9A5665] transition-colors"
                >
                  <User className="h-4.5 w-4.5" />
                </Link>
              )}

              <AnimatePresence>
                {accountOpen && session?.user && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-3 w-56 border border-[#DFC4C8] bg-[#FDF7F5] p-4 shadow-md z-50"
                  >
                    <div className="border-b border-[#DFC4C8]/70 pb-3">
                      <p className="text-xs font-medium text-[#342327] truncate">
                        {session.user.name}
                      </p>
                      <p className="text-[11px] text-[#7D6368] truncate">
                        {session.user.email}
                      </p>
                    </div>
                    <div className="mt-2 flex flex-col gap-1 text-xs">
                      <Link
                        href="/account"
                        className="py-1.5 hover:text-[#9A5665]"
                      >
                        My Profile & Orders
                      </Link>
                      <Link
                        href="/wishlist"
                        className="py-1.5 hover:text-[#9A5665]"
                      >
                        Saved Wishlist ({wishlist.length})
                      </Link>
                      {session.user.role === "admin" && (
                        <Link
                          href="/admin"
                          className="py-1.5 font-medium text-[#9A5665] hover:underline"
                        >
                          Atelier Admin Studio
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="mt-1 border-t border-[#DFC4C8]/60 pt-2 text-left text-[#7D6368] hover:text-[#342327]"
                      >
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Shopping Bag Trigger */}
            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-2 border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[#342327] transition-colors hover:border-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums font-medium">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Expandable Full-Width Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={handleMegaEnter}
              onMouseLeave={handleMegaLeave}
              className="hidden lg:block absolute inset-x-0 top-full border-t border-b border-[#DFC4C8] bg-[#FDF7F5] shadow-sm"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-12 py-10">
                <div className="col-span-3">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#7D6368]">
                    By Category
                  </span>
                  <ul className="mt-4 flex flex-col gap-3">
                    {CATEGORY_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMegaPath(null)}
                          className="font-serif text-lg text-[#342327] hover:text-[#9A5665] transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-3">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#7D6368]">
                    Curated Edits
                  </span>
                  <ul className="mt-4 flex flex-col gap-3">
                    {CURATED_EDITS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMegaPath(null)}
                          className="text-sm text-[#342327] hover:text-[#9A5665] transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-6 grid grid-cols-2 gap-6">
                  <Link
                    href="/collections/signature"
                    onClick={() => setMegaPath(null)}
                    className="group relative overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src="/images/signature-editorial.jpg"
                        alt="Signature Zardozi Collection"
                        fill
                        sizes="300px"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A5665]">
                        Atelier Signature
                      </span>
                      <p className="mt-1 font-serif text-xl text-[#342327]">
                        Zardozi & Jamdani Monograph
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/shop?category=phiran"
                    onClick={() => setMegaPath(null)}
                    className="group relative overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src="/images/hero-2.jpg"
                        alt="Velvet Phiran Capsule"
                        fill
                        sizes="300px"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A5665]">
                        Winter Edit
                      </span>
                      <p className="mt-1 font-serif text-xl text-[#342327]">
                        Silk-Velvet & Kashmiri Phirans
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobilePath(null)}
              className="fixed inset-0 z-[70] bg-[#342327]/50 lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-0 left-0 top-0 z-[80] flex w-80 max-w-[85vw] flex-col border-r border-[#DFC4C8] bg-[#FDF7F5] lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#DFC4C8] px-6 py-5">
                <span className="font-serif text-2xl tracking-[0.3em] text-[#342327]">
                  JAIFA
                </span>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobilePath(null)}
                  className="p-1.5 text-[#342327]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="flex flex-col gap-4 border-b border-[#DFC4C8]/70 pb-6">
                  <Link
                    href="/collections/new-arrivals"
                    onClick={() => setMobilePath(null)}
                    className="font-serif text-2xl text-[#342327]"
                  >
                    New Arrivals
                  </Link>
                  <Link
                    href="/shop"
                    onClick={() => setMobilePath(null)}
                    className="font-serif text-2xl text-[#342327]"
                  >
                    Shop All Pieces
                  </Link>
                  <Link
                    href="/collections/signature"
                    onClick={() => setMobilePath(null)}
                    className="font-serif text-2xl text-[#342327]"
                  >
                    Signature Monograph
                  </Link>
                  <Link
                    href="/#shop-the-look"
                    onClick={() => setMobilePath(null)}
                    className="font-serif text-2xl text-[#342327]"
                  >
                    Shop the Look
                  </Link>
                  <Link
                    href="/atelier"
                    onClick={() => setMobilePath(null)}
                    className="font-serif text-2xl text-[#342327]"
                  >
                    The Dhaka Atelier
                  </Link>
                </div>

                <div className="mt-6">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#7D6368]">
                    Categories
                  </span>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {CATEGORY_LINKS.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          onClick={() => setMobilePath(null)}
                          className="text-sm text-[#342327] hover:text-[#9A5665]"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#DFC4C8]/70 pt-5">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#7D6368]">
                    Currency
                  </span>
                  <button
                    type="button"
                    onClick={toggleCurrency}
                    className="border border-[#DFC4C8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#342327]"
                  >
                    {currency === "BDT" ? "BDT (৳)" : "USD ($)"}
                  </button>
                </div>
              </div>

              <div className="border-t border-[#DFC4C8] p-6">
                <Link
                  href={session?.user ? "/account" : "/auth/signin"}
                  onClick={() => setMobilePath(null)}
                  className="block w-full bg-[#342327] py-3 text-center text-xs uppercase tracking-[0.2em] text-[#FDF7F5]"
                >
                  {session?.user ? "My Atelier Account" : "Sign In / Join"}
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
