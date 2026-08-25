/**
 * The digest's two shareable figures.
 *
 * They each get a route of their own because a link preview cannot be
 * built from a fragment: a crawler asked for `/#audiencia` fetches `/` and
 * reads the digest's own card, so "compartilhar dado" passed on the page
 * rather than the number the reader was looking at. A real path is the
 * only thing an `opengraph-image` can hang off.
 *
 * The pages are thin — the figure, its caption, and the way back into the
 * digest at the point it was authored. Somebody arriving from a shared link
 * should land on the thing they were sent and be one press from its
 * argument.
 */
export type FigureSlug = "audiencia" | "panorama";

type Figure = {
  slug: FigureSlug;
  path: string;
  /** Where the digest itself makes this point. */
  anchor: string;
  /** `Audience` / `Panorama` in `content/copy.json`. */
  namespace: "Audience" | "Panorama";
};

/** Listed rather than derived from `FIGURES`, so nothing has to be cast. */
export const FIGURE_SLUGS: FigureSlug[] = ["audiencia", "panorama"];

export const FIGURES = {
  audiencia: {
    slug: "audiencia",
    path: "/figuras/audiencia",
    anchor: "/#digest-content",
    namespace: "Audience",
  },
  panorama: {
    slug: "panorama",
    path: "/figuras/panorama",
    anchor: "/#digest-content",
    namespace: "Panorama",
  },
} as const satisfies Record<FigureSlug, Figure>;

/**
 * A map rather than an object index, because a route's `slug` is whatever
 * was in the URL and the lookup has to be allowed to miss. Letting it miss
 * is what keeps a cast out of the route — a cast there would only have been
 * asserting something the URL cannot promise.
 */
const BY_SLUG = new Map<string, Figure>(
  FIGURE_SLUGS.map((slug) => [slug, FIGURES[slug]]),
);

/** Undefined for anything that is not one of the two, which is what the
 *  route uses to decide between rendering and a 404. */
export function findFigure(slug: string): Figure | undefined {
  return BY_SLUG.get(slug);
}
