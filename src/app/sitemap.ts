import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The digest, and nothing else.
 *
 * The two figure routes were listed here until they were given a canonical
 * of `/` — they exist so that passing a figure on passes on the figure,
 * not so that a search lands on one drawing with the argument it belongs to
 * a press away. Listing a page while its own head names a different address
 * as the real one asks a crawler to settle a contradiction; saying it once
 * is better. Sharing is untouched by this: a card is built from the tags on
 * the page a scraper fetched, and neither the sitemap nor the canonical
 * has any part in it.
 *
 * `academic.pdf` is deliberately absent for the same reason — a PDF that
 * ranks is a PDF that takes the reader past the site.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/`, lastModified: new Date(), priority: 1 }];
}
