import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy } from "@/lib/copy";
import { FIGURE_SLUGS, findFigure } from "@/content/figures";
import { AudienceVerdict } from "@/components/audience-verdict";
import { PanoramaVenn } from "@/components/panorama-venn";
import { buttonClass } from "@/components/ui/button";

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
  return {
    title: copy("Figure")("title"),
    description: t(found.namespace === "Audience" ? "alt" : "vennAlt"),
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

  return (
    <main className="mx-auto flex w-11/12 max-w-2xl flex-1 flex-col justify-center gap-8 px-6 py-24 text-[var(--foreground)] lg:w-10/12">
      <p className="font-lato text-sm tracking-wide text-neutral-500 uppercase">
        {t("eyebrow")}
      </p>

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
