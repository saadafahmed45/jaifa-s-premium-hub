import { notFound } from "next/navigation";
import { getProductBySlug, getProducts, getReviews } from "@/lib/data";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Piece Not Found" };
  }
  return {
    title: product.name,
    description: product.subtitle,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, reviews] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getReviews(slug),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((p) => p.slug !== product.slug)
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category)
    )
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={related}
      initialReviews={reviews}
    />
  );
}
