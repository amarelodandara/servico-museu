import { copy } from "@/lib/copy";
import { SidenoteProvider } from "@/components/sidenote";
import { Contributors } from "@/components/contributors";
import { InstitutionCta } from "@/components/institution-cta";
import Content from "@/content/index.mdx";
import { buttonClass } from "@/components/ui/button";
import { ScrollLink } from "@/components/scroll-link";
import { DigestUnfold } from "@/components/digest-unfold";
import { HeroShader } from "@/components/hero-shader";
import { CollaborateNudge } from "@/components/collaborate-nudge";
import { ResearchJsonLd } from "@/components/research-jsonld";
import { MAIN_ID, OPEN_GRAPH_SITE } from "@/lib/site";
import { FIGURE_PARAM, figureFromParam } from "@/content/figures";
import type { Metadata } from "next";

/**
 * The digest's own card, unless the link was a shared figure.
 *
 * "Compartilhar dado" passes on this page — the research is the thing worth
 * sending — with `?figura=` naming the drawing the reader was looking at.
 * The page it opens is the same page either way; only the preview changes,
 * so what lands in someone's chat is the figure they were sent and what
 * they arrive at is the argument it belongs to.
 *
 * An unknown or missing parameter falls through to the file-convention
 * image at `(site)/opengraph-image.tsx`, which is why the no-figure branch
 * returns an empty object rather than an `openGraph` naming a default: an
 * `openGraph` here at all would replace the parent's, and the convention
 * fills in the image only where nothing else has claimed it.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const figure = figureFromParam((await searchParams)[FIGURE_PARAM]);
  if (!figure) return {};

  /* The drawing's own alt text, which is already written and is the best
     one line there is about what the figure says. It is the only thing on
     the card that names the figure — title and description stay the site's
     — so without it a preview that is entirely a picture describes itself
     to a screen reader as the digest in general. */
  const describe = copy(figure.namespace);
  const images = [
    {
      url: `/og/${figure.slug}`,
      width: 1200,
      height: 630,
      alt: describe(figure.namespace === "Audience" ? "alt" : "vennAlt"),
    },
  ];

  return {
    /*
     * Spread back in because metadata merges shallowly: setting `openGraph`
     * at all replaces the root layout's, so without these the locale and
     * the site name would go missing from exactly the links most likely to
     * be shared. Title and description are left out on purpose — they are
     * filled in from the root, because this is the whole site being passed
     * on and not a page about one figure.
     */
    openGraph: { ...OPEN_GRAPH_SITE, url: "/", images },

    /* Named rather than left to fall back on `og:image`: X reads
       `twitter:image` first, and a card with a figure in it earns the
       large format. */
    twitter: { card: "summary_large_image", images },
  };
}

const DIGEST_WORD_COUNT = 500;
const ACADEMIC_WORD_COUNT = 7000;

export default function DigestPage() {
  const t = copy("Digest");
  return (
    <div className="text-[var(--foreground)]">
      <ResearchJsonLd />

      {/* Fixed to the viewport, so it sits outside the reading column
          entirely rather than in the section it used to hang off. */}
      <CollaborateNudge />

      {/* `main` spans the full width and each section opts into the reading
          column itself, so the carousel can simply be 100% wide instead of
          fighting its way out of a centered container. */}
      <main id={MAIN_ID} className="flex flex-1 flex-col gap-6 pt-8 pb-16">
        {/* The hero takes the first screen to itself and centres in what's
            left of it — 6rem covers the nav above plus `main`'s own top
            padding. `svh` rather than `vh` so the mobile browser chrome
            doesn't push the centre off the bottom of the screen. */}
        <header className="relative mx-auto flex min-h-[calc(100svh-6rem)] w-full max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center sm:w-10/12 sm:gap-10">
          <h1 className="font-newsreader font-medium tracking-tight text-2xl text-balance italic sm:text-3xl md:text-4xl">
            {t("title")}{" "}
            <span className="lowercase text-gray-500">
              {t("titleSubtitle")}
            </span>
          </h1>

          <Contributors
            showInstitution={false}
            className="flex flex-wrap justify-center gap-4 sm:gap-6"
          />

          {/* Each button states the length of what it opens, so the choice
              between the two is made before the click rather than after it.
              Both numbers are stated, not measured: the academic PDF is
              already submitted and cannot move, and the digest's is a round
              number on purpose — a count that tracks the prose to the word
              invites a reader to check it, and being out by ninety is worse
              than being approximate deliberately. */}
          <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-4">
            <div className="flex flex-col items-center gap-1.5">
              <ScrollLink
                targetId="digest-content"
                className={buttonClass({
                  variant: "primary",
                  className: "w-fit",
                })}
              >
                {t("readDigest")}
              </ScrollLink>
              {/* Accent on the digest's count and neutral on the PDF's:
                  the two sit side by side, and the colour is what says
                  which of them the page would rather you read. */}
              <span className="font-lato text-xs text-[var(--accent)]">
                {DIGEST_WORD_COUNT.toLocaleString("pt-BR")}{" "}
                {t("wordCountShort")}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <a
                href="/academic.pdf"
                download
                className={buttonClass({
                  variant: "secondary",
                  className: "w-fit",
                })}
              >
                {t("downloadPdf")}
              </a>
              <span className="font-lato text-xs text-neutral-500 dark:text-neutral-400">
                {ACADEMIC_WORD_COUNT.toLocaleString("pt-BR")}{" "}
                {t("wordCountShort")}
              </span>
            </div>
          </div>
        </header>

        {/* Narrower than the header on purpose, and centered rather than
            flush left: a 20-col track with the reading column at cols 4-11
            (col-start-4, col-span-8, 40% of the container) leaves 3 blank
            cols (15%) on each side, and the sidenote — see `.aside-float`
            in globals.css — occupies cols 12-17 (6 cols, 30%), three
            quarters of the reading column's width. */}

        <div className="mx-auto mt-24 flex w-full flex-col gap-6 px-6 sm:mt-48 sm:w-10/12">
          <SidenoteProvider>
            <div className="grid grid-cols-1 lg:grid-cols-[repeat(20,minmax(0,1fr))]">
              {/* The digest takes focus when "Ler resumo" lands the scroll
                  here, so the outline it suppresses has to be replaced
                  rather than simply dropped — otherwise a keyboard reader
                  following that link is moved somewhere the page never
                  shows them. Written as the `outline` shorthand rather
                  than Tailwind's `outline-*` scale on purpose: those
                  resolve their style through `--tw-outline-style`, which
                  `outline-none` pins to `none` for every state including
                  this one. `offset-4` so the rule sits off the text rather
                  than through it. */}
              <DigestUnfold
                id="digest-content"
                className={
                  "col-span-1 scroll-mt-24 space-y-6 [outline:none] lg:col-span-8 lg:col-start-4 " +
                  "focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:4px]"
                }
              >
                <div className="col-span-1 space-y-6 lg:col-span-8 text-center">
                  <p className="font-newsreader font-medium tracking-tight text-xl text-balance text-gray-700 sm:text-2xl md:text-3xl">
                    <span className="text-black">{t("title")}:</span>{" "}
                    {/* Same trick as the hero h1: the subtitle is stored
                        capitalised so it can stand alone, and lowercased
                        here where it runs on from the title. */}
                    <span className="lowercase">{t("titleSubtitle")}</span>
                  </p>

                  <p className="font-inter text-sm tracking-tight">
                    {t("byline")}
                  </p>

                  <HeroShader />
                </div>
                <Content />
              </DigestUnfold>
            </div>
          </SidenoteProvider>
        </div>

        <InstitutionCta />
      </main>
    </div>
  );
}
