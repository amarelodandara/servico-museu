"use client";

import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";

/*
 * Keyed by locale rather than branched on, so a locale coming back into
 * `routing.locales` doesn't need this component edited too. Keys the
 * routing no longer lists are simply never reached.
 */
const SWITCH_LABEL_KEY = {
  "pt-BR": "switchToPtBR",
  en: "switchToEn",
} as const;

export function LocaleSwitcher() {
  const t = useTranslations("LocaleSwitcher");
  const activeLocale = useLocale() as AppLocale;
  const pathname = usePathname();
  const otherLocale = routing.locales.find(
    (locale) => locale !== activeLocale,
  );

  // Single-locale launch: a switch that only ever points back at the page
  // you're already on is worse than no switch.
  if (!otherLocale) return null;

  return (
    <Link
      href={pathname}
      locale={otherLocale}
      aria-label={t("label")}
      className={buttonClass({ variant: "tertiary" })}
    >
      {t(SWITCH_LABEL_KEY[otherLocale])}
    </Link>
  );
}
