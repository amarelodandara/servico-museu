"use client";

import { copy } from "@/lib/copy";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { OVERLAY_SCRIM, OVERLAY_SHEET } from "@/components/ui/overlay";
import { OverlayPortal } from "@/components/ui/overlay-portal";
import { useModalDialog } from "@/lib/modal-dialog";

type SidenoteRegistry = {
  register: (id: string) => void;
  unregister: (id: string) => void;
};

const SidenoteCounterContext = createContext<SidenoteRegistry | null>(null);
const SidenoteOrderContext = createContext<string[]>([]);

/**
 * Resets the sidenote numbering for whatever tree it wraps. Wrap once per
 * digest page so note numbers restart at 1 instead of accumulating across
 * client-side navigations.
 *
 * Numbers come from registration order (a plain array in state, populated
 * by each Sidenote's effect), not a counter incremented during render.
 * A render-time counter looks simpler but isn't idempotent: React Strict
 * Mode replays render (and lazy `useState` initializers) twice on purpose
 * to surface exactly this kind of bug, and Fast Refresh can replay it
 * again without a true remount, so the shared counter drifts upward every
 * reload instead of resetting. Effects don't have that problem — React
 * runs mount → cleanup → mount for them in Strict Mode, so a symmetric
 * register/unregister nets out to the same, correct position every time.
 *
 * The register/unregister API and the order array are split into two
 * contexts on purpose. `registry` must stay referentially stable (empty
 * `useMemo` deps) — if it were rebuilt every time `order` changed, every
 * Sidenote's registration effect (which depends on it) would re-fire,
 * unregistering and re-registering itself, changing `order` again, and
 * looping forever ("Maximum update depth exceeded").
 */
export function SidenoteProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<string[]>([]);

  const registry = useMemo<SidenoteRegistry>(
    () => ({
      register: (id) =>
        setOrder((prev) => (prev.includes(id) ? prev : [...prev, id])),
      unregister: (id) =>
        setOrder((prev) => prev.filter((existing) => existing !== id)),
    }),
    [],
  );

  return (
    <SidenoteCounterContext.Provider value={registry}>
      <SidenoteOrderContext.Provider value={order}>
        {children}
      </SidenoteOrderContext.Provider>
    </SidenoteCounterContext.Provider>
  );
}

/**
 * Single authored note, rendered two ways depending on viewport: floated
 * into the margin column next to its marker on desktop, or collapsed into a
 * tap-to-jump fixed panel with a back button on mobile. Same content either
 * way — matchMedia picks the presentation, no separate authoring path.
 */
