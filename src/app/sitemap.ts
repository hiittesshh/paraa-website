import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

const PATHS = ["/", "/about", "/privacy", "/terms", "/risk-disclosure"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((p) => ({ url: p === "/" ? SITE_URL : `${SITE_URL}${p}` }));
}
