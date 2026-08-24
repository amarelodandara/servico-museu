"use client";

import { copy } from "@/lib/copy";
import { useEffect, useState } from "react";
import { ScrollLink } from "@/components/scroll-link";
import { buttonClass } from "@/components/ui/button";
import { OVERLAY_BANNER, OVERLAY_POPOVER } from "@/components/ui/overlay";

/** How long a reader stays before the invitation is offered. */
const DELAY_MS = 60_000;

/** Where the invitation sends them. Owned by `InstitutionCta`. */
const TARGET_ID = "colaborar";

/**
 * Per tab, not per browser: a reader who comes back tomorrow is a different
 * visit and can be asked again, but one who reloads mid-read has not earned
 * a second interruption.
 */
const SEEN_KEY = "nudge-seen";

/**
 * A minute in, a full-width banner slides down from the top of the page
 * inviting the reader to take part; taking it up scrolls to the form at the
 * foot of the page and leaves a way back.
 *
 * The delay is the whole point. Asking on arrival asks someone who has not
 * yet read what they would be agreeing to; a minute is long enough that
 * anyone still here is reading rather than passing through, which is the
 * only population worth interrupting.
 *
 * There is no "not now": the banner is a strip at the edge of the page
 * rather than something covering what is being read, so the way past it is
 * to keep reading. Accepting is what dismisses it.
 *
 * Both pieces live in one component because they are two halves of one
 * gesture — the return button exists precisely because the invitation moved
 * the reader — and sharing plain state is simpler and more honest than
 * putting a context between them.
 */
export function CollaborateNudge() {
  const t = copy("Nudge");
  const [open, setOpen] = useState(false);
  const [travelled, setTravelled] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const timer = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const accept = () => {
    setOpen(false);
    sessionStorage.setItem(SEEN_KEY, "1");
    setTravelled(true);
  };

  const backToTop = () => {
    setTravelled(false);
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <>
      {/*
        Fixed to the viewport rather than anchored in the landing section:
        it arrives a minute in, by which time the reader is somewhere down
        the digest, and a banner they have already scrolled past would be an
        invitation nobody ever sees.

        `role="status"` so it is announced when it arrives — it appears
        without anyone asking, so silence would leave screen-reader users
        with a focusable control that materialised unannounced.
      */}
      <aside
        aria-label={t("label")}
        role="status"
        data-open={open}
        className={`${OVERLAY_BANNER} fixed inset-x-0 top-0 z-50 flex items-center gap-4 bg-[var(--accent)] px-4 py-3 text-white shadow-[var(--shadow-high)] sm:justify-center sm:gap-6`}
      >
        {/*
          Below `sm` the line is wider than the strip, so the track carries
          it twice and loops; from `sm` up it fits and simply centres. The
          duplicate is the loop's second half, not content — hidden from
          assistive tech, and gone entirely once the animation is off.
        */}
        <div className="min-w-0 flex-1 overflow-hidden sm:flex-none sm:overflow-visible">
          <div className="font-lato flex w-max animate-marquee text-sm whitespace-nowrap sm:w-auto sm:animate-none motion-reduce:w-auto motion-reduce:animate-none motion-reduce:whitespace-normal">
            <span className="pr-10 sm:pr-0">{t("text")}</span>
            <span aria-hidden className="pr-10 sm:hidden motion-reduce:hidden">
              {t("text")}
            </span>
          </div>
        </div>

        <ScrollLink
          targetId={TARGET_ID}
          onNavigate={accept}
          className={buttonClass({
            variant: "secondary",
            size: "sm",
            className: "shrink-0",
          })}
        >
          {t("cta")}
        </ScrollLink>
      </aside>

      {/*
        The way back. Fixed, because by the time it matters the reader is at
        the other end of the document — and only ever shown to someone this
        component sent there, so it is a return ticket rather than a general
        scroll-to-top affordance.
      */}
      <button
        type="button"
        onClick={backToTop}
        data-open={travelled}
        className={buttonClass({
          variant: "secondary",
          className: `${OVERLAY_POPOVER} fixed right-6 bottom-6 z-40 shadow-[var(--shadow-higher)]`,
        })}
      >
        {t("backToTop")}
      </button>
    </>
  );
}
