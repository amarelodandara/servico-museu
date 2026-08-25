import { copy } from "@/lib/copy";
import { figurePalette } from "@/lib/figure-palette";

/**
 * Coded rebuild of TCC Figura 2 — "Esquematização dos três níveis de
 * planejamento": strategic (what should be done), tactical (how), and
 * operational (the steps to do it).
 *
 * Drawn in the same grammar as `panorama-venn.tsx`, because they sit in the
 * same article and a reader should not have to learn two visual languages
 * to read one digest. Settled things get a solid outline and a filled
 * accent-blue interior; provisional things get a pale wash behind a dashed
 * outline. There the settled thing was the intersection; here it is the
 * strategic level.
 *
 * That is the argument. Museums have the strategic level — the sector says
 * what should be done, and says it well. What is missing is the tactical
 * and operational: how, and by what steps. So the first row is drawn as a
 * thing that exists and the other two as things that are still sketched,
 * and the connector to each says the same — a line that arrives, then two
 * that trail off.
 *
 * Two colours and no more, per the same reasoning the Venn gives for
 * leaving blue out of its three fields: everything saturated in this figure
 * should be the level that is working. The rest is grey.
 *
 * It was three coloured chips in HTML — black, yellow and pink from IBRAM's
 * own coding — which said the three levels are different in kind rather
 * than that two of them are missing, and shared nothing with the figures
 * around it.
 *
 * Every colour is a literal hex rather than a CSS variable, matching the
 * other figures: white in both themes, because the tints are mixed for
 * white and the labels are near-black. See `lib/figure-palette.ts`.
 */
const VIEW = { w: 800, h: 430 };

/** Row geometry: three bands down the plate, and the columns they share. */
const ROW = { height: 84, gap: 34, top: 55 };
const CHIP = { x: 45, width: 200 };
const BOX = { x: 315, width: 440 };

/** Where the connector runs, between the chip's right edge and the box's left. */
const LINK = { from: CHIP.x + CHIP.width, to: BOX.x };

/** Same dash as the Venn's provisional circles, so "sketched" reads the same. */
const DASH = "14 11";

/**
 * Two steps down the blue ramp from the fill, exactly as the Venn's centre
 * does it: at one step the outline and the interior read as one flat shape.
 */
const ACCENT_LINE = "#10437e";

/** The provisional pair — a wash and a line, both pulled well down. */
const GHOST_FILL = "#EFF2F4";
const GHOST_LINE = "#B5BDC8";

/** Description text, a step quieter than the level it belongs to. */
const MUTED_INK = "#606771";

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
        <rect
          x="0"
          y="0"
          width={VIEW.w}
          height={VIEW.h}
          fill={figurePalette.card}
        />

        {LEVELS.map((level, index) => {
          const top = ROW.top + index * (ROW.height + ROW.gap);
          const middle = top + ROW.height / 2;
          const line = level.settled ? ACCENT_LINE : GHOST_LINE;
          const dash = level.settled ? undefined : DASH;
          const weight = level.settled ? "2.5" : "2";

          return (
            <g key={level.key}>
              {/* The level's name. Filled on the one that exists, washed on
                  the two that do not. */}
              <rect
                x={CHIP.x}
                y={top}
                width={CHIP.width}
                height={ROW.height}
                rx="6"
                fill={level.settled ? figurePalette.accent : GHOST_FILL}
                fillOpacity={level.settled ? "1" : "0.72"}
                stroke={line}
                strokeWidth={weight}
                strokeDasharray={dash}
              />
              <text
                x={CHIP.x + CHIP.width / 2}
                y={middle + 9}
                textAnchor="middle"
                fontSize="26"
                fontWeight="700"
                fill={level.settled ? figurePalette.card : figurePalette.foreground}
              >
                {t(`${level.key}Label`)}
              </text>

              {/* A line that arrives, or one that trails off. */}
              <line
                x1={LINK.from}
                y1={middle}
                x2={LINK.to}
                y2={middle}
                stroke={line}
                strokeWidth={weight}
                strokeDasharray={dash}
              />
              <circle
                cx={LINK.to}
                cy={middle}
                r="7"
                fill={level.settled ? figurePalette.accent : figurePalette.card}
                stroke={line}
                strokeWidth={weight}
              />

              {/* What the level is for. Outlined rather than filled even on
                  the settled row: the claim is the level, and a second
                  filled shape on the same line would split it in two. */}
              <rect
                x={BOX.x}
                y={top}
                width={BOX.width}
                height={ROW.height}
                rx="6"
                fill={level.settled ? figurePalette.card : GHOST_FILL}
                fillOpacity={level.settled ? "1" : "0.72"}
                stroke={line}
                strokeWidth={weight}
                strokeDasharray={dash}
              />
              <text
                x={BOX.x + 26}
                y={middle + 8}
                fontSize="24"
                fill={level.settled ? figurePalette.foreground : MUTED_INK}
              >
                {t(`${level.key}Description`)}
              </text>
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
