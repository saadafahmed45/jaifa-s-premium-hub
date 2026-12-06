import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "The Dhaka Atelier",
  description:
    "Inside JAIFA's artisan workshops uniting Dhaka Jamdani weavers and Kashmiri Aari embroidery specialists.",
};

export default function AtelierPage() {
  return (
    <div className="bg-[#FDF7F5]">
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
              Heritage & Craftsmanship
            </span>
            <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-normal leading-[1.06] text-[#342327]">
              Born in Dhaka.<br />
              <span className="italic">Finished by Hand.</span>
            </h1>
            <p className="mt-6 text-sm sm:text-base leading-[1.8] text-[#342327]/80">
              Every JAIFA piece carries the cadence of the Shitalakshya riverbanks where
              our master Jamdani weavers still work wooden pit looms by hand—and our
              Gulshan-2 studio where pattern cutters sculpt crisp international lines
              without losing South Asian textile soul.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#DFC4C8] pt-6">
              <div>
                <h3 className="font-serif text-2xl text-[#342327]">18–42 Hours</h3>
                <p className="mt-1 text-xs text-[#7D6368]">
                  Hand embroidery & pit-loom dedication per piece
                </p>
              </div>
              <div>
                <h3 className="font-serif text-2xl text-[#342327]">Small Batch</h3>
                <p className="mt-1 text-xs text-[#7D6368]">
                  Zero mass overproduction; made to endure decades
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="mt-8 inline-block bg-[#342327] px-8 py-4 text-xs uppercase tracking-[0.22em] text-[#FDF7F5] hover:bg-[#9A5665]"
            >
              Explore the Archive
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden border border-[#DFC4C8] bg-[#F4E1E3]">
              <Image
                src="/images/brand-craft.jpg"
                alt="JAIFA master artisan embroidering gold zari"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
