/*
 * The open/close entrance transition every overlay on the site uses. Each
 * consumer keeps its own `useState<boolean>` and stamps `data-open={open}`
 * on the element itself — this only supplies the class string that reacts
 * to that attribute. Two mechanisms make the "even mounted, invisible until
 * opened" trick work:
 *
 *   - `data-[open=false]:hidden` — instead of the element unmounting,
 *     `display:none` kicks in only once closed. `transition-discrete`
 *     (transition-behavior: allow-discrete) is what lets `display` itself
 *     take part in the transition rather than snapping instantly.
 *   - `starting:data-[open=true]:opacity-0` — the `@starting-style` state:
 *     what the element looks like for one frame the instant it goes from
 *     `display:none` to visible, so opening plays as a fade/scale-in
 *     instead of popping straight to its rest state.
 *
 * `motion-reduce:` pins scale/translate to identity in both the closed and
 * starting states — movement is suppressed under reduced motion, the
 * opacity crossfade still happens.
 */

export const OVERLAY_SCRIM =
  "opacity-100 " +
  "transition-[opacity,display] duration-200 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:duration-150 " +
  "starting:data-[open=true]:opacity-0";

export const OVERLAY_PANEL =
  "opacity-100 scale-100 " +
  "transition-[opacity,transform,display] duration-200 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:scale-[0.96] data-[open=false]:duration-150 " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:scale-[0.96] " +
  "motion-reduce:data-[open=false]:scale-100 motion-reduce:starting:data-[open=true]:scale-100";

/** Reads `--popover-origin` (set inline per instance) for its scale-in anchor; falls back to `center`. */
export const OVERLAY_POPOVER =
  "opacity-100 scale-100 [transform-origin:var(--popover-origin,center)] " +
  "transition-[opacity,transform,display] duration-150 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:scale-[0.97] data-[open=false]:duration-[120ms] " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:scale-[0.97] " +
  "motion-reduce:data-[open=false]:scale-100 motion-reduce:starting:data-[open=true]:scale-100";

/** Slides down from the top edge — the page-wide banner counterpart to OVERLAY_SHEET. */
export const OVERLAY_BANNER =
  "opacity-100 translate-y-0 " +
  "transition-[opacity,transform,display] duration-[400ms] ease-drawer transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:-translate-y-full data-[open=false]:duration-200 " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:-translate-y-full " +
  "motion-reduce:data-[open=false]:translate-y-0 motion-reduce:starting:data-[open=true]:translate-y-0";

export const OVERLAY_SHEET =
  "opacity-100 translate-y-0 " +
  "transition-[opacity,transform,display] duration-[250ms] ease-drawer transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:translate-y-full data-[open=false]:duration-200 " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:translate-y-full " +
  "motion-reduce:data-[open=false]:translate-y-0 motion-reduce:starting:data-[open=true]:translate-y-0";
