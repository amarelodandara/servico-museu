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
export type FigureColors = {
  accent: string;
  accentLine: string;
  foreground: string;
  card: string;
  surface: string;
  tint: { museology: string; serviceDesign: string; informationDesign: string };
  line: { museology: string; serviceDesign: string; informationDesign: string };
};

/** On the page: the properties, so the figures turn over with the theme. */
export const figureVar: FigureColors = {
  accent: "var(--fig-accent)",
  accentLine: "var(--fig-accent-line)",
  foreground: "var(--fig-ink)",
  card: "var(--fig-plate)",
  surface: "var(--fig-plate)",
  tint: {
    museology: "var(--fig-tint-museology)",
    serviceDesign: "var(--fig-tint-service)",
    informationDesign: "var(--fig-tint-information)",
  },
  line: {
    museology: "var(--fig-line-museology)",
    serviceDesign: "var(--fig-line-service)",
    informationDesign: "var(--fig-line-information)",
  },
};

/**
 * The same palette resolved to its light values, for the link-preview
 * cards. Those render outside any document — there is nothing for a
 * property to resolve against — and a preview should be the print anyway,
 * the same way an exported PNG is.
 *
 * Kept in step with the `--fig-*` light block in `globals.css` by hand.
 */
export const figureLight: FigureColors = {
  accent: "#2170ca",
  accentLine: "#10437e",
  foreground: "#171d25",
  card: "#ffffff",
  surface: "#ffffff",
  tint: {
    museology: "#f5ebef",
    serviceDesign: "#f4f0e6",
    informationDesign: "#eceaf2",
  },
  line: {
    museology: "#c9aeb8",
    serviceDesign: "#c3b9a0",
    informationDesign: "#afa9be",
  },
};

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
