"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Heart,
  Maximize2,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductItem, ReviewItem } from "@/types/store";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";

interface ProductDetailClientProps {
  product: ProductItem;
  relatedProducts: ProductItem[];
  initialReviews: ReviewItem[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
  initialReviews,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { currency, addToCart, toggleWishlist, isWishlisted, showToast } = useStore();

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Signature"
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.find((s) => s.stock > 0)?.size || product.sizes[0]?.size || "M"
  );
  const [quantity, setQuantity] = useState(1);

  // Interactive Zoom state
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>("description");

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    authorName: "",
    authorLocation: "Dhaka",
    rating: 5,
    title: "",
    quote: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const wishlisted = isWishlisted(product.slug);
  const discountPct =
    currency === "USD"
      ? getDiscountPercent(product.priceUSD, product.compareAtPriceUSD)
      : getDiscountPercent(product.priceBDT, product.compareAtPriceBDT);

  const selectedSizeStock =
    product.sizes.find((s) => s.size === selectedSize)?.stock ?? 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleAddToBag = (openDrawer = true) => {
    addToCart(
      {
        productSlug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        image: product.images[0]?.url || "/images/cat-threepiece.jpg",
        color: selectedColor,
        size: selectedSize,
        quantity,
        priceBDT: product.priceBDT,
        priceUSD: product.priceUSD,
      },
      openDrawer
    );
  };

