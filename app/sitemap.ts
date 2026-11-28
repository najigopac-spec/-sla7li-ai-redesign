import type { MetadataRoute } from "next";
import { PUBLIC_ROUTES, siteUrl } from "@/lib/site-meta";

export const dynamic = "force-static";

// Public routes come from PUBLIC_ROUTES in lib/site-meta.ts, all on the same site origin.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  return PUBLIC_ROUTES.map((route) => ({ url: route === "/" ? origin.href : new URL(route, origin).href }));
}
