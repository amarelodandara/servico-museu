"use client";

import { useState, type RefObject } from "react";
import { copy } from "@/lib/copy";
import { downloadSvgAsPng } from "@/lib/svg-png";
import { buttonClass } from "@/components/ui/button";
import { LabelSwap, SwapLabel } from "@/components/ui/label-swap";

/**
 * The "export this figure as a PNG" action, shared by the two figures that
 * offer it.
 *
 * It exists as its own component for the failure label. Rasterizing a
 * serialized SVG has several ways to come to nothing — the document may not
 * decode, the canvas may not be available, `toBlob` may return null — and
 * for a long time every one of them was silent, which is how a total failure
 * of the export went unnoticed. A press that produces no file now says so.
 */
export function DownloadPngButton({
  svgRef,
  filename,
  width,
  height,
  namespace,
}: {
  svgRef: RefObject<SVGSVGElement | null>;
  filename: string;
  width: number;
  height: number;
  namespace: "Audience" | "Panorama";
}) {
  const t = copy(namespace);
  const [failed, setFailed] = useState(false);

  const download = async () => {
    if (!svgRef.current) return;
    const ok = await downloadSvgAsPng(svgRef.current, filename, width, height);
    setFailed(!ok);
    if (!ok) setTimeout(() => setFailed(false), 4000);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void download()}
        className={buttonClass({
          variant: "ghost",
          size: "sm",
          className: "w-fit",
        })}
      >
        <LabelSwap>
          <SwapLabel visible={!failed}>{t("downloadPng")}</SwapLabel>
          <SwapLabel visible={failed}>{t("downloadFailed")}</SwapLabel>
        </LabelSwap>
      </button>

      {/* The failure label is the whole reason this component exists, and
          it was visible only. A press that produces no file has to say so
          to a reader who cannot see the label change — see the same region
          in `share-link.tsx`. */}
      <span role="status" className="sr-only">
        {failed ? t("downloadFailed") : ""}
      </span>
    </>
  );
}
