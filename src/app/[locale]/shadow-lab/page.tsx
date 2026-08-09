import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";

/*
 * Scratch page for seeing the shadow tokens instead of reading them.
 * Not linked from anywhere, not in the sitemap, 404s outside development —
 * same deal as design-lab. Every swatch below reads the real custom
 * properties from globals.css, so toggling the theme in the nav shows the
 * dark-mode swap live instead of a described one.
 */

const RECIPES: {
  name: string;
  tokens: string;
  value: string;
  desc: string;
  shadowVar: string;
}[] = [
  {
    name: "Below",
    tokens: "--shadow-below = hairline + inset-frame",
    value: "inset ring + inset soft top blur, plus a 1px outer hairline",
    desc: "Recessed, below the page surface — footer credit block and contributor portraits both use it.",
    shadowVar: "var(--shadow-below)",
  },
  {
    name: "High",
    tokens: "--shadow-high / --shadow-high-hover",
    value: "hairline ring + tight negative-spread lift; -hover swaps in on hover/focus",
    desc: "On-page control that lifts slightly on interaction. Every button (primary and plate alike), the institution match-card.",
    shadowVar: "var(--shadow-high)",
  },
  {
    name: "Higher",
    tokens: "--shadow-higher",
    value: "0 8px 28px black/14% + 0 1px 3px black/10%",
    desc: "Big soft ambient drop. For anything genuinely detached from the page: book covers, dialogs, popovers, dropdowns.",
    shadowVar: "var(--shadow-higher)",
  },
];

export default function ShadowLabPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-16 px-6 py-16 text-[var(--foreground)]">
      <header className="flex flex-col gap-2">
        <h1 className="font-lato text-2xl">Shadow lab</h1>
        <p className="max-w-prose text-sm text-neutral-600 dark:text-neutral-400">
          Every shadow token in globals.css, rendered instead of described.
          Toggle the theme in the nav — each swatch reads the live custom
          property, so the dark-mode swap happens for real. Dev-only, 404s in
          production.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-lato text-xs tracking-wide text-neutral-500 uppercase">
          Three positions relative to the page surface
        </h2>
        <p className="max-w-prose text-sm text-neutral-600 dark:text-neutral-400">
          Named for where the element sits, not for what draws it:{" "}
          <code className="font-lato">below</code> the surface,{" "}
          <code className="font-lato">high</code> above it (an on-page
          control, resting or hovered), <code className="font-lato">
            higher
          </code>{" "}
          still (fully detached — a dialog, a dropdown). Plate buttons used to
          carry their own duplicate of <code className="font-lato">high</code>{" "}
          (<code className="font-lato">raise-bare</code>) — folded away, they
          share the same token as every other raised button now.
        </p>
        <div className="grid gap-6 sm:grid-cols-3">
          {RECIPES.map((recipe) => (
            <div
              key={recipe.name}
              className="flex flex-col gap-3 rounded-lg border border-dashed border-neutral-300 p-6 dark:border-neutral-700"
            >
              <div
                className="h-20 w-full rounded-lg bg-white dark:bg-neutral-900"
                style={{ boxShadow: recipe.shadowVar }}
              />
              <div className="flex flex-col gap-1">
                <p className="font-lato text-sm font-medium">{recipe.name}</p>
                <p className="font-lato text-xs text-neutral-500">
                  {recipe.tokens}
                </p>
                <p className="font-lato text-xs text-neutral-400">
                  {recipe.value}
                </p>
                <p className="max-w-prose text-xs text-neutral-600 dark:text-neutral-400">
                  {recipe.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-lato text-xs tracking-wide text-neutral-500 uppercase">
          High vs high-hover, live
        </h2>
        <p className="max-w-prose text-sm text-neutral-600 dark:text-neutral-400">
          These are the real buttons via{" "}
          <code className="font-lato">buttonClass()</code> — hover or focus
          one to watch <code className="font-lato">high</code> fade into{" "}
          <code className="font-lato">high-hover</code>. All three variants
          read the exact same two tokens now.
        </p>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed border-neutral-300 p-6 dark:border-neutral-700">
          <div className="flex flex-col items-center gap-2">
            <button type="button" className={buttonClass({ variant: "primary" })}>
              Primary
            </button>
            <span className="font-lato text-xs text-neutral-500">
              high / high-hover
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button type="button" className={buttonClass({ variant: "secondary" })}>
              Secondary
            </button>
            <span className="font-lato text-xs text-neutral-500">
              high / high-hover
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button type="button" className={buttonClass({ variant: "tertiary" })}>
              Tertiary
            </button>
            <span className="font-lato text-xs text-neutral-500">
              flush until hover, then high
            </span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-lato text-xs tracking-wide text-neutral-500 uppercase">
          Below, in context
        </h2>
        <p className="max-w-prose text-sm text-neutral-600 dark:text-neutral-400">
          Recreations of the real markup — not the live components, since
          those pull translations and data — same classes and shadow though.
          Both use the same recessed depth.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <p className="font-lato text-xs text-neutral-500">
              footer.tsx — credit block on the grain layer (shadow-below)
            </p>
            <div
              className={
                "relative flex items-center justify-center rounded-lg p-8 " +
                "bg-[url(/ui/grain.png)] bg-repeat opacity-20 mix-blend-multiply [image-rendering:pixelated] " +
                "dark:opacity-[0.24] dark:mix-blend-overlay"
              }
            >
              <div
                className="relative rounded-sm bg-[var(--neutral-50)] px-8 py-10 text-center text-sm text-neutral-900"
                style={{ boxShadow: "var(--shadow-below)" }}
              >
                Credit block
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-lato text-xs text-neutral-500">
              contributors.tsx — portrait frame (shadow-below)
            </p>
            <div className="flex items-center justify-center rounded-lg bg-neutral-100 p-8 dark:bg-neutral-800">
              <div className="relative h-32 w-32 overflow-hidden rounded-sm bg-neutral-300 dark:bg-neutral-700">
                <div
                  className="pointer-events-none absolute inset-0 rounded-sm"
                  style={{ boxShadow: "var(--shadow-below)" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-lato text-xs tracking-wide text-neutral-500 uppercase">
          Higher, detached from the page
        </h2>
        <p className="max-w-prose text-sm text-neutral-600 dark:text-neutral-400">
          Sat on a darker backdrop on purpose — this is the one recipe meant
          to read as physically off the page, not resting on it. Same token
          behind the book carousel covers, the about dialog, the collaborate
          popover, and the institution combobox dropdown.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 rounded-lg bg-neutral-300 p-10 dark:bg-neutral-700">
          <div
            className="h-32 w-24 rounded-md bg-white dark:bg-neutral-900"
            style={{ boxShadow: "var(--shadow-higher)" }}
          />
          <div
            className="flex w-48 flex-col gap-1 rounded-2xl bg-white p-3 text-xs text-neutral-500 dark:bg-neutral-900"
            style={{ boxShadow: "var(--shadow-higher)" }}
          >
            <span>Dropdown item</span>
            <span>Dropdown item</span>
            <span>Dropdown item</span>
          </div>
        </div>
      </section>
    </div>
  );
}
