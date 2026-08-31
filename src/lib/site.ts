import { copy } from "@/lib/copy";

/**
 * The site's own address, and the metadata that has to say the same thing
 * on every page.
 *
 * It was written out three times — `layout.tsx`, `sitemap.ts` and
 * `robots.ts` each read the variable and each carried its own fallback. One
 * copy, so a change cannot reach two of the three and leave the third
 * pointing somewhere else.
 *
 * The fallback is production, not localhost. Every absolute URL the site
 * emits is for somebody else to fetch — a crawler resolving `og:image`, a
 * reader opening a link out of a chat — and none of them can reach a
 * machine running `next dev`. A link copied off a dev server naming
 * `localhost:3000` is not a link that is merely untested; it is a link that
 * cannot work for whoever it was sent to, which is a worse failure than the
 * one the localhost fallback was avoiding.
 *
 * `NEXT_PUBLIC_SITE_URL` still overrides it, for a preview deployment that
 * wants to be previewed as itself.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://servico-museu.vercel.app";

/** The name the site calls itself, from the same string the hero prints. */
export const SITE_NAME = copy("Digest")("title");

/**
 * The Open Graph fields that describe the *site* rather than a page:
 * whose it is, what language it is in, what to call it in a card's
 * attribution line.
 *
 * They are exported rather than declared once in the root layout because
 * metadata merges shallowly — a segment that sets `openGraph` at all
 * replaces the parent's whole object, so a page adding its own title would
 * silently drop the locale and the site name unless it spreads these back
 * in.
 */
export const OPEN_GRAPH_SITE = {
  type: "website",
  locale: "pt_BR",
  siteName: SITE_NAME,
} as const;

/**
 * Who wrote it, in the order the page introduces them. The advisor is
 * named in the structured data as a contributor rather than here: a
 * `<meta name="author">` naming her would say she wrote it.
 */
export const AUTHORS = [{ name: "Letícia França" }, { name: "Nicoly Dandara" }];

/** The advisor, and the institution the research was done at. */
export const ADVISOR = "Simone Souza";
export const INSTITUTION = "Universidade do Estado de Minas Gerais";

/** The day the work was defended, ISO 8601 for the structured data. */
export const DEFENDED_ON = "2026-07-02";

/**
 * What the skip link in the root layout points at, and therefore the `id`
 * every route's `main` has to carry.
 *
 * A constant rather than a literal repeated four times: the link lives in
 * the layout and the targets live in the routes, so nothing but agreement
 * on this string keeps the first control on the page from pointing at
 * nothing.
 */
export const MAIN_ID = "conteudo";
