import { defineRouting } from "next-intl/routing";

/*
 * Launch ships pt-BR only. The English digest exists but is still a rough
 * machine-grade translation, so routing it would put a page we'd rather not
 * be read in front of readers. Everything English stays on disk
 * (`content/en.json`, `src/content/en/index.mdx`, `glossary.en.json`) —
 * putting `"en"` back in this array and restoring the `ContentEn` import in
 * `app/[locale]/(site)/page.tsx` is the whole re-enable.
 */
export const routing = defineRouting({
  locales: ["pt-BR"],
  defaultLocale: "pt-BR",
  localePrefix: "as-needed",
});

/** Nothing to switch between while only one locale is routed. */
export const LOCALE_SWITCHING_ENABLED = routing.locales.length > 1;

export type AppLocale = (typeof routing.locales)[number];
