import { getStorefrontData } from "@/lib/data";
import { HeroCampaign } from "@/components/home/HeroCampaign";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { NewSeasonGrid } from "@/components/home/NewSeasonGrid";
import { SignatureCollection } from "@/components/home/SignatureCollection";
import { BestSellersCarousel } from "@/components/home/BestSellersCarousel";
import { FashionCampaign } from "@/components/home/FashionCampaign";
import { ShopTheLook } from "@/components/home/ShopTheLook";
import { BrandStory } from "@/components/home/BrandStory";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { InstagramGallery } from "@/components/home/InstagramGallery";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    heroSlides,
    sliderSettings,
    categories,
    newSeason,
    bestSellers,
    allProducts,
    lookbooks,
    reviews,
    instagramPosts,
  } = await getStorefrontData();

  return (
    <>
      <HeroCampaign slides={heroSlides} settings={sliderSettings} />
      <CategoryShowcase categories={categories} />
      <NewSeasonGrid products={newSeason} />
      <SignatureCollection />
      <BestSellersCarousel products={bestSellers} />
      <FashionCampaign />
      <ShopTheLook lookbooks={lookbooks} products={allProducts} />
      <BrandStory />
      <CustomerReviews reviews={reviews} />
      <InstagramGallery posts={instagramPosts} />
      <NewsletterSection />
    </>
  );
}
