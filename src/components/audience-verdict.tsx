"use client";

import { useRef } from "react";
import { copy } from "@/lib/copy";
import { figurePalette } from "@/lib/figure-palette";
import { downloadSvgAsPng } from "@/lib/svg-png";
import { ShareLink } from "@/components/share-link";
import { buttonClass } from "@/components/ui/button";

/**
 * The digest's one data figure: what people who don't go to museums say
 * about museums, from a single source and a single universe — the Oi
 * Futuro/Consumoteca survey. Two bars on one scale, because two bars is
 * what survives being looked at as an OG thumbnail; the Belo Horizonte
 * supply numbers stay in the running text rather than sharing an axis with
 * a differently-sampled study.
 *
 * Same 1200x630 frame as the OG card in `(site)/opengraph-image.tsx`, which
 * redraws these bars in `next/og` — keep the two in step.
 */
const VIEW = { w: 1200, h: 630 };

/** 8px of bar per percentage point, shared by both rows. */
const SCALE = 8;
const BAR_X = 340;

const BARS = [
  { key: "monotonous", percent: 52, color: figurePalette.magenta },
  { key: "fun", percent: 20, color: figurePalette.yellow },
] as const;

export function AudienceVerdict() {
  const t = copy("Audience");
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <figure className="my-8">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={t("alt")}
        className="w-full max-w-2xl"
        style={{ fontFamily: "var(--font-lato), sans-serif" }}
      >
        {/* Picture-frame motif: outer frame, mat, inner sheet. */}
        <rect
          x="0"
          y="0"
          width={VIEW.w}
          height={VIEW.h}
          fill={figurePalette.surface}
        />
        <rect
          x="24"
          y="24"
          width={VIEW.w - 48}
          height={VIEW.h - 48}
          fill="none"
          stroke={figurePalette.ink}
          strokeWidth="10"
        />
        <rect
          x="52"
          y="52"
          width={VIEW.w - 104}
          height={VIEW.h - 104}
          fill={figurePalette.card}
        />
        <rect
          x="88"
          y="88"
          width={VIEW.w - 176}
          height={VIEW.h - 176}
          fill="none"
          stroke={figurePalette.ink}
          strokeWidth="1.5"
        />

        <text
          x="140"
          y="180"
          fontSize="34"
          fill={figurePalette.ink}
          opacity="0.75"
        >
          {t("title")}
        </text>

        {BARS.map((bar, index) => {
          const y = 300 + index * 130;
          return (
            <g key={bar.key}>
              <text
                x="140"
                y={y}
                fontSize="92"
                fontWeight="700"
                fill={bar.color}
              >
                {bar.percent}%
              </text>
              <rect
                x={BAR_X}
                y={y - 56}
                width={bar.percent * SCALE}
                height="64"
                fill={bar.color}
              />
              <text
                x={BAR_X + bar.percent * SCALE + 20}
                y={y - 8}
                fontSize="28"
                fill={figurePalette.ink}
              >
                {t(`label_${bar.key}`)}
              </text>
            </g>
          );
        })}

        <text
          x="140"
          y="530"
          fontSize="24"
          fill={figurePalette.ink}
          opacity="0.75"
        >
          {t("source")}
        </text>
      </svg>

      <figcaption className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        {t("caption")}
      </figcaption>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            if (!svgRef.current) return;
            downloadSvgAsPng(
              svgRef.current,
              "o-que-o-publico-acha-do-museu.png",
              VIEW.w,
              VIEW.h,
            );
          }}
          className={buttonClass({ variant: "secondary", className: "w-fit" })}
        >
          {t("downloadPng")}
        </button>
        <ShareLink />
      </div>
    </figure>
  );
}
