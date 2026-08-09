/*
 * `primary` and `secondary` are the raised tier — controls that sit on top
 * of the page surface rather than flush with it (`RAISED_BASE` below).
 * Reach for those. The appearance-named three below them are the flat
 * originals, kept for the places where a control genuinely is part of the
 * surface: inline links, list rows, chrome inside a card.
 */
export type ButtonVariant =
  "primary" | "secondary" | "tertiary" | "solid" | "outline" | "quiet";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonSurface = "page" | "light";

const BASE_STATIC =
  "font-lato inline-block rounded-lg text-sm " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

/*
 * Flat variants (solid/outline/quiet) animate background/border/color on
 * hover, plus a press scale from PRESS below. Raised variants own `transform`
 * themselves (RAISED_BASE, translateY + the shadow crossfade) so they carry
 * their own transition instead of this one — one CSS property, one utility
 * class claiming it, no same-layer conflict between two `transition-*`
 * utilities on the same element.
 */
const FLAT_TRANSITION =
  "transition-[background-color,border-color,color,text-decoration-color,transform] duration-150 ease-out";

/*
 * Press recoil for the flat variants. Held apart from BASE_STATIC because the
 * raised ones drive `transform` themselves — they translate as well as
 * scale — and two sources writing the same property would leave the winner
 * to stylesheet order rather than intent.
 */
const PRESS = "active:scale-[0.97] motion-reduce:active:scale-100";

export const INTERACTION = `${BASE_STATIC} ${FLAT_TRANSITION} ${PRESS}`;

const SIZE: Record<ButtonSize, string> = {
  sm: "px-3 py-1",
  md: "px-4 py-2",
  lg: "px-5 py-2",
};

/** The raised variants own their own press transform; the flat ones take PRESS. */
const RAISED: ReadonlySet<ButtonVariant> = new Set([
  "primary",
  "secondary",
  "tertiary",
]);

/*
 * Two stacked pseudo-elements crossfade the shadow instead of transitioning
 * `box-shadow` directly (which snaps rather than eases): `before` carries the
 * resting shadow, `after` carries the hover-elevated one at opacity 0, and
 * each state just flips an opacity. `hoverable:` (defined in globals.css) is
 * `@media (hover: hover) and (pointer: fine)` — Tailwind's plain `hover:` is
 * unconditional `:hover`, which would stick the raised look on after a tap
 * on touch devices.
 *
 * Deliberately self-contained rather than sharing hover/focus/active shadow
 * utilities with a second "crossfade" string applied alongside it elsewhere:
 * two utility classes writing the same property on the same variant race on
 * Tailwind's internal generation order, not on anything in this file. One
 * emitter per property per element, always.
 */
const RAISED_BASE =
  "relative isolate translate-y-0 transition-transform duration-200 ease-out " +
  "before:content-[''] before:absolute before:inset-0 before:z-[-1] before:rounded-[inherit] before:pointer-events-none before:shadow-[var(--shadow-high)] before:transition-opacity before:duration-200 before:ease-out " +
  "after:content-[''] after:absolute after:inset-0 after:z-[-1] after:rounded-[inherit] after:pointer-events-none after:shadow-[var(--shadow-high-hover)] after:opacity-0 after:transition-opacity after:duration-200 after:ease-out " +
  "active:translate-y-0 active:scale-[0.97] active:duration-[120ms] " +
  "disabled:translate-y-0 disabled:scale-100 disabled:before:opacity-100 disabled:after:opacity-0 " +
  "aria-disabled:translate-y-0 aria-disabled:scale-100 aria-disabled:before:opacity-100 aria-disabled:after:opacity-0 " +
  "motion-reduce:transition-none motion-reduce:before:transition-none motion-reduce:after:transition-none";

/** primary + secondary: rest → lift-and-brighten on hover/focus, dim on press. */
const RAISE_CROSSFADE =
  "hoverable:-translate-y-px hoverable:after:opacity-100 " +
  "focus-visible:-translate-y-px focus-visible:after:opacity-100 " +
  "active:before:opacity-55 active:before:duration-[120ms] active:after:opacity-0 active:after:duration-[120ms]";

/** tertiary: invisible at rest, rises to the plate's *resting* look (not its hover-elevated one) on interaction. */
const FLUSH =
  "bg-transparent before:opacity-0 " +
  "hoverable:bg-[var(--raise-plate)] hoverable:before:opacity-100 hoverable:after:opacity-0 hoverable:-translate-y-px " +
  "focus-visible:bg-[var(--raise-plate)] focus-visible:before:opacity-100 focus-visible:after:opacity-0 focus-visible:-translate-y-px " +
  "active:before:opacity-100 active:before:duration-[120ms]";

/*
 * The grain-textured fill under `primary`: the accent color plus a second,
 * blended layer of the site's grain tile. Two background layers need their
 * own multi-value blend-mode/repeat/size — Tailwind's named `bg-blend-*`
 * etc. only take one value, so those three go in as arbitrary properties.
 */
const GRAIN_FILL =
  "bg-[var(--raise-fill)] " +
  "bg-[linear-gradient(color-mix(in_oklab,var(--raise-fill)_84%,transparent)_0_100%),url(/ui/grain.png)] " +
  "[background-blend-mode:normal,overlay] [background-repeat:no-repeat,repeat] [background-size:auto,64px_64px] " +
  "text-white";

const PLATE_FILL = "bg-[var(--raise-plate)] text-[var(--foreground)]";

function variantClass(variant: ButtonVariant, surface: ButtonSurface): string {
  const dark = surface === "page";

  switch (variant) {
    case "primary":
      return `${RAISED_BASE} ${RAISE_CROSSFADE} ${GRAIN_FILL} font-medium`;
    case "secondary":
      return `${RAISED_BASE} ${RAISE_CROSSFADE} ${PLATE_FILL}`;
    case "tertiary":
      /* Flat text until hovered, then it comes up to the resting step —
         FLUSH overrides the raised tier's rest state. */
      return `${RAISED_BASE} ${FLUSH} text-[var(--foreground)]`;
    case "solid":
      return (
        FLAT_TRANSITION +
        " bg-neutral-900 font-medium text-white hover:bg-neutral-700" +
        (dark
          ? " dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
          : "")
      );
    case "outline":
      return (
        FLAT_TRANSITION +
        " border border-black/8 hover:bg-neutral-100" +
        (dark ? " dark:border-white/10 dark:hover:bg-neutral-800" : "")
      );
    case "quiet":
      return (
        FLAT_TRANSITION +
        " text-neutral-500 underline decoration-neutral-400 underline-offset-4 " +
        "hover:text-neutral-900 hover:decoration-neutral-600" +
        (dark ? " dark:hover:text-neutral-100" : "")
      );
  }
}

export function buttonClass({
  variant = "solid",
  size = "md",
  surface = "page",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  surface?: ButtonSurface;
  className?: string;
} = {}): string {
  const raised = RAISED.has(variant);
  return [
    BASE_STATIC,
    raised ? "" : PRESS,
    SIZE[size],
    variantClass(variant, surface),
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
