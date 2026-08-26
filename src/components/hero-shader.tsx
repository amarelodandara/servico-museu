"use client";

/* oxlint-disable anti-slop/no-shape-in-symbol-names --
   `shape` is Paper Shaders' own prop on GrainGradient, naming which
   pattern it draws. Not a symbol this codebase gets to rename. */
import { useState, type PointerEvent } from "react";
import { GrainGradient } from "@paper-design/shaders-react";
import { FramedArtwork } from "@/components/contributors";
import { copy } from "@/lib/copy";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";

/**
 * The canvas the shader was composed on in the Paper builder. It defines
 * both the shader's world and the frame's aspect ratio, so the artwork
 * decides its own proportions and nothing gets cropped to fit a box.
 */
const WORLD = { width: 1280, height: 720 };

/** The wave's rate, running and stopped. */
const SPEED = { running: 0.5, held: 0 };

/**
 * The stop is springed rather than switched. Cutting `speed` to 0 on the
 * hover event halts the wave mid-stride, which reads as a dropped frame;
 * easing it down lets the motion carry its own weight into the stop, so the
 * wave settles the way something with mass does. Low stiffness and heavy
 * damping on purpose — this should feel like a wave being calmed, not
 * caught.
 */
const SETTLE = { stiffness: 55, damping: 22, mass: 1 };

/**
 * The digest's opening plate: a grain-gradient shader in the same recessed
 * frame as the contributor portraits.
 *
 * Colour, shape and the feel knobs come from the Paper builder and should be
 * edited there, then pasted back. Grain is a first-class uniform (`noise`),
 * not an overlay, so unlike the contributor portraits' grain tile it's part
 * of the image rather than a layer laid on top — which is why the frame's
 * own film layer is switched off.
 *
 * The wave runs on its own and stops under the pointer. Nothing else
 * responds: the composition never pans or scales, so what the reader looks
 * at while it's held is exactly the composition that was tuned. Stopping is
 * the whole interaction — it hands the image over to be read instead of
 * asking to be played with.
 *
 * `prefers-reduced-motion` holds it stopped, and the control in the corner
 * of the frame can hold it stopped too. That control is not decoration: the
 * wave runs indefinitely beside text somebody is trying to read, and
 * stopping it was a hover interaction — which is no interaction at all on a
 * touch screen or from a keyboard. See `held` below for how the two
 * mechanisms compose.
 */
