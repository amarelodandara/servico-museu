"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";

/**
 * Body of the locale-aware not-found boundary. A Client Component so it can
 * read the attempted path off the URL via next-intl's locale-stripping
 * `usePathname` — `not-found.tsx` can't receive route params the way the
 * old `[...rest]` catch-all page could, so this is how it still gets "oops,
 * {x} is not the theme of our research" without giving up the real 404
 * status a plain page-based catch-all can't produce.
 */
export function NotFoundContent() {
  const t = useTranslations("NotFound");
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
