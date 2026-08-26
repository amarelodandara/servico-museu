"use client";

import { copy } from "@/lib/copy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { MAIN_ID } from "@/lib/site";

/**
 * `decodeURIComponent` throws a `URIError` on a malformed escape sequence
 * (`/a%E0%A4`), and this runs during render in a Client Component with no
 * error boundary above it — so a broken URL turned a 404 into the
 * framework's generic crash screen. An undecodable path is shown raw: it is
 * the reader's own typo either way, and the page's whole job is to repeat
 * it back to them.
 */
function readable(path: string): string {
  try {
    return decodeURIComponent(path).replaceAll("-", " ");
  } catch {
    return path.replaceAll("-", " ");
  }
}

/**
 * Body of the not-found boundary. A Client Component so it can read the
 * attempted path off the URL with `usePathname` — `not-found.tsx` gets no
 * route params of its own, so this is how it still says "oops, {x} is not
 * the theme of our research" without giving up the real 404 status.
 */
export function NotFoundContent() {
  const t = copy("NotFound");
  const pathname = usePathname();
  const attempted = readable(pathname.slice(1));

  return (
    /* A `main`, like the other two routes — it was the one page on the site
       whose content sat in no landmark at all, so the skip link had nothing
       to point at here and a screen reader had no region to jump to. */
    <main
      id={MAIN_ID}
      className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center text-[var(--foreground)]"
    >
      <p className="font-lato text-sm tracking-wide text-neutral-500 uppercase">
        {t("eyebrow")}
      </p>
      <h1 className="max-w-xl text-3xl text-balance">
        {t.rich("message", {
          x: () => <em className="mr-1 text-[var(--accent)]">{attempted}</em>,
        })}
      </h1>
      <Link href="/" className={buttonClass({ variant: "secondary" })}>
        {t("backHome")}
      </Link>
    </main>
  );
}