export function Sidenote({ children }: { children: ReactNode }) {
  const t = copy("Sidenote");
  const ctx = useContext(SidenoteCounterContext);
  const order = useContext(SidenoteOrderContext);
  const id = useId();

  useLayoutEffect(() => {
    ctx?.register(id);
    return () => ctx?.unregister(id);
  }, [ctx, id]);

  const number = order.indexOf(id) + 1;
  const [isDesktop, setIsDesktop] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  const panelId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);

  /* The sheet declared itself a modal dialogue and behaved like none: it
     trapped no focus, locked no scroll, moved focus nowhere on opening,
     answered no Escape, and had nothing to press outside itself. */
  const close = useCallback(() => setOpen(false), []);
  useModalDialog(open && !isDesktop, sheetRef, close);

  /* `-ink`, not the highlight itself: the marker is a numeral, and the
     highlight yellow only carries text on the dark page. */
  const markerColor = highlighted
    ? "text-[var(--sidenote-highlight-ink)]"
    : "text-[var(--accent)]";

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  return (
    <>
      <sup className="sidenote-marker-slot select-none">
        {/* `p-1.5 -m-1.5` grows the tap target well past the glyph's own
            box without shifting surrounding text — padding expands the
            hit area, the matching negative margin cancels it back out of
            the layout. */}
        <button
          type="button"
          aria-expanded={isDesktop ? undefined : open}
          aria-controls={isDesktop ? undefined : panelId}
          aria-pressed={highlighted}
          onClick={() => {
            setHighlighted((value) => !value);
            /* Toggles, like every other press-to-open control on the site.
               It used to re-open the sheet that was already open, so a
               second press changed the highlight and nothing else — which
               is not the thing the reader was reaching for. */
            if (!isDesktop) setOpen((value) => !value);
          }}
          className={
            "sidenote-marker -m-1.5 inline cursor-pointer appearance-none rounded p-1.5 text-[0.7em] font-medium " +
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] " +
            markerColor +
            (isDesktop ? "" : " underline decoration-dotted underline-offset-2")
          }
        >
          {/* Nothing rather than `0` until registration has run: the CSS
              counter on `.sidenote-marker:empty` supplies the number in the
              meantime, and for a reader who never gets the effects at all. */}
          {number > 0 ? number : null}
        </button>
      </sup>

      {/* Rendered at every width, not only the desktop branch — `.sidenote-
          desktop` decides where it can be read. This is the note's content,
          and content does not get to depend on which branch a media query
          landed on before hydration. */}
      <span className="aside-float sidenote-desktop" role="note">
        {/* The rule rides on this inner box, not on the floated one: the
              float has to keep its percentage width for the margin-column
              geometry, while the line is supposed to measure the note's own
              text. See `.sidenote-rule` in globals.css. */}
        <span
          className="sidenote-rule"
          data-highlighted={highlighted || undefined}
        >
          <span className={`sidenote-number mr-1 font-medium ${markerColor}`}>
            {number > 0 ? `${number}.` : null}
          </span>
          {children}
        </span>
      </span>

      {/* The sheet is the narrow-window presentation and it is client-only
          by nature — it is portalled, and it renders nothing until opened.
          Inside it the number is always known, so it is written plainly. */}
      {!isDesktop && (
        <OverlayPortal>
          {/* Something to press outside the sheet, and the visual signal
              that the page behind it is now inert — the same scrim the
              about panel and the glossary popover use. */}
          <button
            type="button"
            aria-label={t("back")}
            tabIndex={-1}
            aria-hidden={!open}
            data-open={open}
            onClick={close}
            className={`${OVERLAY_SCRIM} fixed inset-0 z-40 cursor-default bg-neutral-900/20`}
          />
          <div
            ref={sheetRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-hidden={!open}
            tabIndex={-1}
            data-open={open}
            /* Two things on top of the sheet's own look:
               `overscroll-contain`, so a flick that runs out of note does
               not carry on scrolling the page underneath it; and the safe
               insets, because the sheet is pinned to the bottom edge of a
               phone and `p-4` alone puts its last line under the home
               indicator, its first characters under a landscape notch.
               `max()` keeps the ordinary 1rem wherever there is no inset
               to clear. */
            className={
              `${OVERLAY_SHEET} fixed inset-x-0 bottom-0 z-50 max-h-[60vh] overflow-y-auto overscroll-contain ` +
              "border-t border-neutral-300 bg-[var(--background-start)] p-4 " +
              "pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] " +
              "shadow-[0_-4px_16px_rgba(0,0,0,0.15)] dark:border-neutral-700"
            }
          >
            <div className="mx-auto flex max-w-2xl flex-col gap-3">
              <button
                type="button"
                onClick={close}
                className={
                  "w-fit text-sm font-medium text-[var(--accent)] " +
                  "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 " +
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                }
              >
                ← {t("back")}
              </button>
              {/* Same tint and same sans face as the desktop margin note —
                  one presentation switch, not two different notes. */}
              <p
                className="sidenote-panel-tint font-lato rounded-sm p-3 text-sm text-neutral-700 dark:text-neutral-300"
                data-highlighted={highlighted || undefined}
              >
                <span className={`mr-1 font-medium ${markerColor}`}>
                  {number}.
                </span>
                {children}
              </p>
            </div>
          </div>
        </OverlayPortal>
      )}
    </>
  );
}
