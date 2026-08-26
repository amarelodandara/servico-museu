import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy } from "@/lib/copy";
import { FIGURE_SLUGS, findFigure } from "@/content/figures";
import { AudienceVerdict } from "@/components/audience-verdict";
import { PanoramaVenn } from "@/components/panorama-venn";
import { buttonClass } from "@/components/ui/button";
import { MAIN_ID, OPEN_GRAPH_SITE } from "@/lib/site";

export function generateStaticParams() {
  return FIGURE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const found = findFigure((await params).slug);
  if (!found) return {};

  /* The card's own alt text is the best one-line description of what the
     figure says, and it is already written. */
  const t = copy(found.namespace);
  const title = t("figureLabel");
  const description = t(found.namespace === "Audience" ? "alt" : "vennAlt");

  return {
    title,
    description,

    /*
     * The digest, not this page. These two routes are share targets — a
     * figure needs a path of its own before a preview can be built for it
     * — but the thing worth finding is the research, and a search that
     * lands on one drawing has landed short. Pointing both at `/` gathers
     * whatever they earn onto the page that can use it.
     */
    alternates: { canonical: "/" },

    /*
     * Spread back in because metadata merges shallowly: a segment that
     * sets `openGraph` at all replaces the root's, so without this the
     * locale and the site name would go missing from exactly the two pages
     * most likely to be shared.
     *
     * Title and description are left out so they are filled in from the
     * two above — which is also what runs them through the title template,
     * putting the site's name on the end of the card. `url` is left out
     * for a different reason: a scraper that reads it would offer the
     * digest in place of the figure somebody chose to send.
     */
    openGraph: { ...OPEN_GRAPH_SITE },
  };
}

/**
 * A figure on its own page, so that passing one on passes on the figure.
 *
 * Deliberately thin: the drawing with its usual actions, and the way back
 * into the digest. Someone arriving here came from a link somebody sent
 * them, and the useful next thing is the argument the figure belongs to —
 * not a second copy of the landing page.
 */
export default async function FigurePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const found = findFigure((await params).slug);
  if (!found) notFound();

  const t = copy("Figure");
  const figure = copy(found.namespace);

  return (
    <main
      id={MAIN_ID}
      className="mx-auto flex w-11/12 max-w-2xl flex-1 flex-col justify-center gap-8 px-6 py-24 text-[var(--foreground)] lg:w-10/12"
    >
      {/* An `h1` rather than the `p` this was: the eyebrow is the only
          words on the page that name what it holds, so a page whose whole
          content is a drawing had no heading at all. It is set in small
          caps because that is what the design asks of it, which changes
          nothing about it being the title. */}
      <h1 className="font-lato text-sm tracking-wide text-neutral-500 uppercase">
        {figure("figureLabel")}
      </h1>

      {found.slug === "audiencia" ? <AudienceVerdict /> : <PanoramaVenn />}

      <Link
        href={found.anchor}
        className={buttonClass({ variant: "secondary", className: "w-fit" })}
      >
        {t("backToDigest")}
      </Link>
    </main>
  );
}
