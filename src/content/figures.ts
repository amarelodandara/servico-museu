/**
 * The digest's two shareable figures.
 *
 * They had a route each for a while, on the reasoning that a link preview
 * cannot be built from a fragment — a crawler asked for `/#audiencia`
 * fetches `/` and reads the digest's own card. True, but it bought the
 * preview at the price of the link: what went out was a page holding one
 * drawing, when the thing worth passing on is the research.
 *
 * So the share is `/` again, with `?figura=` on it. A search parameter is
 * enough to tell two crawls apart — the address is what a scraper fetches
 * and what it builds the card from — and it costs no second page. The site
 * is one route to one piece of content, which is what it always described
 * itself as.
 */
export type FigureSlug = "audiencia" | "panorama";

type Figure = {
  slug: FigureSlug;
  /** Where in the digest this figure makes its point. */
  anchor: string;
  /** `Audience` / `Panorama` in `content/copy.json`. */
  namespace: "Audience" | "Panorama";
};

/** Listed rather than derived from `FIGURES`, so nothing has to be cast. */
export const FIGURE_SLUGS: FigureSlug[] = ["audiencia", "panorama"];

export const FIGURES = {
  audiencia: {
    slug: "audiencia",
    anchor: "#digest-content",
    namespace: "Audience",
  },
  panorama: {
    slug: "panorama",
    anchor: "#digest-content",
    namespace: "Panorama",
  },
} as const satisfies Record<FigureSlug, Figure>;

/**
 * The search parameter a shared figure travels on.
 *
 * A preview card is built from the tags on whatever address the scraper
 * fetched, and one address can only carry one picture. So the address says
 * which figure the reader was looking at, and `(site)/page.tsx` answers
 * with that figure's image while serving the same page it always did. The
 * canonical stays `/`, so nothing here reads as a second copy of the
 * digest.
 */
export const FIGURE_PARAM = "figura";

/**
 * What "compartilhar dado" hands over: the digest, marked with the figure,
 * and pointed at the passage the figure belongs to. The hash costs the
 * preview nothing — a fragment is never sent to the server — and spares
 * whoever follows the link a scroll past a hero they were not sent.
 */
export function sharePath(slug: FigureSlug): string {
  return `/?${FIGURE_PARAM}=${slug}${FIGURES[slug].anchor}`;
}

/**
 * The figure a request is asking for, from the raw search parameter.
 *
 * Allowed to miss twice over: the parameter may be absent, may be repeated
 * (which arrives as an array), and may name nothing. Every miss is the same
 * answer — the digest's own card — because a hand-edited URL should get the
 * page, not an error.
 */
export function figureFromParam(
  value: string | string[] | undefined,
): Figure | undefined {
  return typeof value === "string" ? findFigure(value) : undefined;
}

/**
 * A map rather than an object index, because the slug being looked up came
 * out of a URL and the lookup has to be allowed to miss. Letting it miss is
 * what keeps a cast out of the callers — a cast there would only have been
 * asserting something the URL cannot promise.
 */
const BY_SLUG = new Map<string, Figure>(
  FIGURE_SLUGS.map((slug) => [slug, FIGURES[slug]]),
);

/** Undefined for anything that is not one of the two, which is what the
 *  image route uses to decide between rendering and a 404. */
export function findFigure(slug: string): Figure | undefined {
  return BY_SLUG.get(slug);
}
