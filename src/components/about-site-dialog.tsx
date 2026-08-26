"use client";

import { copy } from "@/lib/copy";
import { useCallback, useRef, useState } from "react";
import { OVERLAY_PANEL, OVERLAY_SCRIM } from "@/components/ui/overlay";
import { QUIET_ICON, buttonClass } from "@/components/ui/button";
import { useModalDialog } from "@/lib/modal-dialog";

/**
 * Footer action: opens a two-column panel — the site's development note on
 * the left, the colophon on the right. Stacks to one column below `sm`,
 * where two columns of body text would each be too narrow to read.
 *
 * The trigger sits in the closing credit bar, unstyled — plain inline text
 * next to the "developed by" line, not a button in its own right.
 */
/** Shared underline treatment for every link inside the panel. */
const LINK_CLASS =
  "underline decoration-neutral-400 underline-offset-2 transition-colors duration-150 ease-out hover:text-neutral-900 hover:decoration-neutral-600 dark:hover:text-neutral-100";

const GITHUB_HREF = "https://github.com/amarelodandara/servico-museu";
const PAPER_SHADERS_HREF = "https://paper.design/shaders";

export function AboutSiteDialog() {
  const t = copy("Footer");
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  /* Escape used to be the only half of `aria-modal` this panel kept. The
     hook brings the rest: focus in on opening, trapped while open, and
     back on the trigger when it closes, with the page behind it locked. */
  const close = useCallback(() => setOpen(false), []);
  useModalDialog(open, panelRef, close);

  /*
   * Colophon rows: a label and a linked value, dotted-leader between them.
   * Values are proper nouns (Next.js, Vercel…) and identical in every
   * locale, so only the label comes from `t` — the values live here.
   */
  const colophon = [
    {
      label: t("colophonFrameworkLabel"),
      value: (
        <a
          href="https://nextjs.org"
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}
        >
          Next.js
        </a>
      ),
    },
    {
      label: t("colophonHostingLabel"),
      value: (
        <a
          href="https://vercel.com"
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}
        >
          Vercel
        </a>
      ),
    },
    {
      label: t("colophonTypefaceLabel"),
      value: (
        <>
          <a
            href="https://fonts.google.com/specimen/Neuton"
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASS}
          >
            Neuton
          </a>
          {", "}
          <a
            href="https://fonts.google.com/specimen/Lato"
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASS}
          >
            Lato
          </a>
          {", "}
          <a
            href="https://fonts.google.com/specimen/Inter"
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASS}
          >
            Inter
          </a>
        </>
      ),
    },
    {
      label: t("colophonShadersLabel"),
      value: (
        <a
          href={PAPER_SHADERS_HREF}
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}
        >
          Paper Shaders
        </a>
      ),
    },
    {
      label: t("colophonStylingLabel"),
      value: (
        <a
          href="https://tailwindcss.com"
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}
        >
          Tailwind
        </a>
      ),
    },
  ];

  return (
    <>
      {/* `ghost`, so it reads as something that can be pressed. It was
          bare — no class at all — which left it plain small grey text
          beside the authorship line it sits next to, with no underline, no
          hover and no cursor change to tell the two apart. */}
      <button
        type="button"
        /* `haspopup`, not just `expanded`: what opens is a dialogue, and
           `aria-expanded` alone tells a screen reader the control reveals
           something further down the page — which is where the reader then
           looks for it. */
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={buttonClass({ variant: "ghost", size: "sm" })}
      >
        {t("about")}
      </button>

      <button
        type="button"
        aria-label={t("aboutClose")}
        tabIndex={-1}
        aria-hidden={!open}
        data-open={open}
        onClick={close}
        className={`${OVERLAY_SCRIM} fixed inset-0 z-40 cursor-default bg-neutral-900/20`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("aboutTitle")}
        tabIndex={-1}
        data-open={open}
        /* `overscroll-contain`: the panel scrolls on a short window, and
           without this a flick that reaches its end hands the rest of the
           gesture to the page behind — which is locked but still scrolls
           on iOS, so the reader ends up somewhere else with the dialogue
           still open on top of it. */
        className={`${OVERLAY_PANEL} fixed inset-x-4 top-1/2 z-50 max-h-[80vh] -translate-y-1/2 overflow-y-auto overscroll-contain rounded-lg border border-neutral-300 bg-[var(--background-start)] p-8 text-left shadow-[var(--shadow-higher)] sm:inset-x-auto sm:left-1/2 sm:w-[min(48rem,calc(100vw-3rem))] sm:-translate-x-1/2 sm:p-10 dark:border-neutral-700`}
      >
        <div className="flex justify-end">
          <button
            type="button"
            aria-label={t("aboutClose")}
            onClick={close}
            className={`${QUIET_ICON} -mt-1 -mr-1`}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M2 2l12 12M14 2L2 14" />
            </svg>
          </button>
        </div>

        <div className="mt-2 grid gap-8 sm:grid-cols-2 sm:gap-14">
          <section>
            <p className="text-sm leading-relaxed">{t("aboutBody")}</p>
            <p className="mt-5 text-sm leading-relaxed">
              {t.rich("aboutCredit", {
                name: (chunks) => (
                  <a
                    href="https://adandara.com"
                    target="_blank"
                    rel="noreferrer"
                    className={LINK_CLASS}
                  >
                    {chunks}
                  </a>
                ),
                github: (chunks) => (
                  <a
                    href={GITHUB_HREF}
                    target="_blank"
                    rel="noreferrer"
                    translate="no"
                    className={LINK_CLASS}
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </section>

          <section>
            <div className="flex flex-col divide-y divide-neutral-200 rounded-lg border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
              {colophon.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <span className="font-lato shrink-0 text-neutral-500">
                    {row.label}
                  </span>
                  {/* `translate="no"`: the values are product names —
                      Next.js, Vercel, Neuton, Tailwind — and a browser's
                      auto-translate will happily render "Vercel" into
                      something else, or turn a typeface's name into the
                      common noun it was borrowed from. The labels beside
                      them are ordinary words and are left to translate. */}
                  <span translate="no" className="shrink-0 text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
