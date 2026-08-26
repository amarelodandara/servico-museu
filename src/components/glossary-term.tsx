"use client";

import { copy } from "@/lib/copy";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Drawer } from "vaul";
import { OVERLAY_POPOVER, OVERLAY_SCRIM } from "@/components/ui/overlay";
import { OverlayPortal } from "@/components/ui/overlay-portal";
import glossary from "@/content/glossary.json";

type GlossaryEntry = { term: string; definition: string };

const DATA: Record<string, GlossaryEntry> = glossary;

const PANEL_WIDTH = 256;

/**
 * Wraps a term in the running text. Click opens a definition panel
 * positioned at the term's own vertical offset on desktop; a bottom sheet
 * on mobile — same lookup data (`content/glossary.json`), same
 * component, matchMedia decides the presentation.
 *
 * This is the only glossary surface on the site: the standalone
 * `/glossario` page was dropped, since eight terms read better in place,
 * next to the sentence that raised them, than as a list nobody navigates
 * to. That makes both presentations load-bearing.
 *
 * Mobile is Vaul (vaul.emilkowal.ski), not a hand-rolled sheet. A drawer
 * the thumb can drag, that follows the finger and dismisses on velocity
 * rather than only on a tap, is a body of work — and Vaul brings scroll
 * lock, focus trap, focus return and Escape with it, on top of Radix
 * Dialog. Its motion curve is cubic-bezier(0.32, 0.72, 0, 1), which is
 * already this project's `--ease-drawer`, so nothing has to be talked into
 * matching.
 *
 * Desktop stays the hand-built popover: it isn't a drawer, it's anchored
 * to the term's own vertical offset, and nothing about a pointer wants
 * drag physics. It keeps its own Escape handler and returns focus to the
 * term it came from — the two things Vaul is giving the mobile branch.
 *
 * The trigger is a `span` with a button role rather than a `<button>`, and
 * that is the whole point of it. A `button` is an atomic inline-level box:
 * even at `display: inline` a browser will not break its text across two
 * lines, so a four-word term at the end of a line jumps to the next one
 * whole and leaves a ragged hole behind it. The term is running text — it
 * has to wrap like running text. The cost is wiring Enter and Space by
 * hand, which is `onKeyDown` below.
 */
export function GlossaryTerm({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const t = copy("Glossary");
  const entry = DATA[id];
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [origin, setOrigin] = useState("center");
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  /** Desktop only — Vaul owns closing on the mobile branch. */
  const close = useCallback(() => {
    setOpen(false);
    // Focus goes back to the term rather than the top of the document, so
    // a keyboard reader resumes at the word they asked about.
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open || !isDesktop) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, isDesktop, close]);

  if (!entry) return <>{children}</>;

  const handleOpen = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const left = Math.min(
        rect.right + 16,
        window.innerWidth - PANEL_WIDTH - 16,
      );
      setPos({ top: rect.top + window.scrollY, left });
      const originX = Math.min(Math.max(rect.left - left, 0), PANEL_WIDTH);
      setOrigin(`${Math.round(originX)}px 1.25rem`);
    }
    setOpen(true);
  };

  /* Enter and Space, because a `span` with a button role gets neither for
     free — the element below is not a `button`, on purpose. See the note
     on the component. */
  const onKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    /* Toggles. A pointer never reached the non-toggling path — once the
       panel is open the full-page catcher sits over the term, so a second
       click lands on the catcher and closes it — but the keyboard goes
       straight to this handler and bypasses the catcher entirely, so
       pressing Enter twice used to re-measure and re-open. */
    if (open) close();
    else handleOpen();
  };

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleOpen}
        onKeyDown={onKeyDown}
        className="cursor-help underline decoration-[var(--accent)] decoration-dotted underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {children}
      </span>

      {/* Without script neither presentation can be opened — the popover is
          portalled and the drawer is Vaul's — so the definition would exist
          nowhere in the document. Shown beside the term instead, and hidden
          again the moment anything can open a panel. */}
      <span className="glossary-definition text-neutral-600 dark:text-neutral-400">
        {" "}
        ({entry.definition})
      </span>

      {isDesktop ? (
        <OverlayPortal>
          <button
            type="button"
            aria-label={t("close")}
            tabIndex={-1}
            aria-hidden={!open}
            data-open={open}
            className={`${OVERLAY_SCRIM} fixed inset-0 z-40 cursor-default`}
            onClick={close}
          />
          <div
            id={panelId}
            role="dialog"
            /*
             * No `aria-modal`. It said one, and it is not one: focus is
             * never moved into the panel, nothing traps Tab inside it, the
             * page behind goes on scrolling, and `lib/modal-dialog.ts` —
             * which supplies exactly those things for the two overlays
             * that do claim it — is not used on this branch. Telling a
             * screen reader the rest of the document is inert while a Tab
             * walks straight back into it is worse than not claiming
             * anything.
             *
             * A definition anchored to the word that raised it is a
             * popover, not a dialogue: Escape closes it and focus returns
             * to the term (see `close`), which is the whole contract this
             * one actually keeps. The mobile branch is a real modal and
             * gets the rest from Vaul.
             */
            data-open={open}
            /* SAFETY: every field but the last is a real CSSProperties
               key, and React passes a `--`-prefixed key straight through to
               the DOM. The cast is only because CSSProperties has no index
               signature for custom properties. */
            style={
              {
                top: pos.top,
                left: pos.left,
                width: PANEL_WIDTH,
                "--popover-origin": origin,
              } as CSSProperties
            }
            className={`${OVERLAY_POPOVER} absolute z-50 rounded-md border border-neutral-300 bg-[var(--background-start)] p-4 text-sm shadow-lg dark:border-neutral-700`}
          >
            <p className="mb-1 font-semibold">{entry.term}</p>
            <p className="text-neutral-600 dark:text-neutral-400">
              {entry.definition}
            </p>
          </div>
        </OverlayPortal>
      ) : (
        <Drawer.Root open={open} onOpenChange={setOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 z-40 bg-neutral-900/40" />
            <Drawer.Content
              id={panelId}
              /* The extra bottom padding was a flat `pb-8` — enough air on
                 a phone with a bezel, and the definition's last line under
                 the home indicator on one without. `max()` keeps the 2rem
                 wherever there is no inset to clear, and the horizontal
                 pair covers a landscape notch. */
              className={
                "fixed inset-x-0 bottom-0 z-50 overscroll-contain rounded-t-lg border-t border-neutral-300 " +
                "bg-[var(--background-start)] p-4 " +
                "pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] " +
                "text-sm outline-none dark:border-neutral-700"
              }
            >
              {/* Vaul draws the handle itself; the override is only to take
                  it off its own hardcoded grey and onto ours. Its injected
                  styles are unlayered, so they beat a plain utility — hence
                  the important flag. */}
              <Drawer.Handle className="mb-4 bg-neutral-300! dark:bg-neutral-700!" />
              <Drawer.Title className="mb-1 font-semibold">
                {entry.term}
              </Drawer.Title>
              <Drawer.Description className="text-neutral-600 dark:text-neutral-400">
                {entry.definition}
              </Drawer.Description>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      )}
    </>
  );
}
