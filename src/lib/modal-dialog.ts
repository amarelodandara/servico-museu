import { useEffect, type RefObject } from "react";

/*
 * What `aria-modal="true"` promises. Two overlays on the site declared it
 * and delivered none of it — no focus trap, no scroll lock, focus never
 * moved in and never came back — which tells a screen-reader reader the
 * rest of the page is inert while they can still tab straight into it.
 *
 * The glossary term's narrow drawer is the site's one correct
 * implementation and gets all of this from Vaul. This is the same contract
 * for the two overlays that are hand-built.
 */

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * `panel` must carry `tabIndex={-1}` so there is somewhere to put focus in
 * a dialogue whose content is all text, and `close` must be stable —
 * `useCallback` at the call site, or the trap is torn down and rebuilt on
 * every render.
 */
export function useModalDialog(
  open: boolean,
  panel: RefObject<HTMLElement | null>,
  close: () => void,
) {
  useEffect(() => {
    const element = panel.current;
    if (!open || !element) return;

    const opener = document.activeElement;
    const focusable = () =>
      Array.from(element.querySelectorAll<HTMLElement>(FOCUSABLE));

    (focusable()[0] ?? element).focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) {
        /* Nothing to move to, so Tab must not walk out of the dialogue
           into the page it claims is inert. */
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !element.contains(active);

      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    /* `scrollingElement`, not `body`: `html` carries `h-full` here and is
       what actually scrolls, so locking the body alone would do nothing. */
    const scroller =
      document.scrollingElement instanceof HTMLElement
        ? document.scrollingElement
        : document.documentElement;
    const restoreOverflow = scroller.style.overflow;
    scroller.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      scroller.style.overflow = restoreOverflow;
      /* Back where they came from, rather than the top of the document. */
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open, panel, close]);
}
