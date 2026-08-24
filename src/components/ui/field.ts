/*
 * Fields read as pressed in by one soft line rather than by a heavy bevel:
 * a hairline border does the edge, a 1px inset top shadow at low alpha does
 * the depth. Two different jobs, two different properties — the border
 * alone would look flat, and the shadow alone would have no crisp edge to
 * stop at.
 */
const FIELD_BASE =
  "font-lato w-full rounded-lg border border-black/8 bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 " +
  "shadow-[inset_0_1px_1px_rgb(0_0_0_/_0.05)] " +
  "transition-[box-shadow,background-color] duration-150 ease-out " +
  "focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent)] " +
  "dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100";

export const FIELD_CLASS = FIELD_BASE;
export const FIELD_AREA_CLASS = `${FIELD_BASE} py-3`;
