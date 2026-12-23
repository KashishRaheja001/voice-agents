import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/agents", "/demo", "/services", "/solutions", "/real-estate", "/platform", "/how-we-work", "/about", "/pricing", "/faq", "/contact", "/privacy", "/terms"];
  return pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
