"use client";

import { copy } from "@/lib/copy";
import { useRef } from "react";
import { figureVar } from "@/lib/figure-palette";
import { DownloadPngButton } from "@/components/download-png";
import { ShareLink } from "@/components/share-link";
import { sharePath } from "@/content/figures";

/**
 * The research-panorama Venn: museology ∩ service design ∩ information
 * design, with this research at the centre.
 *
 * The three fields are drawn as provisional things — soft tints behind
 * dashed outlines, one pastel each — and the intersection is drawn as a
 * settled one: a solid outline and a filled accent-blue interior, the only
 * saturated shape in the figure. That contrast is the argument. The fields
 * are territories the work borrows from; the overlap is where the work
 * actually is.
 *
 * The centre is a real path, not a disc faked over the top: `lensPath`
 * below builds the three-arc curved triangle from the circles themselves,
 * so it stays exact if the geometry is ever retuned.
 *
 * Authored inside an `Aside`, so from `lg` up the whole figure — plate,
 * caption and actions — sits in the margin column beside the paragraph that
 * says what each field lends the work. Below `lg` there is no margin
 * column, and it stacks into the single column in its authored position.
 *
 * Set in Lato, the face the site already uses for everything that labels
 * something rather than says it: captions, sidenotes, buttons — including
 * this figure's own caption, directly underneath. Inter at semibold read as
 * chunky and generic here. `audience-verdict.tsx` stays on Inter because it
 * is a poster that travels on its own, not apparatus inside an article.
 *
 * Every colour is a literal hex rather than a CSS variable: the PNG export
 * serializes this SVG into an isolated document that cannot resolve custom
 * properties. See `lib/svg-png.ts`.
 */
const VIEW = { w: 800, h: 815 };

/** Radius of each field circle, and the centre-to-centre distance between
 *  them — separation slightly under the radius, so every circle very nearly
 *  passes through the other two centres and the shared middle is generous
 *  enough to set two words in. */
const RADIUS = 232;
const SEPARATION = 226;

/** Equilateral, apex down, sitting a little above the frame's middle to
 *  leave the bottom label its room. */
const CIRCUMRADIUS = SEPARATION / Math.sqrt(3);
const CLUSTER = { x: VIEW.w / 2, y: 360 };

/**
 * Barely-there washes: pale and pulled well down in chroma, closer to three
 * greys that remember a hue than to three colours. That is the point —
 * everything saturated in this figure should be the intersection, and the
 * fields only have to be told apart from each other, not noticed. Blue is
 * left out of the three on purpose, since blue is what the middle means.
 */
const FIELDS = [
  {
    key: "museology",
    /** Degrees clockwise from 3 o'clock, in SVG's y-down space. */
    angle: 210,
    tint: "var(--fig-tint-museology)",
    line: "var(--fig-line-museology)",
    labelX: 24,
    labelY: 46,
    anchor: "start",
  },
  {
    key: "serviceDesign",
    angle: 330,
    tint: "var(--fig-tint-service)",
    line: "var(--fig-line-service)",
    labelX: VIEW.w - 24,
    labelY: 46,
    anchor: "end",
  },
  {
    key: "informationDesign",
    angle: 90,
    tint: "var(--fig-tint-information)",
    line: "var(--fig-line-information)",
    labelX: VIEW.w / 2,
    labelY: 782,
    anchor: "middle",
  },
] as const;

/**
 * Two steps down the blue ramp from the fill rather than one. At one step
 * the outline and the interior read as the same flat shape, and the middle
 * lost the drawn, deliberate edge that is half of what separates it from
 * the dashed provisional circles around it.
 */
const CENTER_LINE = figureVar.accentLine;

const DASH = "14 11";

type Point = { x: number; y: number };

function center(angle: number): Point {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CLUSTER.x + CIRCUMRADIUS * Math.cos(radians),
    y: CLUSTER.y + CIRCUMRADIUS * Math.sin(radians),
  };
}

/** The two points where two equal circles cross. */
function crossings(a: Point, b: Point): [Point, Point] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const span = Math.hypot(dx, dy);
  const midX = a.x + dx / 2;
  const midY = a.y + dy / 2;
  const reach = Math.sqrt(RADIUS * RADIUS - (span / 2) * (span / 2));
  const offsetX = (-dy / span) * reach;
  const offsetY = (dx / span) * reach;
  return [
    { x: midX + offsetX, y: midY + offsetY },
    { x: midX - offsetX, y: midY - offsetY },
  ];
}

