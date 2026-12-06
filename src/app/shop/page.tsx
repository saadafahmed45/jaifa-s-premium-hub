import { Suspense } from "react";
import { getCategories, getProducts } from "@/lib/data";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop All Pieces",
  description:
    "Explore JAIFA's complete collection of Jamdani three-piece suites, Kashmiri kurtis, raw silk co-ords, and velvet phirans.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-[#7D6368]">Loading atelier catalog...</div>}>
      <ShopCatalogClient products={products} categories={categories} />
    </Suspense>
  );
}
