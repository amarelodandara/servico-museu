/**
 * Literal hexes for the surfaces that can't read CSS custom properties: the
 * SVG→canvas PNG export (the serialized SVG is an isolated document) and the
 * next/og ImageResponse cards.
 *
 * These were written as a mirror of `--fig-*` tokens in globals.css, but
 * those tokens no longer exist — the OKLCH rebuild (35e8ff3) dropped their
 * definitions and left the usages behind, so this file is now the source
 * rather than a copy of one. `planning-levels.tsx` still reaches for the
 * missing tokens and renders uncoloured because of it.
 */
export const figurePalette = {
  /* The site's own accent and text ink, not figure colours — the audience
     card is set in the interface palette rather than the museum-figure one,
     and needs them as literals for the same reason as everything else here. */
  accent: "#2170ca",
  foreground: "#171d25",

  pink: "#e0559d",
  yellow: "#c2930f",
  ink: "#3d3a35",
  magenta: "#a8156b",
  surface: "#F2F6F7",
  card: "#ffffff",
} as const;
