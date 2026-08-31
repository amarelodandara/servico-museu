import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The digest, and nothing else — which is now the whole site.
 *
 * The two figures had routes of their own for a while and were listed here
 * until they were given a canonical of `/`; they are gone entirely now, and
 * a shared figure is this same address with a `?figura=` marker asking for
 * a different preview. Nothing to list but `/`, and nothing that would want
 * listing: a parameter that changes only a card is not a page.
 *
 * `academic.pdf` is deliberately absent — a PDF that ranks is a PDF that
 * takes the reader past the site.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/`, lastModified: new Date(), priority: 1 }];
}
