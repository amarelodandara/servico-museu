import type { MetadataRoute } from "next";
import { FIGURE_SLUGS } from "@/content/figures";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * The digest, and the two figure pages that exist so a shared figure has
 * something of its own to be. They are listed at a lower priority than the
 * digest on purpose: each is a single drawing and a way back, worth finding
 * but not worth finding *first*.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: `${SITE_URL}/`, lastModified, priority: 1 },
    ...FIGURE_SLUGS.map((slug) => ({
      url: `${SITE_URL}/figuras/${slug}`,
      lastModified,
      priority: 0.5,
    })),
  ];
}
