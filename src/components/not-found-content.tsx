"use client";

import { copy } from "@/lib/copy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "@/components/ui/button";

/**
 * Body of the not-found boundary. A Client Component so it can read the
 * attempted path off the URL with `usePathname` — `not-found.tsx` gets no
 * route params of its own, so this is how it still says "oops, {x} is not
 * the theme of our research" without giving up the real 404 status.
 */
export function NotFoundContent() {
  const t = copy("NotFound");
  const pathname = usePathname();
  const attempted = decodeURIComponent(pathname.slice(1)).replaceAll("-", " ");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center text-[var(--foreground)]">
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
    </div>
  );
}
