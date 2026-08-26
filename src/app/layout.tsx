import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Neuton, Lato, Inter, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Agentation } from "agentation";
import { ThemeToggle } from "@/components/theme-toggle";
import { FrameMark } from "@/components/frame-mark";
import { ColorPanel } from "@/components/color-panel";
import { copy } from "@/lib/copy";
import { AUTHORS, MAIN_ID, OPEN_GRAPH_SITE, SITE_URL } from "@/lib/site";
import "./globals.css";

const neuton = Neuton({
  variable: "--font-neuton",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** Display titles only — running text stays on Neuton. */
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  /*
   * OG and Twitter image URLs resolve against this base, and a crawler or a
   * WhatsApp preview can't fetch anything from localhost — so this is set in
   * Vercel (Production and Preview) rather than left to the fallback. The
   * localhost fallback exists for `next dev` alone, and lives in
   * `lib/site.ts` — `sitemap.ts` and `robots.ts` read it from there too.
   */
  metadataBase: new URL(SITE_URL),
  /*
   * A template, so a child segment's own title says which site it belongs
   * to. The 404's title used to read "esta página não existe" and nothing
   * else, which named no site at all to a reader with several tabs open.
   */
  title: {
    default: "A serviço do museu",
    template: "%s — A serviço do museu",
  },
  description: "Diretrizes de experiência para a instituição museo-educativa.",

  /*
   * One address for the digest, so the tracking parameters a share picks up
   * on the way out — LinkedIn appends its own — don't read as a separate
   * page each. Every route sets this to `/`: see the figure routes, which
   * are share targets rather than destinations of their own.
   */
  alternates: { canonical: "/" },

  authors: AUTHORS,

  /*
   * Title and description are filled in from the two above when a segment
   * leaves them out, but the three site-level fields are not — without
   * them a card has no attribution line and a crawler has to guess at the
   * language.
   */
  openGraph: { ...OPEN_GRAPH_SITE, url: "/" },

  /*
   * Declared rather than left to the `icon.png` file convention, because
   * these are generated from one master by `tools/render-mark.py` and the
   * manifest needs to point at the same files — the convention serves from
   * a hashed path that nothing else can name.
   *
   * The tab icon keeps its transparency so the frame reads on whatever
   * chrome it lands in. The touch icon cannot: iOS composites it onto black
   * and squares off the corners itself, so it carries the light ground.
   */
  icons: {
    icon: [{ url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [
      { url: "/icons/apple-icon-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

/*
 * The manifest pins one colour for both themes, so a browser tinting its
 * own chrome from it tinted light even for a reader on the dark page. These
 * two are the same values the stylesheet resolves `--background-end` to,
 * and browsers prefer them over the manifest's.
 */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfdfe" },
    { media: "(prefers-color-scheme: dark)", color: "#171d25" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = copy("Chrome");

  return (
    <html
      lang="pt-BR"
      /* Light is what the server has to guess at — it can't read
         localStorage or the OS preference. The script below corrects it
         before first paint, which is a change React would otherwise flag as
         a hydration mismatch on this element; `suppressHydrationWarning`
         covers `html`'s own attributes only, not its children. */
      data-theme="light"
      suppressHydrationWarning
      className={`${neuton.variable} ${lato.variable} ${inter.variable} ${newsreader.variable} h-full antialiased`}
    >
      {/*
       * Resolves the theme before first paint, so a dark-mode reader never
       * gets a white flash. Stays a raw inline script on purpose: anything
       * deferred (including next/script) runs after the first paint, which
       * is exactly the flash we're avoiding — and it needs an explicit
       * `head`, since React can't order a synchronous script rendered
       * loose in the document.
       */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("theme");document.documentElement.dataset.theme=(s==="light"||s==="dark")?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/*
          First thing in the document and invisible until it is focused,
          which is the whole design: a keyboard reader lands on it before
          the mark and the lamp, and everyone else never knows it is there.
          Every route puts `MAIN_ID` on its own `main` — see `lib/site.ts`.

          `focus` rather than `focus-visible`: this is only ever reached by
          keyboard, so there is no pointer focus to hide from, and Safari
          has historically not matched `:focus-visible` on a link tabbed to
          — which would leave the control permanently invisible.
        */}
        <a
          href={`#${MAIN_ID}`}
          className={
            "font-lato sr-only " +
            "focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] " +
            "focus:rounded-lg focus:bg-[var(--raise-plate)] focus:px-4 focus:py-2 focus:text-sm " +
            "focus:text-[var(--foreground)] focus:shadow-[var(--shadow-higher)] " +
            "focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent)]"
          }
        >
          {t("skipToContent")}
        </a>

        {/* Carries the page wash — it has to span the whole document, so
              it takes over the body's flex column rather than sitting
              inside it. */}
        <div
          className={
            "flex min-h-full flex-1 flex-col bg-[var(--background-end)] bg-no-repeat " +
            "bg-[linear-gradient(to_bottom,var(--background-start)_0,var(--background-end)_100vh)]"
          }
        >
          {/* The mark and the lamp, one at each end. The bar held only the
              lamp before, flush right; the mark is what gives the other
              corner something to be.

              The mark is a link home, which is also what makes this a `nav`
              rather than a bar that merely claims to be one: it held a
              decorative image and a theme toggle, and neither of those
              navigates anywhere. From a figure page or the 404 it is the
              way back that a reader will try first. */}
          <nav
            aria-label={t("home")}
            className="flex items-center justify-between px-6 py-4"
          >
            <Link
              href="/"
              className="rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <FrameMark className="h-7 w-7" />
            </Link>
            <ThemeToggle />
          </nav>

          {children}
        </div>
        <Analytics />
        {process.env.NODE_ENV === "development" && (
          <>
            <Agentation endpoint="http://localhost:4747" />
            <ColorPanel />
          </>
        )}
      </body>
    </html>
  );
}
