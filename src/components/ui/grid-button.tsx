import type { ComponentProps, ReactNode } from "react";
import {
  buttonClass,
  type ButtonSize,
  type ButtonSurface,
  type ButtonVariant,
} from "@/components/ui/button";

/**
 * The survey-grid chrome, on its own. Hairline rules run through whatever it
 * wraps and dissipate outward, an orange crosshair marks the centre on hover,
 * and pressing expands the whole mark. All of it is CSS (`.grid-button` in
 * globals.css) on this wrapper plus one empty span — no state, no client
 * boundary, nothing to hydrate.
 *
 * It's a frame rather than a button because the actions that deserve it
 * aren't all `<button>`s: the digest's primary is a `ScrollLink` anchor, the
 * form's is a submit. Wrap any of them; the child just needs to carry
 * `buttonClass({ press: "out" })` so its press expands with the grid instead
 * of recoiling against it.
 *
 * The frame is `inline-flex` and sized to its child, so the pair hovers and
 * activates as one thing. Anything the layout needs to say about width or
 * alignment goes on the frame, since the child is no longer the flex or grid
 * item its parent sees.
 *
 * Reserve it for a page's real action. The grid reaches ~96px sideways and
 * the crosshair is a genuine flash of colour — put two of these side by side
 * and their grids merge into one field with no primary in it.
 */
export function GridFrame({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={`grid-button ${className}`.trim()}>
      <span aria-hidden className="grid-button-cross" />
      {children}
    </span>
  );
}

type GridButtonProps = Omit<ComponentProps<"button">, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  surface?: ButtonSurface;
  /** Classes for the button itself. */
  className?: string;
  /** Classes for the frame — layout (`w-fit`, `self-start`) belongs here. */
  wrapperClassName?: string;
};

/** `GridFrame` around a real `<button>`, for the common case. */
export function GridButton({
  variant,
  size,
  surface,
  className = "",
  wrapperClassName = "",
  children,
  ...props
}: GridButtonProps) {
  return (
    <GridFrame className={wrapperClassName}>
      <button
        {...props}
        className={buttonClass({
          variant,
          size,
          surface,
          press: "out",
          className,
        })}
      >
        {children}
      </button>
    </GridFrame>
  );
}
