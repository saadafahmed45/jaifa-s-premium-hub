import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { StoreChrome } from "@/components/layout/StoreChrome";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JAIFA — Luxury Artisanal Fashion & Dhaka Atelier",
    template: "%s · JAIFA Atelier",
  },
  description:
    "Discover JAIFA's luxury Jamdani three-piece ensembles, Kashmiri Aari kurtis, raw silk co-ord sets, and handloom velvet phirans crafted in Dhaka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FDF7F5] text-[#342327] font-sans">
        <AuthSessionProvider>
          <MotionConfig reducedMotion="user">
            <StoreProvider>
              <StoreChrome>{children}</StoreChrome>
            </StoreProvider>
          </MotionConfig>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