export function HeroShader() {
  const t = copy("Digest");
  const reduceMotion = useReducedMotion();
  const springSpeed = useSpring(SPEED.running, SETTLE);

  /*
   * `null` means "no opinion yet — follow the system preference", which is
   * why this is not a plain boolean. A reader who has asked their OS for
   * reduced motion arrives with the wave already stopped and the control
   * already reading "resume"; pressing it starts the wave, because an
   * explicit press is a request that outranks a standing preference. A
   * reader with no such preference arrives running and can stop it. One
   * control, honest in both directions.
   */
  const [pausedByReader, setPausedByReader] = useState<boolean | null>(null);
  const held = pausedByReader ?? Boolean(reduceMotion);

  /*
   * The shader takes a plain number, not a motion value, so the spring's
   * output has to cross back into React state to reach it. Committing every
   * spring frame would re-render this subtree at 60fps; rounding to two
   * decimals first means a render only happens when the value changes at
   * the precision the shader can act on, collapsing most frames into none.
   */
  const [speed, setSpeed] = useState(SPEED.running);
  useMotionValueEvent(springSpeed, "change", (value) => {
    const next = Math.round(value * 100) / 100;
    setSpeed((prev) => (prev === next ? prev : next));
  });

  /*
   * Pointer events only, and only from a device that can hover. On a touch
   * screen a tap registers as the pointer entering and stops the wave,
   * while whether and when it is reported as leaving is up to the browser
   * — commonly not until the reader touches somewhere else, so the wave
   * could stay stopped for the rest of the visit. There is no hover on a
   * touch screen, and stopping is a hover interaction: nothing to stop.
   */
  const hold = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || held) return;
    springSpeed.set(SPEED.held);
  };
  const resume = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || held) return;
    springSpeed.set(SPEED.running);
  };

  /* The spring is set here as well as read below, so that starting again
     eases up the way stopping eases down — the wave should not snap back
     to full rate the instant the control is pressed. */
  const togglePause = () => {
    const next = !held;
    setPausedByReader(next);
    springSpeed.set(next ? SPEED.held : SPEED.running);
  };

  return (
    /*
     * The portrait frame, reused verbatim — the recess is the same one the
     * contributor photographs sit in, just at the artwork's proportions.
     *
     * The box takes its ratio from the shader (WORLD), not the other way
     * round: the plate that was here before this existed was a 3:2
     * placeholder, and holding the shader to it would crop the composition.
     */
    /* The positioning context for the pause control, and the frame's own
       width moved up onto it — so the control can be pinned to the corner
       of the artwork rather than to the corner of the column it is centred
       in. */
    <div className="relative mx-auto w-11/12">
      {/* `role="presentation"` and hidden from assistive tech: the plate
          carries no information — it is a tuned composition, not a picture
          of anything — so a reader using a screen reader was getting either
          silence or an announced empty element depending on which one.
          Marked decorative, it is skipped deliberately rather than by
          accident.

          It wraps the artwork alone. The control below sits outside it: a
          pause button inside an `aria-hidden` subtree is a pause button
          that does not exist for exactly the readers it was added for. */}
      <div
        role="presentation"
        aria-hidden
        onPointerEnter={hold}
        onPointerLeave={resume}
      >
        <FramedArtwork
          className="w-full"
          style={{ aspectRatio: `${WORLD.width} / ${WORLD.height}` }}
          grain={false}
        >
          {/*
          Every value here is as tuned in the builder and stays fixed —
          `speed` is the only thing the reader touches.

          `worldWidth`/`worldHeight` are what keep the framing honest.
          Without them the pattern is drawn in pixel space, so a wider
          element shows *more* of the field rather than the same composition
          larger, and the framing would drift with the reading column's
          width. Pinning the world to the builder's canvas and fitting it
          means the element can be any size and still show the whole thing,
          at the proportions it was composed at.
        */}
          <GrainGradient
            width="100%"
            height="100%"
            fit="contain"
            worldWidth={WORLD.width}
            worldHeight={WORLD.height}
            colorBack="#d8e0e4"
            colors={["#0c78c6", "#beae60", "#d7cbc6"]}
            shape="wave"
            softness={0.59}
            intensity={0.37}
            noise={0.22}
            offsetX={-0.06}
            speed={held ? SPEED.held : speed}
          />
        </FramedArtwork>
      </div>

      {/*
        Always drawn, never hidden until hover. A control that only appears
        under a pointer is not available to the reader who most needs it —
        the one on a phone, where the hover stop does not exist at all. So
        it rests quiet and low-contrast, and comes up to full under the
        pointer or the focus ring.

        The plate behind it is translucent rather than the page colour: it
        sits over a composition whose colours it cannot know, and a solid
        chip would punch a hole in the artwork.
      */}
      <button
        type="button"
        onClick={togglePause}
        aria-label={held ? t("artworkResume") : t("artworkPause")}
        title={held ? t("artworkResume") : t("artworkPause")}
        className={
          "absolute right-3 bottom-3 rounded-full p-2 " +
          "bg-[var(--raise-plate)]/70 text-neutral-700 opacity-60 backdrop-blur-[2px] " +
          "shadow-[var(--shadow-hairline)] " +
          "transition-[opacity,background-color] duration-150 ease-out " +
          "hoverable:bg-[var(--raise-plate)]/90 hoverable:opacity-100 " +
          "focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] " +
          "dark:text-neutral-100"
        }
      >
        <svg
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          {held ? (
            <path d="M4.5 2.5 L13 8 L4.5 13.5 Z" />
          ) : (
            <>
              <rect x="4" y="3" width="3" height="10" rx="1" />
              <rect x="9" y="3" width="3" height="10" rx="1" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
