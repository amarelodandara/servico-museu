"use client";

import { useRef } from "react";
import { copy } from "@/lib/copy";
import { figurePalette } from "@/lib/figure-palette";
import { downloadSvgAsPng } from "@/lib/svg-png";
import { ShareLink } from "@/components/share-link";
import { buttonClass } from "@/components/ui/button";

/**
 * The digest's one data figure, and the thing the site gets shared as: of
 * the people who only visit museums now and then, 52% find museums
 * monotonous — Oi Futuro/Consumoteca, 2019.
 *
 * A scaled-up number, not a chart (datavizproject.com/data-type/number):
 * the form for a single value that needs no scale to be understood.
 *
 * Typeset from a drawing rather than derived from the earlier figures, and
 * it drops most of what they do. No picture frame, no mat, no rules, no
 * wordmark, no caption, nothing centred: one flush-left column of text on
 * plain white, set entirely in Inter. The museum-figure language (Neuton,
 * the frame, the magenta) belongs to diagrams sitting inside an article,
 * and this is a card that has to work alone on someone else's screen.
 *
 * Colour does the reading order. The percentage and the clause it lands on
 * ("acham museus monótonos") are both the accent blue; the setup around
 * them is ink. So the eye takes the claim first and the qualification
 * second, in one pass, without a single word changing size to say so.
 *
 * The card carries its own attribution in the lead line, which is why it
 * has no figcaption — a caption underneath would name the same survey a
 * second time, and would not travel with the file anyway.
 *
 * `(site)/opengraph-image.tsx` says the same thing in a preview-shaped
 * frame. It is a separate adaptation of this design, deliberately not a
 * crop of it: keep the wording and the colour rule in step, and let the
 * geometry be its own.
 */

/**
 * 4:3, in the drawing's own coordinate space — every position below is
 * lifted straight off the artboard rather than converted, so comparing the
 * two means comparing like with like. Exports at 2x, so 4000x3000.
 */
const VIEW = { w: 2000, h: 1500 };

/** Everything hangs off one flush-left margin. */
const MARGIN_X = 175;

/**
 * Baselines down the card. Named and listed together because the vertical
 * rhythm *is* the design here — there is no data geometry to derive it
 * from, so these numbers are the layout and are meant to be read as a set.
 *
 * The block sits a little above centre rather than where the drawing put
 * it, which was about 150 units below: that reads as bottom-heavy once the
 * card is on its own, and optical centring wants the mass slightly high.
 */
const Y = {
  lead: 322,
  value: 837,
  statement: 970,
} as const;

/** Line advance within each block, at that block's size. */
const LEAD_LEADING = 68;
const STATEMENT_LEADING = 90;

const PERCENT = 52;

/**
 * SVG has no line breaking, so the breaks are authored into the copy with
 * `\n` and split back out here. That keeps them where they belong — a break
 * in a card this size is a typographic decision about the phrase, not
 * something a measuring routine should be guessing at.
 */
function lines(text: string): string[] {
  return text.split("\n");
}

export function AudienceVerdict() {
  const t = copy("Audience");
  const svgRef = useRef<SVGSVGElement>(null);

  const leadLines = lines(t("cardLead"));
  const statementLines = lines(t("cardStatement"));

  return (
    <figure className="figure-stack my-12">
      {/* Margin column from `lg` up, stacked under the card below that —
          see `.figure-stack` in globals.css. It comes before the card in
          source because that is where the float needs it to sit level with
          the card's top; the single-column order is fixed in CSS. */}
      <div className="aside-float flex flex-col items-start gap-3">
        <button
          type="button"
          onClick={() => {
            if (!svgRef.current) return;
            void downloadSvgAsPng(
              svgRef.current,
              "52-por-cento-acham-museus-monotonos.png",
              VIEW.w,
              VIEW.h,
            );
          }}
          className={buttonClass({ variant: "secondary", className: "w-fit" })}
        >
          {t("downloadPng")}
        </button>
        <ShareLink labelKey="shareFigure" />
      </div>

      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={t("alt")}
        className="w-full"
        fontFamily="var(--font-inter), sans-serif"
      >
        {/* White in both themes, and deliberately: this is a print, and the
            file that leaves the site has to be the file people see. */}
        <rect
          x="0"
          y="0"
          width={VIEW.w}
          height={VIEW.h}
          fill={figurePalette.card}
        />

        {/* Who is speaking and when — the framing a scaled-up number can't
            carry on its own, since it has no axis to be read off. */}
        <text
          x={MARGIN_X}
          y={Y.lead}
          fontSize="52"
          fill={figurePalette.foreground}
        >
          {leadLines.map((line, index) => (
            <tspan key={line} x={MARGIN_X} dy={index === 0 ? 0 : LEAD_LEADING}>
              {line}
            </tspan>
          ))}
        </text>

        <text
          x={MARGIN_X}
          y={Y.value}
          fontSize="420"
          fontWeight="700"
          fill={figurePalette.accent}
        >
          {PERCENT}%
        </text>

        <text
          x={MARGIN_X}
          y={Y.statement}
          fontSize="72"
          fontWeight="700"
          fill={figurePalette.foreground}
        >
          {statementLines.map((line, index) => (
            <tspan
              key={line}
              x={MARGIN_X}
              dy={index === 0 ? 0 : STATEMENT_LEADING}
            >
              {line}
            </tspan>
          ))}
          {/* Same block, same size, same weight — only the colour changes,
              so the clause reads as the end of the sentence it is and not
              as a separate line of display type. */}
          <tspan
            x={MARGIN_X}
            dy={STATEMENT_LEADING}
            fill={figurePalette.accent}
          >
            {t("cardStatementAccent")}
          </tspan>
        </text>
      </svg>
    </figure>
  );
}
