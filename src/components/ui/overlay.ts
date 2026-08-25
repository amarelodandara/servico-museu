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
 *
 * Each transition list names `scale` or `translate` rather than `transform`,
 * and that distinction is the whole difference between an overlay that moves
 * and one that only fades. Tailwind's `scale-*` and `translate-*` utilities
 * emit the *individual* `scale` and `translate` CSS properties, not
 * `transform` — a transition that names `transform` covers neither of them.
 * (`transition-transform`, the shorthand the raised buttons use, expands to
 * all four; only the arbitrary lists here have to say it themselves.)
 */

export const OVERLAY_SCRIM =
  "opacity-100 " +
  "transition-[opacity,display] duration-200 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:duration-150 " +
  "starting:data-[open=true]:opacity-0";

export const OVERLAY_PANEL =
  "opacity-100 scale-100 " +
  "transition-[opacity,scale,display] duration-200 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:scale-[0.96] data-[open=false]:duration-150 " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:scale-[0.96] " +
  "motion-reduce:data-[open=false]:scale-100 motion-reduce:starting:data-[open=true]:scale-100";

/** Reads `--popover-origin` (set inline per instance) for its scale-in anchor; falls back to `center`. */
export const OVERLAY_POPOVER =
  "opacity-100 scale-100 [transform-origin:var(--popover-origin,center)] " +
  "transition-[opacity,scale,display] duration-150 ease-out transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:scale-[0.97] data-[open=false]:duration-[120ms] " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:scale-[0.97] " +
  "motion-reduce:data-[open=false]:scale-100 motion-reduce:starting:data-[open=true]:scale-100";

/*
 * The nudge card, arriving at the top of the page and leaving the same way.
 *
 * It was a full-bleed strip and translated by its own height, which was the
 * right move for something flush against the top edge. The card is inset
 * from all four sides now, so a full-height launch reads as the thing being
 * fired in rather than arriving — and it cannot clear the edge anyway,
 * since it rests below the navigation bar. A short travel gives the
 * direction, and the scale and the fade do the arriving.
 *
 * `scale-[0.97]`, not `scale-0`: nothing in the world appears from nothing,
 * and an element that starts at no size reads as materialising rather than
 * approaching.
 *
 * Enter is slower than exit on purpose. This appears unasked-for, so it
 * should settle rather than snap; a dismissal is the reader's own action
 * and wants to feel immediate. 320ms in on the drawer curve, 180ms out on
 * the site's ease-out.
 *
 * `motion-reduce` keeps the crossfade and drops the movement — reduced
 * motion means gentler, not nothing.
 */
export const OVERLAY_BANNER =
  "opacity-100 translate-y-0 scale-100 " +
  "transition-[opacity,translate,scale,display] duration-[320ms] ease-drawer transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:-translate-y-3 data-[open=false]:scale-[0.97] data-[open=false]:duration-[180ms] data-[open=false]:ease-out " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:-translate-y-3 starting:data-[open=true]:scale-[0.97] " +
  "motion-reduce:data-[open=false]:translate-y-0 motion-reduce:data-[open=false]:scale-100 " +
  "motion-reduce:starting:data-[open=true]:translate-y-0 motion-reduce:starting:data-[open=true]:scale-100";

export const OVERLAY_SHEET =
  "opacity-100 translate-y-0 " +
  "transition-[opacity,translate,display] duration-[250ms] ease-drawer transition-discrete " +
  "data-[open=false]:hidden data-[open=false]:opacity-0 data-[open=false]:translate-y-full data-[open=false]:duration-200 " +
  "starting:data-[open=true]:opacity-0 starting:data-[open=true]:translate-y-full " +
  "motion-reduce:data-[open=false]:translate-y-0 motion-reduce:starting:data-[open=true]:translate-y-0";
