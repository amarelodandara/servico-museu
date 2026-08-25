/**
 * The figure colours, as CSS custom properties and as the literal hexes
 * behind them.
 *
 * Two surfaces cannot read custom properties and need the literals: the
 * `next/og` ImageResponse cards, which render outside the document
 * entirely, and — historically — the SVG→canvas PNG export. The export now
 * resolves the properties itself against a forced-light context, so the
 * file that leaves the site is the light print whichever theme the reader
 * is in; see `lib/svg-png.ts`.
 *
 * `figureVar` is what the on-page figures use. `figurePalette` is the light
 * value of each, for the surfaces that have no document to ask.
 */
export const figureVar = {
  accent: "var(--fig-accent)",
  accentLine: "var(--fig-accent-line)",
  foreground: "var(--fig-ink)",
  card: "var(--fig-plate)",
  surface: "var(--fig-plate)",
} as const;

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
