import { Suspense } from "react";
import { getCategories, getProducts } from "@/lib/data";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

const COLLECTION_META: Record<
  string,
  { title: string; eyebrow: string; description: string }
> = {
  "new-arrivals": {
    title: "Autumn — Winter Arrivals",
    eyebrow: "Seasonal Release '26",
    description:
      "Fresh off the Dhaka pit looms: featherweight Jamdani muslins, sculpted raw silk co-ord sets, and Aari-worked winter silhouettes.",
  },
  signature: {
    title: "Signature Monograph",
    eyebrow: "Heirloom Craftsmanship",
    description:
      "Numbered couture ensembles featuring hand-beaded zardozi, antique Tilla borders, and pure mulberry silk linings.",
  },
  "festive-edit": {
    title: "Festive Evening Edit",
    eyebrow: "Evening & Reception Wear",
    description:
      "Luminous champagne chanderi and deep espresso silks calibrated for candlelit winter ceremonies and receptions.",
  },
  "best-sellers": {
    title: "House Best Sellers",
    eyebrow: "Client Favorites",
    description:
      "Our most celebrated silhouettes worn from Dhaka to London and New York.",
  },
  sale: {
    title: "Private Archive Privilege",
    eyebrow: "Selected Editions",
    description:
      "Limited seasonal pricing across selected handcrafted kurtis, phirans, and organza wraps.",
  },
};

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  const meta = COLLECTION_META[slug] || {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
    eyebrow: "Curated Collection",
    description: "Handcrafted silhouettes tailored in the JAIFA Dhaka Atelier.",
  };

  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-[#7D6368]">Loading collection...</div>}>
      <ShopCatalogClient
        products={products}
        categories={categories}
        title={meta.title}
        eyebrow={meta.eyebrow}
        description={meta.description}
        initialCollection={slug}
      />
    </Suspense>
  );
}
