"use client";

import { copy } from "@/lib/copy";
import { useEffect, useRef, useState } from "react";
import { ScrollLink } from "@/components/scroll-link";
import { QUIET_ICON, buttonClass } from "@/components/ui/button";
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

  /*
   * Offered on every load, with nothing remembered between them.
   *
   * There was a `nudge-seen` flag in `sessionStorage` and it is gone on
   * purpose — not overlooked, and not the "only remembered on acceptance"
   * bug it grew out of. The card is a small inset thing that covers nothing
   * and closes on an X, so being offered it again costs a reader one press;
   * the flag cost the *researcher* every reader who arrived, glanced away
   * and came back. Nothing here reads or writes storage now, which also
   * means there is nothing to throw when a browser blocks site data.
   */
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), DELAY_MS);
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
        /* Two layouts, because three things in a row do not fit a phone.
           From `sm` up the card is sized by what it says — it was pinned
           to `inset-x-[10%]`, which stretched one short sentence across
           most of a desktop screen. Below `sm` it takes the width it is
           given and stacks, centred: the line, then the two controls side
           by side under it. Centred rather than flush left because at that
           width the card is the whole measure, and a left-aligned column
           inside a full-width card reads as a layout that ran out rather
           than one that was placed.

           Centred by `inset-x-4` and `mx-auto`, not by `left-1/2` and a
           half-width translate. The translate puts the box in the right
           place but not before it is measured: for a fixed element offset
           from one edge only, the width available to `w-fit` is what is
           left between that offset and the far edge — half the viewport —
           so the card was being capped at 50% of the window and wrapping
           its one sentence there. Anchored to both edges, `fit-content`
           gets the whole width to size against and only wraps when the
           sentence genuinely does not fit.

           The stacked layout is a taller, flatter card: two rows want more
           air around them than one row does, and a full-width card resting
           on a phone screen is a surface the page is holding rather than a
           thing floating over it — so `--shadow-high`, a hairline and a
           small lift, instead of the deeper `--shadow-higher` the row keeps
           at `sm` and up. */
        className={`${OVERLAY_BANNER} fixed inset-x-4 z-50 mx-auto flex flex-col items-center gap-3 rounded-2xl border border-black/8 bg-[var(--raise-plate)] px-5 py-5 text-center text-[var(--foreground)] shadow-[var(--shadow-high)] sm:w-fit sm:flex-row sm:items-center sm:gap-6 sm:py-3 sm:text-left sm:shadow-[var(--shadow-higher)] dark:border-white/10`}
      >
        {/*
          The line wraps rather than scrolling. It used to be a marquee: the
          card was pinned across most of the window, one sentence set
          `nowrap` overflowed it on a phone, and a second copy of the text
          made the loop seamless. A card sized by its own content cannot
          overflow on a wide screen, so the marquee had nothing left to do
          there and would have scrolled a line that already fitted; on a
          narrow one it is a sentence, and a sentence is allowed two lines.
        */}
        {/* Balanced only in the stacked layout, where the line is centred
            and the card is the full measure. In the row it is a flex item
            that shrinks to fit, and balancing inside a shrunk box sets two
            short even lines in a box still as wide as the text asked for —
            which is where the gap between the sentence and the button came
            from. `pretty` wraps it the ordinary way: fill the line, then
            break. */}
        <p className="font-lato min-w-0 px-5 text-sm text-balance sm:px-0 sm:text-pretty">
          {t("text")}
        </p>


        <ScrollLink
          targetId={TARGET_ID}
          onNavigate={accept}
          /* The same control as the landing page's "Ler resumo":
             `primary` at the default size. It was a size down, which read
             as a lesser version of the same offer. */
          className={buttonClass({
            variant: "primary",
            className: "w-fit shrink-0",
          })}
        >
          {t("cta")}
        </ScrollLink>

        {/*
          One dismissal in both layouts, and the same X in both. There were
          two — an icon at the end of the row and a worded `ghost` link
          beside the invitation on a phone — each hidden at the other's
          breakpoint. The worded one sat next to a worded invitation and
          asked to be compared with it, which is the wrong question for a
          way out; and being two controls meant they could drift.

          Below `sm` it leaves the flow for the card's top corner, the
          place a card is dismissed from. Absolute against the card itself
          — a fixed element is already a containing block, so nothing needs
          to be marked `relative` — and it needs no `hidden`, so the
          accessibility tree carries exactly one dismissal at every width.
          From `sm` up it goes back to being the last item in the row.

          `QUIET_ICON` rather than a button variant: the raised tiers all
          rise a plate under the pointer, which is far too much ceremony
          for a dismissal sitting beside the thing offered.
        */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("close")}
          title={t("close")}
          className={`${QUIET_ICON} absolute top-2 right-2 shrink-0 sm:static`}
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
