import { FIGURE_SLUGS, findFigure } from "@/content/figures";
import { figureOgImage } from "@/lib/og-figure";

/**
 * A stable address for each figure's preview image.
 *
 * The file conventions cannot serve this one. `opengraph-image.tsx` builds
 * the card for the route it sits in, and the route that needs these is `/`
 * — which has to choose between three pictures at request time, from a
 * search parameter the convention never sees. Metadata can name any URL it
 * likes, but only if the URL is knowable: the convention's own path carries
 * a build hash, so nothing else can write it down. This one is just a path.
 *
 * Prerendered for both figures at build time, so a scraper's first fetch is
 * a file rather than a render.
 */
export const dynamic = "force-static";

export function generateStaticParams() {
  return FIGURE_SLUGS.map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const found = findFigure((await params).slug);

  /* A plain 404 rather than `notFound()`: what a scraper does with a
     missing image is drop it and fall back to the page's other tags, and
     that wants a status, not the site's 404 page rendered as a body. */
  if (!found) return new Response("Not found", { status: 404 });

  return figureOgImage(found.slug);
}
