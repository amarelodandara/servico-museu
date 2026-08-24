/*
 * Fields read as pressed in by one soft line rather than by a heavy bevel:
 * a hairline border does the edge, a 1px inset top shadow at low alpha does
 * the depth. Two different jobs, two different properties — the border
 * alone would look flat, and the shadow alone would have no crisp edge to
 * stop at.
 */
const FIELD_BASE =
  "font-lato w-full rounded-lg border bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 " +
  "transition-[box-shadow,border-color,background-color] duration-150 ease-out " +
  "focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent)] " +
  "dark:bg-neutral-900 dark:text-neutral-100";

const FIELD_IDLE =
  "border-black/8 shadow-[inset_0_1px_1px_rgb(0_0_0_/_0.05)] dark:border-white/10";

/*
 * The field answered, and it answered yes. The same two properties that
 * draw the resting state are re-tinted rather than added to: the hairline
 * takes the accent at low alpha, and the inset depth is joined by a soft
 * accent halo outside the edge. Nothing changes size, so the field doesn't
 * jump when a match lands — only its colour warms, which is what a
 * confirmation is allowed to cost.
 */
const FIELD_MATCHED =
  "border-[var(--accent)]/40 " +
  "shadow-[inset_0_1px_1px_rgb(0_0_0_/_0.05),0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)] " +
  "dark:border-[var(--accent)]/50";

export const FIELD_CLASS = `${FIELD_BASE} ${FIELD_IDLE}`;

/** `FIELD_CLASS` for a field whose search came back with a match. */
export const FIELD_MATCHED_CLASS = `${FIELD_BASE} ${FIELD_MATCHED}`;
