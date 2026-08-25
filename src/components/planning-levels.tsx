import { copy } from "@/lib/copy";

/**
 * Coded rebuild of TCC Figura 2 — "Esquematização dos três níveis de
 * planejamento": strategic (what should be done), tactical (how), and
 * operational (the steps to do it).
 *
 * A line drawing. No plate, no fills, no washes — every shape is an outline
 * and the page shows through, which is why this is the one figure on the
 * site that is *not* pinned to a white ground: with nothing filled there is
 * nothing that needs white behind it, so it can take the page's own colours
 * and turn over with the theme like the text around it. The Venn and the
 * audience card stay literal because they are filled, and because they
 * leave the site as PNGs.
 *
 * Dashes are spent on one thing only: the connector. That is the argument.
 * Museums have the strategic level — the sector says what should be done,
 * and says it well. What is missing is the tactical and the operational:
 * how, and by what steps. So the strategic row's line arrives, and the
 * other two trail off. Every box is drawn solid, because all three levels
 * are real things; it is the reaching between them that is not there.
 *
 * Two colours and no more, for the reason the Venn gives for leaving blue
 * out of its three fields: everything saturated here should be the level
 * that is working. The rest is the page's own muted ink.
 *
 * It was three coloured chips in HTML — black, yellow and pink from IBRAM's
 * own coding — which said the three levels differ in kind rather than that
 * two of them are missing, and shared nothing with the figures around it.
 */
const VIEW = { w: 800, h: 400 };

/** Row geometry: three bands down the figure, and the columns they share. */
const ROW = { height: 78, gap: 30, top: 44 };
const CHIP = { x: 45, width: 200 };
const BOX = { x: 315, width: 440 };

/** Where the connector runs, between the chip's right edge and the box's left. */
const LINK = { from: CHIP.x + CHIP.width, to: BOX.x };

/** Same dash as the Venn's provisional circles, so "sketched" reads the same. */
const DASH = "14 11";

/**
 * One weight for every stroke. The figure used to carry two — a heavier one
 * on the settled row — which read as the blue row being nearer rather than
 * more certain, and with the fills gone there is nothing left for weight to
 * mean.
 */
const STROKE = "2";

/** `settled` is the one level the sector actually has. */
const LEVELS = [
  { key: "strategic", settled: true },
  { key: "tactical", settled: false },
  { key: "operational", settled: false },
] as const;

export function PlanningLevels() {
  const t = copy("PlanningLevels");

  return (
    <figure className="my-8">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={t("alt")}
        className="w-full"
        fontFamily="var(--font-lato), sans-serif"
      >
        {LEVELS.map((level, index) => {
          const top = ROW.top + index * (ROW.height + ROW.gap);
          const middle = top + ROW.height / 2;
          /* `currentColor` for the muted rows rather than a literal: the
             figure has no ground of its own, so its ink has to be the
             page's, at the weight a caption would take. */
          const stroke = level.settled ? "var(--accent)" : "currentColor";
          const opacity = level.settled ? "1" : "0.45";

          return (
            <g key={level.key} stroke={stroke} strokeOpacity={opacity}>
              <rect
                x={CHIP.x}
                y={top}
                width={CHIP.width}
                height={ROW.height}
                rx="6"
                fill="none"
                strokeWidth={STROKE}
              />
              <text
                x={CHIP.x + CHIP.width / 2}
                y={middle + 8}
                textAnchor="middle"
                fontSize="25"
                stroke="none"
                fill={stroke}
                fillOpacity={opacity}
              >
                {t(`${level.key}Label`)}
              </text>

              {/* The one dashed thing, and the whole argument: a line that
                  arrives, then two that trail off. */}
              <line
                x1={LINK.from}
                y1={middle}
                x2={LINK.to}
                y2={middle}
                strokeWidth={STROKE}
                strokeDasharray={level.settled ? undefined : DASH}
              />
              <rect
                x={BOX.x}
                y={top}
                width={BOX.width}
                height={ROW.height}
                rx="6"
                fill="none"
                strokeWidth={STROKE}
              />
              <text
                x={BOX.x + 26}
                y={middle + 8}
                fontSize="23"
                stroke="none"
                fill="currentColor"
                fillOpacity={level.settled ? "0.85" : "0.55"}
              >
                {t(`${level.key}Description`)}
              </text>

              {/* Last, and that ordering is the whole fix. The dot sits
                  centred on the box's left edge, so it has to be painted
                  *after* the box or the box's own outline is drawn straight
                  through the middle of it — which is what a filled dot
                  drawn earlier still looked like. The page's background
                  rather than white: this figure has no plate and turns over
                  with the theme, and by the time a reader reaches it the
                  page wash has settled to its end colour. */}
              <circle
                cx={LINK.to}
                cy={middle}
                r="6"
                fill="var(--background-end)"
                strokeWidth={STROKE}
              />
            </g>
          );
        })}
      </svg>

      <figcaption className="font-lato mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        {t("caption")} <span className="text-neutral-400">{t("source")}</span>
      </figcaption>
    </figure>
  );
}
