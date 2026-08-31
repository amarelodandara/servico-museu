"use client";

import { useRef } from "react";
import { copy } from "@/lib/copy";
import { figureVar } from "@/lib/figure-palette";
import { DownloadPngButton } from "@/components/download-png";
import { ShareLink } from "@/components/share-link";
import { sharePath } from "@/content/figures";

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
 * 5:3, in the drawing's own coordinate space — every position below is
 * lifted straight off the artboard rather than converted, so comparing the
 * two means comparing like with like. Exports at 2x, so 4000x2400.
 *
 * It was 4:3, and the artboard's proportions were carrying about 300 units
 * of empty card above the lead line and another 350 below the last
 * statement — air that reads as deliberate on a printed board and as a
 * layout that lost its content on a screen. The margins are the horizontal
 * one now: whatever `MARGIN_X` is, top and bottom match it.
 */
const VIEW = { w: 2000, h: 1200 };

/** Everything hangs off one flush-left margin. */
const MARGIN_X = 175;

/**
 * Baselines down the card. Named and listed together because the vertical
 * rhythm *is* the design here — there is no data geometry to derive it
 * from, so these numbers are the layout and are meant to be read as a set.
 *
 * The gaps *between* the three blocks are the ones the drawing set and are
 * unchanged: 130 units from the lead's last baseline to the number's cap,
 * 133 from the number's baseline to the statement's. Tightening the card
 * took the dead margin off the top and bottom, not the rhythm out of the
 * middle.
 *
 * The block still sits a hair above centre: optical centring wants the mass
 * slightly high, so the visual span (171–1023) centres at 597 against the
 * card's 600.
 */
const Y = {
  lead: 210,
  value: 710,
  statement: 843,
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
    <figure className="my-12">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={t("alt")}
        className="w-full"
        fontFamily="var(--font-inter), sans-serif"
      >
        {/* The plate turns over with the page. The *export* does not: it
            resolves these properties against a forced-light context, so
            the file that leaves the site is the same print whoever made
            it, whatever theme they were reading in. */}
        <rect
          x="0"
          y="0"
          width={VIEW.w}
          height={VIEW.h}
          fill={figureVar.card}
        />

        {/* Who is speaking and when — the framing a scaled-up number can't
            carry on its own, since it has no axis to be read off. */}
        <text
          x={MARGIN_X}
          y={Y.lead}
          fontSize="52"
          fill={figureVar.foreground}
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
          fill={figureVar.accent}
        >
          {PERCENT}%
        </text>

        <text
          x={MARGIN_X}
          y={Y.statement}
          fontSize="72"
          fontWeight="700"
          fill={figureVar.foreground}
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
            fill={figureVar.accent}
          >
            {t("cardStatementAccent")}
          </tspan>
        </text>
      </svg>

      {/* Under the drawing and flush with its left edge, the same place the
          Venn's pair sits. They used to float into the margin column, which
          put the two loudest things on the row beside a card that is doing
          nothing but being looked at. */}
      <div className="mt-4 flex flex-row flex-wrap items-center justify-start gap-2 text-left">
        <DownloadPngButton
          svgRef={svgRef}
          filename="52-por-cento-acham-museus-monotonos.png"
          width={VIEW.w}
          height={VIEW.h}
          namespace="Audience"
        />
        <ShareLink
          labelKey="shareFigure"
          variant="ghost"
          size="sm"
          path={sharePath("audiencia")}
        />
      </div>
    </figure>
  );
}
