"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Upload, X } from "lucide-react";
import type {
  CategoryItem,
  ProductColor,
  ProductImage,
  ProductItem,
  ProductSizeStock,
  SizeOption,
} from "@/types/store";

interface ProductFormDrawerProps {
  product: ProductItem | null; // null = creating new piece
  categories: CategoryItem[];
  mongoConnected: boolean;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}

const ALL_SIZE_OPTIONS: SizeOption[] = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "Free Size",
  "Bespoke",
];

export function ProductFormDrawer({
  product,
  categories,
  mongoConnected,
  onClose,
  onSaved,
}: ProductFormDrawerProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name || "");
  const [sku, setSku] = useState(product?.sku || "");
  const [subtitle, setSubtitle] = useState(product?.subtitle || "");
  const [category, setCategory] = useState(
    product?.category || categories[0]?.slug || "three-piece"
  );
  const [collectionSlug, setCollectionSlug] = useState(
    product?.collectionSlug || "new-arrivals"
  );
  const [priceBDT, setPriceBDT] = useState(String(product?.priceBDT ?? 12500));
  const [compareAtPriceBDT, setCompareAtPriceBDT] = useState(
    product?.compareAtPriceBDT ? String(product.compareAtPriceBDT) : ""
  );
  const [priceUSD, setPriceUSD] = useState(String(product?.priceUSD ?? 115));
  const [compareAtPriceUSD, setCompareAtPriceUSD] = useState(
    product?.compareAtPriceUSD ? String(product.compareAtPriceUSD) : ""
  );
  const [description, setDescription] = useState(product?.description || "");
  const [craftStory, setCraftStory] = useState(
    product?.craftStory || "Handcrafted in the JAIFA Dhaka Atelier."
  );
  const [fabricCare, setFabricCare] = useState(
    product?.fabricCare || "Pure Natural Silk & Muslin · Dry Clean Only"
  );
  const [tagsInput, setTagsInput] = useState((product?.tags || []).join(", "));

  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? true);
  const [isBestSeller, setIsBestSeller] = useState(product?.isBestSeller ?? false);
  const [isSignature, setIsSignature] = useState(product?.isSignature ?? false);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);

  const [colors, setColors] = useState<ProductColor[]>(
    product?.colors?.length
      ? product.colors
      : [{ name: "Blush Ivory", hex: "#FDF7F5" }]
  );
  const [sizes, setSizes] = useState<ProductSizeStock[]>(
    product?.sizes?.length
      ? product.sizes
      : [
          { size: "S", stock: 5 },
          { size: "M", stock: 8 },
          { size: "L", stock: 5 },
        ]
  );
  const [images, setImages] = useState<ProductImage[]>(
    product?.images?.length
      ? product.images
      : [{ url: "/images/cat-threepiece.jpg", alt: "Product preview", isPrimary: true }]
  );

  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("alt", name || file.name);
      form.append("folder", "products");
      const res = await fetch("/api/images/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
      } else {
        setImages((prev) => [
          ...prev,
          { url: data.url, alt: name || file.name, isPrimary: prev.length === 0 },
        ]);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const url = newImageUrl.trim();
    if (!url) return;
    setImages((prev) => [
      ...prev,
      { url, alt: name || "JAIFA Piece", isPrimary: prev.length === 0 },
    ]);
    setNewImageUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!mongoConnected) {
      setError("Connect MONGODB_URI in .env.local to save catalog changes.");
      return;
    }

    setSaving(true);
    const matchedCat = categories.find((c) => c.slug === category);
    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      subtitle: subtitle.trim() || "Dhaka Atelier Edition",
      category,
      categoryLabel: matchedCat?.name || category.replace(/-/g, " "),
      collectionSlug,
      priceBDT: Number(priceBDT) || 0,
      compareAtPriceBDT: compareAtPriceBDT ? Number(compareAtPriceBDT) : null,
      priceUSD: Number(priceUSD) || Math.round((Number(priceBDT) || 0) / 110),
      compareAtPriceUSD: compareAtPriceUSD ? Number(compareAtPriceUSD) : null,
      description:
        description.trim() ||
        "Handcrafted in limited quantity by JAIFA Dhaka Atelier artisans.",
      craftStory: craftStory.trim(),
      fabricCare: fabricCare.trim(),
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      isNewArrival,
      isBestSeller,
      isSignature,
      isFeatured,
      colors,
      sizes,
      images: images.length
        ? images
        : [{ url: "/images/cat-threepiece.jpg", alt: name, isPrimary: true }],
    };

    try {
      const endpoint = isEditing
        ? `/api/products/${encodeURIComponent(product!.slug)}`
        : "/api/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save product.");
        setSaving(false);
        return;
      }

      await onSaved(
        isEditing
          ? `Updated "${data.product.name}" successfully.`
          : `Published new piece "${data.product.name}".`
      );
      onClose();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#342327]/55 backdrop-blur-[2px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DFC4C8] bg-[#FDF7F5] shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DFC4C8] bg-[#FFFFFF] px-6 py-4">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A5665]">
              {isEditing ? `Editing · ${product?.sku}` : "New Catalog Entry"}
            </span>
            <h2 className="font-serif text-2xl text-[#342327]">
              {isEditing ? product?.name : "Add Atelier Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFC4C8] text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="product-editor-form"
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6"
        >
          {error && (
            <div className="rounded-lg border border-[#9A5665] bg-[#F4E1E3] px-4 py-3 text-xs text-[#342327]">
              {error}
            </div>
          )}

          {/* Core Identity */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
              1. Piece Identity & Categorization
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Product Title *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  placeholder="Auto (e.g. JF-201)"
                  onChange={(e) => setSku(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Handwoven Ivory Muslin & Gold Zari"
                className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                >
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Collection Edit
                </label>
                <select
                  value={collectionSlug}
                  onChange={(e) => setCollectionSlug(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
                >
                  <option value="new-arrivals">New Arrivals</option>
                  <option value="signature">Signature Monograph</option>
                  <option value="festive-edit">Festive Edit</option>
                  <option value="best-sellers">Best Sellers</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#342327]">
              {[
                { label: "New Arrival", val: isNewArrival, set: setIsNewArrival },
                { label: "Best Seller", val: isBestSeller, set: setIsBestSeller },
                { label: "Signature", val: isSignature, set: setIsSignature },
                { label: "Featured", val: isFeatured, set: setIsFeatured },
              ].map((flag) => (
                <label key={flag.label} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flag.val}
                    onChange={(e) => flag.set(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#9A5665]"
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
              2. Pricing & Sale Discount
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Price (৳ BDT) *
                </label>
                <input
                  required
                  type="number"
                  value={priceBDT}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPriceBDT(v);
                    if (!isEditing) {
                      setPriceUSD(String(Math.max(1, Math.round((Number(v) || 0) / 110))));
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Compare At (৳)
                </label>
                <input
                  type="number"
                  placeholder="Optional"
                  value={compareAtPriceBDT}
                  onChange={(e) => setCompareAtPriceBDT(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Price ($ USD) *
                </label>
                <input
                  required
                  type="number"
                  value={priceUSD}
                  onChange={(e) => setPriceUSD(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#7D6368]">
                  Compare At ($)
                </label>
                <input
                  type="number"
                  placeholder="Optional"
                  value={compareAtPriceUSD}
                  onChange={(e) => setCompareAtPriceUSD(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Gallery Images */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
                3. Gallery Photography ({images.length})
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFC4C8] bg-[#F4E1E3]/70 px-3 py-1.5 text-[11px] font-medium text-[#342327]">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Uploading..." : "Upload to MongoDB"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((img, idx) => (
                <div
                  key={`${img.url}-${idx}`}
                  className="group relative overflow-hidden rounded-lg border border-[#DFC4C8] bg-[#FDF7F5]"
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between bg-[#FFFFFF] px-2 py-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) =>
                          prev.map((item, i) => ({
                            ...item,
                            isPrimary: i === idx,
                          }))
                        )
                      }
                      className={
                        idx === 0 || img.isPrimary
                          ? "font-semibold text-[#9A5665]"
                          : "text-[#7D6368] hover:text-[#342327]"
                      }
                    >
                      {idx === 0 || img.isPrimary ? "Primary" : "Set Primary"}
                    </button>
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[#7D6368] hover:text-[#9A3A3A]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Paste image path (/images/... or /api/images/...)"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="rounded-lg border border-[#342327] px-3.5 py-2 text-xs font-medium text-[#342327] hover:bg-[#342327] hover:text-[#FDF7F5]"
              >
                Add URL
              </button>
            </div>
          </div>

          {/* Size & Stock Inventory Matrix */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
                4. Size & Stock Inventory
              </h3>
              <button
                type="button"
                onClick={() => {
                  const unused = ALL_SIZE_OPTIONS.find(
                    (opt) => !sizes.some((s) => s.size === opt)
                  );
                  if (unused) {
                    setSizes((prev) => [...prev, { size: unused, stock: 5 }]);
                  }
                }}
                className="inline-flex items-center gap-1 rounded border border-[#DFC4C8] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#342327] hover:border-[#342327]"
              >
                <Plus className="h-3 w-3" />
                <span>Add Size</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {sizes.map((s, idx) => (
                <div
                  key={`${s.size}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2"
                >
                  <select
                    value={s.size}
                    onChange={(e) =>
                      setSizes((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, size: e.target.value as SizeOption } : row
                        )
                      )
                    }
                    className="bg-transparent text-xs font-medium text-[#342327] focus:outline-none"
                  >
                    {ALL_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={s.stock}
                    onChange={(e) =>
                      setSizes((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, stock: Math.max(0, Number(e.target.value) || 0) }
                            : row
                        )
                      )
                    }
                    className="w-14 rounded border border-[#DFC4C8] bg-[#FFFFFF] px-2 py-1 text-right text-xs tabular-nums"
                  />
                  {sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSizes((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#7D6368] hover:text-[#9A3A3A]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Color Swatches */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
                5. Color Swatches
              </h3>
              <button
                type="button"
                onClick={() =>
                  setColors((prev) => [...prev, { name: "Rosewood", hex: "#9A5665" }])
                }
                className="inline-flex items-center gap-1 rounded border border-[#DFC4C8] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#342327]"
              >
                <Plus className="h-3 w-3" />
                <span>Add Color</span>
              </button>
            </div>
            <div className="space-y-2">
              {colors.map((c, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.hex}
                    onChange={(e) =>
                      setColors((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, hex: e.target.value } : row
                        )
                      )
                    }
                    className="h-8 w-10 cursor-pointer rounded border border-[#DFC4C8] bg-[#FFFFFF]"
                  />
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) =>
                      setColors((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, name: e.target.value } : row
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-1.5 text-xs"
                  />
                  {colors.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setColors((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1 text-[#7D6368] hover:text-[#9A3A3A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Descriptions & Craft */}
          <div className="rounded-xl border border-[#DFC4C8] bg-[#FFFFFF] p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#342327]">
              6. Editorial Copy & Craft Notes
            </h3>
            <textarea
              rows={3}
              placeholder="Product silhouette description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Artisan craft provenance story..."
              value={craftStory}
              onChange={(e) => setCraftStory(e.target.value)}
              className="w-full rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Fabric & Care"
                value={fabricCare}
                onChange={(e) => setFabricCare(e.target.value)}
                className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Tags (comma-separated)"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="rounded-lg border border-[#DFC4C8] bg-[#FDF7F5] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </form>

        {/* Pinned Non-Overlapping Footer */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#DFC4C8] bg-[#FFFFFF] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#DFC4C8] px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#342327] hover:border-[#342327]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-editor-form"
            disabled={saving}
            className="rounded-lg bg-[#342327] px-7 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FDF7F5] hover:bg-[#9A5665] disabled:opacity-50"
          >
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Publish Piece"}
          </button>
        </div>
      </div>
    </div>
  );
}
