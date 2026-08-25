import { copy } from "@/lib/copy";
import { figurePalette } from "@/lib/figure-palette";

/**
 * Coded rebuild of TCC Figura 2 — "Esquematização dos três níveis de
 * planejamento". Reproduces the source's structure: a colored label chip
 * connected by a line-and-dot to an outlined description box, one row per
 * level, keeping the IBRAM black/yellow/pink coding.
 *
 * The coding is the one thing this figure exists to say, so it comes from
 * `figurePalette` as literals rather than from theme tokens. It used to
 * reach for `--fig-*` custom properties that the OKLCH rebuild deleted,
 * which left every fill transparent, every connector invisible and every
 * outline at the body colour — three levels drawn identically.
 *
 * Literals mean this is a light figure on a dark page, the same trade the
 * Venn and the audience card already make: the drawing is a drawing, and it
 * has to be the same picture whichever way the page is turned.
 */
/*
 * `label` is the chip's own text colour rather than one value for all three,
 * because the three fills are not equally dark: white sits at 11:1 on the
 * ink and 7:1 on the magenta, and at 2.8:1 on the yellow — which is a bold
 * uppercase line nobody could read. The yellow chip takes the ink instead,
 * at 6:1.
 */
const LEVELS = [
  { key: "strategic", color: figurePalette.ink, label: figurePalette.card },
  {
    key: "tactical",
    color: figurePalette.yellow,
    label: figurePalette.foreground,
  },
  {
    key: "operational",
    color: figurePalette.magenta,
    label: figurePalette.card,
  },
] as const;

export function PlanningLevels() {
  const t = copy("PlanningLevels");

  return (
    <figure className="my-8">
      <div className="flex flex-col gap-4" role="list">
        {LEVELS.map((level) => (
          <div
            key={level.key}
            role="listitem"
            className="flex items-center gap-0"
          >
            <span
              className="font-lato w-36 shrink-0 px-3 py-2 text-center text-sm font-bold tracking-wide uppercase"
              style={{
                backgroundColor: level.color,
                color: level.label,
              }}
            >
              {t(`${level.key}Label`)}
            </span>
            <span
              aria-hidden="true"
              className="relative h-0.5 min-w-6 flex-1"
              style={{ backgroundColor: level.color }}
            >
              <span
                className="absolute top-1/2 right-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                style={{ backgroundColor: level.color }}
              />
            </span>
            <span
              className="w-1/2 shrink-0 border-2 px-3 py-2 text-center text-sm"
              style={{
                borderColor: level.color,
                backgroundColor: figurePalette.card,
                /* Explicit, because the box is white in both themes — an
                   inherited foreground would go pale on the dark page and
                   take the text with it. */
                color: figurePalette.foreground,
              }}
            >
              {t(`${level.key}Description`)}
            </span>
          </div>
        ))}
      </div>
      <figcaption className="font-lato mt-3 text-sm text-neutral-600 dark:text-neutral-400">
        {t("caption")} <span className="text-neutral-400">{t("source")}</span>
      </figcaption>
    </figure>
  );
}