/** Of two crossings, the one that also falls inside the third circle. */
function innerCrossing(a: Point, b: Point, third: Point): Point {
  const [first, second] = crossings(a, b);
  return Math.hypot(first.x - third.x, first.y - third.y) < RADIUS
    ? first
    : second;
}

/**
 * The three-arc curved triangle every circle shares.
 *
 * Each corner sits on two circles, so the arc joining two corners belongs
 * to the circle they have in common: the corner from A∩B and the corner
 * from A∩C are both on A, and so on. All three arcs are minor and run
 * clockwise, which holds for any equal-radius triangle arranged like this
 * one — hence the constant `0 1` flags rather than computed ones.
 */
function lensPath(a: Point, b: Point, c: Point): string {
  const onA = innerCrossing(a, b, c);
  const onB = innerCrossing(b, c, a);
  const onC = innerCrossing(a, c, b);

  const arc = (to: Point) =>
    `A ${RADIUS} ${RADIUS} 0 0 1 ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;

  return [
    `M ${onB.x.toFixed(2)} ${onB.y.toFixed(2)}`,
    arc(onC),
    arc(onA),
    arc(onB),
    "Z",
  ].join(" ");
}

export function PanoramaVenn() {
  const t = copy("Panorama");
  const svgRef = useRef<SVGSVGElement>(null);

  const centres = FIELDS.map((field) => center(field.angle));
  const [museology, serviceDesign, informationDesign] = centres;
  const lens = lensPath(museology, serviceDesign, informationDesign);

  return (
    /* `max-w-xs` is the width this has in the margin column, held onto
       once the digest stacks to one column. The figure was drawn for the
       sideline and reads as a plate there; run full-bleed it becomes the
       loudest thing on the page. */
    <figure className="my-8 max-w-xs lg:max-w-none">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={t("vennAlt")}
        className="w-full"
        fontFamily="var(--font-lato), sans-serif"
      >
        {/* An explicit ground, not the page showing through — but one that
            turns over with the theme, so the figure is a plate on the page
            rather than a lit rectangle in the middle of the dark one. The
            exported PNG stays the light print; see `lib/svg-png.ts`. */}
        <rect
          x="0"
          y="0"
          width={VIEW.w}
          height={VIEW.h}
          fill={figureVar.card}
        />

        {FIELDS.map((field, index) => (
          <circle
            key={field.key}
            cx={centres[index].x}
            cy={centres[index].y}
            r={RADIUS}
            fill={field.tint}
            fillOpacity="0.72"
            stroke={field.line}
            strokeWidth="2.5"
            strokeDasharray={DASH}
          />
        ))}

        <path
          d={lens}
          fill={figureVar.accent}
          stroke={CENTER_LINE}
          strokeWidth="3"
        />

        {FIELDS.map((field) => (
          <text
            key={`${field.key}-label`}
            x={field.labelX}
            y={field.labelY}
            textAnchor={field.anchor}
            fontSize="28"
            fill={figureVar.foreground}
          >
            {t(`field_${field.key}`)}
          </text>
        ))}

        {/* White, because it is set on the one saturated shape in the
            figure. */}
        <text
          x={CLUSTER.x}
          y="362"
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          fill={figureVar.card}
        >
          <tspan x={CLUSTER.x} dy="0">
            {t("centerLine1")}
          </tspan>
          <tspan x={CLUSTER.x} dy="40">
            {t("centerLine2")}
          </tspan>
        </text>
      </svg>

      <figcaption className="font-lato mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        {t("vennCaption")}
      </figcaption>

      {/* One row now that both are flat: the reason these were stacked was
          that from `lg` up this figure sits in the margin column, at roughly
          three quarters of the reading measure, and two raised plates on one
          row wrapped raggedly there. Two underlined labels fit. `flex-wrap`
          keeps the narrow case honest. */}
      <div className="mt-4 flex flex-row flex-wrap items-center justify-start gap-2 text-left">
        <DownloadPngButton
          svgRef={svgRef}
          filename="panorama-a-servico-do-museu.png"
          width={VIEW.w}
          height={VIEW.h}
          namespace="Panorama"
        />
        <ShareLink
          labelKey="shareFigure"
          variant="ghost"
          size="sm"
          path={sharePath("panorama")}
        />
      </div>
    </figure>
  );
}