  const handleBuyNow = () => {
    handleAddToBag(false);
    router.push("/checkout");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          productName: product.name,
          ...reviewForm,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setReviewFormOpen(false);
        setReviewForm({
          authorName: "",
          authorLocation: "Dhaka",
          rating: 5,
          title: "",
          quote: "",
        });
        showToast("Thank you — your review has been published.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-14">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#7D6368]">
        <Link href="/" className="hover:text-[#342327]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-[#342327]">
          {product.categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-[#342327] truncate">{product.name}</span>
      </nav>

      {/* Main Split Product Showcase */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Swiper Gallery + Thumbnails + Hover Zoom */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Thumbnail Rail (Desktop Left) */}
            <div className="order-2 md:order-1 md:col-span-2">
              <Swiper
                onSwiper={setThumbsSwiper}
                spaceBetween={10}
                slidesPerView={4}
                direction="horizontal"
                breakpoints={{
                  768: { direction: "vertical", slidesPerView: 4 },
                }}
                freeMode
                watchSlidesProgress
                modules={[FreeMode, Navigation, Thumbs]}
                className="h-24 md:h-[540px] w-full"
              >
                {product.images.map((img, i) => (
                  <SwiperSlide key={img.url + i} className="cursor-pointer">
                    <div
                      onClick={() => setActiveIndex(i)}
                      className={`relative h-full w-full overflow-hidden border transition-all ${
                        activeIndex === i
                          ? "border-[#9A5665] opacity-100"
                          : "border-[#DFC4C8] opacity-65 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img.url}
                        alt={img.alt}
                        fill
                        sizes="120px"
                        className="object-cover object-top"
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Large Main Image with Hover Lens Zoom */}
            <div className="order-1 md:order-2 md:col-span-10">
              <div className="relative overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]/50">
                <Swiper
                  modules={[Navigation, Thumbs]}
                  thumbs={{
                    swiper:
                      thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
                  }}
                  onSlideChange={(sw) => setActiveIndex(sw.activeIndex)}
                  className="aspect-[3/4] w-full"
                >
                  {product.images.map((img, idx) => (
                    <SwiperSlide key={img.url + idx}>
                      <div
                        onMouseEnter={() => setZoomActive(true)}
                        onMouseLeave={() => setZoomActive(false)}
                        onMouseMove={handleMouseMove}
                        onClick={() => setLightboxOpen(true)}
                        className="relative h-full w-full cursor-zoom-in overflow-hidden"
                      >
                        <Image
                          src={img.url}
                          alt={img.alt}
                          fill
                          priority={idx === 0}
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover object-top transition-transform duration-200 ease-out"
                          style={
                            zoomActive && activeIndex === idx
                              ? {
                                  transform: "scale(1.85)",
                                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                                }
                              : undefined
                          }
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Inspect fullscreen"
                  className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 border border-[#DFC4C8] bg-[#FDF7F5]/92 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5] transition-colors"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Zoom</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Information & Controls */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
              {product.categoryLabel} · {product.sku}
            </span>
            <div className="flex items-center gap-1 text-xs text-[#342327]">
              <Star className="h-3.5 w-3.5 fill-[#9A5665] text-[#9A5665]" />
              <span className="font-medium">{product.rating}</span>
              <span className="text-[#7D6368]">({reviews.length || product.reviewCount})</span>
            </div>
          </div>

          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#342327]">
            {product.name}
          </h1>
          <p className="mt-1.5 text-sm text-[#7D6368]">{product.subtitle}</p>

          {/* Price Band */}
          <div className="mt-6 flex items-baseline gap-3 border-y border-[#DFC4C8]/80 py-4">
            <span className="font-serif text-3xl font-normal tabular-nums text-[#342327]">
              {formatPrice(product.priceBDT, product.priceUSD, currency)}
            </span>
            {discountPct && product.compareAtPriceBDT && product.compareAtPriceUSD && (
              <>
                <span className="text-base text-[#7D6368] line-through tabular-nums">
                  {formatPrice(
                    product.compareAtPriceBDT,
                    product.compareAtPriceUSD,
                    currency
                  )}
                </span>
                <span className="bg-[#9A5665] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[#FDF7F5]">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          {/* Color Selection */}
          <div className="mt-6">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6368]">
              Color Palette:{" "}
              <strong className="font-medium text-[#342327]">{selectedColor}</strong>
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2.5 border px-4 py-2 text-xs transition-colors ${
                    selectedColor === c.name
                      ? "border-[#342327] bg-[#F4E1E3]/60 text-[#342327]"
                      : "border-[#DFC4C8] bg-[#FFFFFF] text-[#7D6368] hover:border-[#342327]"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-[#DFC4C8]"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6368]">
                Size:{" "}
                <strong className="font-medium text-[#342327]">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#342327] underline underline-offset-4 hover:text-[#9A5665]"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>Size & Fit Guide</span>
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {product.sizes.map((s) => (
                <button
                  key={s.size}
                  type="button"
                  disabled={s.stock <= 0}
                  onClick={() => setSelectedSize(s.size)}
                  className={`border py-2.5 text-xs font-medium tracking-wider transition-colors ${
                    s.stock <= 0
                      ? "cursor-not-allowed border-[#DFC4C8]/50 text-[#7D6368]/45 line-through"
                      : selectedSize === s.size
                      ? "border-[#342327] bg-[#342327] text-[#FDF7F5]"
                      : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
                  }`}
                >
                  {s.size}
                </button>
              ))}
            </div>

            <p className="mt-2 text-[11px] text-[#9A5665]">
              {selectedSizeStock <= 3 && selectedSizeStock > 0
                ? `Only ${selectedSizeStock} atelier piece${selectedSizeStock === 1 ? "" : "s"} remaining in size ${selectedSize}.`
                : selectedSize === "Bespoke"
                ? "Made-to-measure: enter measurements in checkout notes (+5–7 atelier days)."
                : "In stock in Dhaka Atelier — ships within 24 hours."}
            </p>
          </div>

          {/* Quantity + CTAs */}
          <div className="mt-7 flex flex-col gap-3">
            <div className="flex gap-3">
              <div className="flex items-center border border-[#DFC4C8] bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 text-sm hover:bg-[#F4E1E3]"
                >
                  −
                </button>
                <span className="w-8 text-center text-xs tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="px-3.5 py-3 text-sm hover:bg-[#F4E1E3]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddToBag(true)}
                className="flex flex-1 items-center justify-center gap-2.5 bg-[#342327] py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Bag</span>
              </button>

              <button
                type="button"
                aria-label="Save to wishlist"
                onClick={() => toggleWishlist(product.slug, product.name)}
                className={`flex w-13 items-center justify-center border transition-colors ${
                  wishlisted
                    ? "border-[#9A5665] bg-[#9A5665] text-[#FDF7F5]"
                    : "border-[#DFC4C8] bg-[#FFFFFF] text-[#342327] hover:border-[#342327]"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full border border-[#342327] bg-[#F4E1E3]/60 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#342327] transition-colors hover:bg-[#342327] hover:text-[#FDF7F5]"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Assurances */}
          <div className="mt-6 grid grid-cols-1 gap-3 border border-[#DFC4C8] bg-[#FFFFFF] p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5665]" />
              <div>
                <p className="text-xs font-medium text-[#342327]">
                  Express Dhaka & Global Courier
                </p>
                <p className="text-[11px] text-[#7D6368]">
                  Complimentary above ৳8,500
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5665]" />
              <div>
                <p className="text-xs font-medium text-[#342327]">
                  14-Day Exchange & Alterations
                </p>
                <p className="text-[11px] text-[#7D6368]">
                  Complimentary Gulshan fitting
                </p>
              </div>
            </div>
          </div>

          {/* Accordions */}
          <div className="mt-8 divide-y divide-[#DFC4C8] border-y border-[#DFC4C8]">
            {[
              {
                key: "description",
                title: "Silhouette & Editorial Notes",
                body: product.description,
              },
              {
                key: "craft",
                title: "Artisan Craft & Provenance",
                body: product.craftStory,
              },
              {
                key: "fabric",
                title: "Fabrication & Garment Care",
                body: product.fabricCare,
              },
              {
                key: "shipping",
                title: "Shipping, Packaging & Exchanges",
                body: "Delivered in JAIFA's signature muslin preservation garment bag. Dhaka orders arrive within 24–48 hours; nationwide within 3–4 days; worldwide DHL courier in 4–6 business days. Unworn pieces may be exchanged within 14 days.",
              },
            ].map((item) => {
              const isOpen = openAccordion === item.key;
              return (
                <div key={item.key}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : item.key)}
                    className="flex w-full items-center justify-between py-4 text-left text-xs font-medium uppercase tracking-[0.2em] text-[#342327]"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm leading-relaxed text-[#342327]/80">
                          {item.body}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Client Reviews Section */}
      <section className="mt-20 border-t border-[#DFC4C8] pt-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
              Client Impressions
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-[#342327]">
              Reviews & Styling Notes
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setReviewFormOpen((v) => !v)}
            className="border border-[#342327] px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5] transition-colors"
          >
            {reviewFormOpen ? "Close Form" : "Write a Client Review"}
          </button>
        </div>

        {reviewFormOpen && (
          <form
            onSubmit={handleSubmitReview}
            className="mt-6 grid grid-cols-1 gap-4 border border-[#DFC4C8] bg-[#F4E1E3]/35 p-6 sm:grid-cols-2"
          >
            <input
              required
              type="text"
              placeholder="Your Name"
              value={reviewForm.authorName}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, authorName: e.target.value }))
              }
              className="border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-sm focus:border-[#342327] focus:outline-none"
            />
            <input
              required
              type="text"
              placeholder="City (e.g. Dhaka, London)"
              value={reviewForm.authorLocation}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, authorLocation: e.target.value }))
              }
              className="border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-sm focus:border-[#342327] focus:outline-none"
            />
            <input
              required
              type="text"
              placeholder="Review Headline"
              value={reviewForm.title}
              onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
              className="border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-sm sm:col-span-2 focus:border-[#342327] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              placeholder="Share your thoughts on fabric weight, embroidery, and fit..."
              value={reviewForm.quote}
              onChange={(e) => setReviewForm((f) => ({ ...f, quote: e.target.value }))}
              className="border border-[#DFC4C8] bg-[#FFFFFF] px-4 py-2.5 text-sm sm:col-span-2 focus:border-[#342327] focus:outline-none"
            />
            <div className="flex items-center justify-between sm:col-span-2">
              <label className="text-xs text-[#342327]">
                Rating:
                <select
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))
                  }
                  className="ml-2 border border-[#DFC4C8] bg-[#FFFFFF] px-2.5 py-1 text-xs"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-[#342327] px-7 py-2.5 text-xs uppercase tracking-[0.2em] text-[#FDF7F5] hover:bg-[#9A5665]"
              >
                {submittingReview ? "Publishing..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.length === 0 ? (
            <p className="text-sm text-[#7D6368]">
              Be the first client to share an impression of {product.name}.
            </p>
          ) : (
            reviews.map((rev, i) => (
              <article
                key={`${rev.authorName}-${i}`}
                className="border border-[#DFC4C8] bg-[#FFFFFF] p-6"
              >
                <div className="flex items-center gap-1 text-[#9A5665]">
                  {Array.from({ length: rev.rating }).map((_, s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <h3 className="mt-3 font-serif text-xl text-[#342327]">{rev.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#342327]/80">
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#DFC4C8]/60 pt-3 text-xs">
                  <span className="font-medium text-[#342327]">
                    {rev.authorName} · {rev.authorLocation}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9A5665]">
                    <Check className="h-3 w-3" /> Verified
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Related Pieces */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#DFC4C8] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9A5665]">
                Pairings
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-[#342327]">
                Complete the Styling
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.18em] text-[#342327] hover:text-[#9A5665]"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((p, idx) => (
              <ProductCard key={p.slug} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#342327]/90 p-6"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close zoom lightbox"
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center border border-[#FDF7F5]/40 text-[#FDF7F5] hover:bg-[#FDF7F5] hover:text-[#342327]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[85vh] w-full max-w-3xl"
            >
              <Image
                src={
                  product.images[activeIndex]?.url ||
                  product.images[0]?.url ||
                  "/images/cat-threepiece.jpg"
                }
                alt={product.name}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#342327]/60 p-4"
          >
            <motion.div
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl border border-[#DFC4C8] bg-[#FDF7F5] p-7 sm:p-9"
            >
              <div className="flex items-start justify-between border-b border-[#DFC4C8] pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A5665]">
                    JAIFA Fit Monograph
                  </span>
                  <h3 className="mt-1 font-serif text-3xl text-[#342327]">
                    Garment Measurements (Inches)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="p-1.5 text-[#342327]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFC4C8] text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
                      <th className="py-3">Size</th>
                      <th className="py-3">Bust</th>
                      <th className="py-3">Waist</th>
                      <th className="py-3">Hip</th>
                      <th className="py-3">Kurta Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFC4C8]/60 text-[#342327]">
                    {[
                      ["XS", '34"', '28"', '37"', '43"'],
                      ["S", '36"', '30"', '39"', '44"'],
                      ["M", '38"', '32"', '41"', '44.5"'],
                      ["L", '40"', '34"', '43"', '45"'],
                      ["XL", '42"', '36"', '46"', '45.5"'],
                    ].map((row) => (
                      <tr key={row[0]}>
                        <td className="py-3 font-medium">{row[0]}</td>
                        <td className="py-3">{row[1]}</td>
                        <td className="py-3">{row[2]}</td>
                        <td className="py-3">{row[3]}</td>
                        <td className="py-3">{row[4]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[#7D6368]">
                Select <strong>Bespoke</strong> if you prefer custom length, sleeve, or bust tailoring—leave your exact measurements in checkout notes or book a virtual fitting with our Dhaka Atelier.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
