import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BRAND } from "@/lib/brand";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} | Voice AI agents for your business`, template: `%s | ${BRAND.name}` },
  description: BRAND.tagline,
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", siteName: BRAND.name, title: `${BRAND.name} | Voice AI agents for your business`, description: BRAND.tagline, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: `${BRAND.name} | Voice AI agents for your business`, description: BRAND.tagline },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-neutral text-on-surface">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
