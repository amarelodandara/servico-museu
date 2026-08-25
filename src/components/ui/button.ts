/*
 * `primary`, `secondary` and `tertiary` are the raised tier — controls that
 * sit on top of the page surface rather than flush with it (`RAISED_BASE`
 * below). Reach for those. `outline` is the one flat original left, for the
 * place where a control genuinely is part of the surface it sits on: the
 * document pile's arrows, inside the image.
 *
 * `ghost` is flat too, and it is for a control that should not read as a
 * button at all — the download/share pair beside a figure, where two raised
 * plates in a row compete with the drawing they belong to. Colour and an
 * underline are the whole control.
 */
type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost";
type ButtonSize = "sm" | "md";

const BASE_STATIC =
  "font-lato inline-block rounded-lg text-sm " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

/*
 * The flat variant animates background/border/color on hover, plus a press
 * scale from PRESS below — and it names `scale`, not `transform`, because
 * `active:scale-*` emits the individual `scale` property and a transition
 * naming `transform` does not cover it. Raised variants own their movement
 * themselves (RAISED_BASE, translateY + the shadow crossfade) so they carry
 * their own transition instead of this one — one CSS property, one utility
 * class claiming it, no same-layer conflict between two `transition-*`
 * utilities on the same element.
 */
const FLAT_TRANSITION =
  "transition-[background-color,border-color,color,text-decoration-color,scale] duration-150 ease-out";

/*
 * Press recoil for the flat variant. Held apart from BASE_STATIC because the
 * raised ones drive `transform` themselves — they translate as well as
 * scale — and two sources writing the same property would leave the winner
 * to stylesheet order rather than intent.
 */
const PRESS = "active:scale-[0.97] motion-reduce:active:scale-100";

/*
 * A dismissal, not an action — the X on a card, the close on a panel.
 *
 * Deliberately outside the variant tiers rather than one of them. Every
 * raised variant announces itself: a plate rises, a shadow crossfades, the
 * control lifts a pixel. That is right for something being offered and
 * wrong for the one control whose whole job is to make the offer go away,
 * which should sit below the things around it and only come up under the
 * pointer. Low contrast at rest, simply darker on hover.
 */
export const QUIET_ICON =
  "rounded-full p-2 text-neutral-500 " +
  "transition-colors duration-150 ease-out " +
  "hoverable:text-neutral-900 dark:hoverable:text-neutral-100 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const SIZE = {
  sm: "px-3 py-1",
  md: "px-4 py-2",
} satisfies Record<ButtonSize, string>;

/** The raised variants own their own press transform; the flat ones take PRESS. */
const RAISED: ReadonlySet<ButtonVariant> = new Set([
  "primary",
  "secondary",
  "tertiary",
]);

/*
 * `ghost` skips SIZE's horizontal padding and keeps only the vertical.
 *
 * A tier that reads as text has to *start* where text starts: with `px-3`
 * on it, the first control in a row sat three units in from the figure it
 * belongs to, and no amount of `justify-start` on the container could pull
 * it flush — the gap was inside the button. The vertical padding stays,
 * because a tap target still has to be worth aiming at.
 */
const FLUSH_SIZE = {
  sm: "py-1",
  md: "py-2",
} satisfies Record<ButtonSize, string>;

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

/*
 * No plate, no shadow, no lift: the resting state is muted text under a
 * still more muted rule, and interaction brings both up — the text to the
 * body colour, the rule to the accent. Both properties are already in
 * FLAT_TRANSITION, so this adds no second `transition-*` to race with it.
 */
const GHOST_LINK =
  "bg-transparent underline underline-offset-4 " +
  "text-neutral-600 decoration-neutral-400 " +
  "dark:text-neutral-400 dark:decoration-neutral-600 " +
  "hoverable:text-[var(--foreground)] hoverable:decoration-[var(--accent)] " +
  "focus-visible:text-[var(--foreground)] focus-visible:decoration-[var(--accent)]";

function variantClass(variant: ButtonVariant): string {
  switch (variant) {
    case "primary":
      return `${RAISED_BASE} ${RAISE_CROSSFADE} ${GRAIN_FILL} font-medium`;
    case "secondary":
      return `${RAISED_BASE} ${RAISE_CROSSFADE} ${PLATE_FILL}`;
    case "tertiary":
      /* Flat text until hovered, then it comes up to the resting step —
         FLUSH overrides the raised tier's rest state. */
      return `${RAISED_BASE} ${FLUSH} text-[var(--foreground)]`;
    case "outline":
      return (
        FLAT_TRANSITION +
        " border border-black/8 hover:bg-neutral-100" +
        " dark:border-white/10 dark:hover:bg-neutral-800"
      );
    case "ghost":
      return `${FLAT_TRANSITION} ${GHOST_LINK}`;
  }
}

export function buttonClass({
  variant,
  size = "md",
  className = "",
}: {
  variant: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  const raised = RAISED.has(variant);
  return [
    BASE_STATIC,
    raised ? "" : PRESS,
    variant === "ghost" ? FLUSH_SIZE[size] : SIZE[size],
    variantClass(variant),
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
