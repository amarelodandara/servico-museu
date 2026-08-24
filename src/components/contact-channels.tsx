import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/button";

/*
 * The three ways to reach the researcher, in the order they're likely to be
 * used: mail for anything substantial, the two DMs for a quick "is this us?".
 *
 * Kept here as constants rather than in the locale files because they're
 * addresses, not copy — the same in every language, and a translator has no
 * business editing them.
 */
export const CONTACT_EMAIL = "nicolysantos51@gmail.com";
const LINKEDIN_URL = "https://www.linkedin.com/in/nicolydandara/";
const INSTAGRAM_URL = "https://www.instagram.com/nicolydandara/";

/**
 * What replaces the old contact form: after the search has told someone
 * whether their museum is in scope, this is how they actually get in touch.
 *
 * The terms come before the buttons on purpose. "Write to me" is a small
 * ask on its own and a large one if the person can't tell what they'd be
 * signing up for — so the process, its length, where it happens and what
 * it involves are answered first, and only then is there something to
 * click.
 */
export function ContactChannels() {
  const t = useTranslations("Channels");

  /* Four bullets, held as a list so the copy stays in the locale files and
     the markup doesn't have to grow a key per line. */
  const terms = ["termsFirst", "termsLength", "termsPlace", "termsMethods"];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h3 className="text-lg tracking-tight text-balance">
          {t("termsTitle")}
        </h3>
        <ul className="font-lato flex list-disc flex-col gap-2 pl-5 text-sm text-neutral-600 dark:text-neutral-400">
          {terms.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <p className="font-lato text-sm">{t("reachTitle")}</p>

        {/* Wraps rather than a fixed row: three labels in Portuguese don't
            fit one line in the CTA's narrow column, and a squeezed row would
            break the labels before it broke the layout. */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t("mailSubject"))}`}
            className={buttonClass({ variant: "primary" })}
          >
            {t("email")}
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary" })}
          >
            {t("linkedin")}
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary" })}
          >
            {t("instagram")}
          </a>
        </div>

        <p className="font-lato text-xs text-neutral-500 dark:text-neutral-500">
          {t("emailAddress", { email: CONTACT_EMAIL })}
        </p>
      </div>
    </div>
  );
}
