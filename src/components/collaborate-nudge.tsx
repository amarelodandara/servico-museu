"use client";

import { copy } from "@/lib/copy";
import { useEffect, useRef, useState } from "react";
import { ScrollLink } from "@/components/scroll-link";
import { buttonClass } from "@/components/ui/button";
import { OVERLAY_BANNER, OVERLAY_POPOVER } from "@/components/ui/overlay";

/**
 * How long a reader stays before the invitation is offered.
 *
 * It was a minute, on the argument that anyone still there is reading
 * rather than passing through and is therefore the only population worth
 * interrupting. Three seconds is a different bet: the card is now a small
 * inset thing that does not cover what is being read and closes on an X, so
 * the cost of asking early is low, and asking a minute in means asking the
 * reader who has already scrolled past the point of deciding.
 */
const DELAY_MS = 3_000;

/** Where the invitation sends them. Owned by `InstitutionCta`. */
const TARGET_ID = "colaborar";

/**
 * Per tab, not per browser: a reader who comes back tomorrow is a different
 * visit and can be asked again, but one who reloads mid-read has not earned
 * a second interruption.
 *
 * `sessionStorage` survives a reload, which is exactly the point and also
 * the trap — see `alreadyAsked` below.
 */
const SEEN_KEY = "nudge-seen";

/**
 * Both halves are guarded, and neither is allowed to take the card down
 * with it. A browser set to block site data throws on the *access*, not on
 * the call, so an unguarded read here would throw inside the effect rather
 * than return null — and the reader who blocks storage would get no
 * invitation at all rather than one that is simply offered every visit.
 * The theme toggle's write is guarded for the same reason.
 *
 * The development bypass is not laziness. The flag is written when the card
 * is *shown*, so the first load of a tab burns it and every reload after
 * that shows nothing — which makes the card impossible to work on, since
 * working on it means reloading. Production keeps the once-per-tab promise
 * intact.
 */
function alreadyAsked(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberAsked(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Site data blocked — the card is simply offered again next visit.
  }
}

/** Air between the banner and whatever edge it is currently hanging from. */
const GAP = "0.75rem";

/**
 * A few seconds in, a card floats in at the top of the page inviting the
 * reader to take part; taking it up scrolls to the form at the foot of the
 * page and leaves a way back.
 *
 * The delay is still deliberate, just much shorter — see DELAY_MS. It is
 * long enough that the card arrives *after* the page has settled, so it
 * reads as something offered rather than as part of the layout, and short
 * enough to reach a reader who is still at the top of the digest.
 *
 * It is a card inset from all four sides rather than a strip pinned across
 * the window, and it hangs off the navigation bar's bottom edge rather than
 * the viewport's: at the top of the page it sits below the lamp, and as the
 * reader scrolls and the bar leaves, it rides up and settles a hair below
 * the top edge. That is what keeps the lamp reachable — the site's only
 * other chrome control used to spend the rest of the visit underneath this.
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
  const bannerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (alreadyAsked()) return;
    const timer = setTimeout(() => {
      setOpen(true);
      /* Marked seen on being *shown*, not on being accepted. The reader who
         ignores the card is exactly the reader who has answered it, and
         asking them again on the next reload is the interruption this delay
         exists to avoid. */
      rememberAsked();
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  /*
   * The handoff from the navigation bar to the viewport edge. The bar is in
   * the normal flow, so its bottom edge in viewport coordinates *is* the
   * offset wanted — it walks up on its own as the page scrolls, and
   * clamping at zero is what parks the card at the top once the bar is
   * gone. Written to a custom property through the ref rather than to
   * state: this runs on every scroll frame, and re-rendering the subtree at
   * that rate to move one element is work nobody asked for.
   */
  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner || !open) return;

    let frame = 0;
    const place = () => {
      frame = 0;
      const nav = document.querySelector("nav");
      const below = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
      banner.style.setProperty("--nudge-top", `${below}px`);
    };
    const schedule = () => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(place);
    };

    place();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [open]);

  const accept = () => {
    setOpen(false);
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
        ref={bannerRef}
        aria-label={t("label")}
        role="status"
        data-open={open}
        style={{ top: `calc(${GAP} + var(--nudge-top, 0px))` }}
        className={`${OVERLAY_BANNER} fixed inset-x-[10%] z-50 flex items-center gap-4 rounded-2xl border border-black/8 bg-[var(--raise-plate)] px-4 py-3 text-[var(--foreground)] shadow-[var(--shadow-higher)] sm:justify-center sm:gap-6 dark:border-white/10`}
      >
        {/*
          Below `sm` the line is wider than the card, so the track carries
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
            variant: "primary",
            size: "sm",
            className: "shrink-0",
          })}
        >
          {t("cta")}
        </ScrollLink>

        {/*
          An icon and nothing else. A worded dismissal next to a worded
          invitation reads as a second offer and asks to be compared with
          the first; an X is the one control on a card whose meaning nobody
          has to weigh.
        */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("close")}
          title={t("close")}
          className={buttonClass({
            variant: "tertiary",
            size: "sm",
            className: "shrink-0 px-2",
          })}
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden
            focusable="false"
            className="h-4 w-4"
          >
            <path
              d="M4 4 L12 12 M12 4 L4 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </button>
      </aside>

      {/*
        The way back. Fixed, because by the time it matters the reader is at
        the other end of the document — and only ever shown to someone this
        component sent there, so it is a return ticket rather than a general
        scroll-to-top affordance.

        The entrance rides a wrapper rather than the button itself. Both the
        raised control and the popover entrance drive `scale`, and putting
        both on one element leaves the winner to Tailwind's generation order
        rather than to intent — so the wrapper owns appearing and the button
        owns being pressed.
      */}
      <div
        data-open={travelled}
        className={`${OVERLAY_POPOVER} fixed right-6 bottom-6 z-40`}
      >
        <button
          type="button"
          onClick={backToTop}
          className={buttonClass({
            variant: "secondary",
            className: "shadow-[var(--shadow-higher)]",
          })}
        >
          {t("backToTop")}
        </button>
      </div>
    </>
  );
}
