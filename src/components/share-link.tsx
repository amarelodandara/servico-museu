"use client";

import { copy } from "@/lib/copy";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { LabelSwap, SwapLabel } from "@/components/ui/label-swap";

/**
 * Share action for a page or a specific figure: uses the native share sheet
 * where available, falling back to copying the URL.
 *
 * `labelKey` picks which of the two `Share` strings the button carries. It
 * used to be one copy everywhere on the grounds that it's one action — but
 * next to a figure that isn't true from the reader's side: the button sits
 * under a chart, beside a "download this as PNG", and "compartilhar
 * pesquisa" there promises the whole study rather than the number they're
 * looking at. `"shareFigure"` says what's actually being passed along.
 */
export function ShareLink({
  labelKey = "share",
}: {
  labelKey?: "share" | "shareFigure";
}) {
  const t = copy("Share");
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch {
        // dismissed the sheet — fall through to copy
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const idle = t(labelKey);

  return (
    <button
      type="button"
      onClick={share}
      className={buttonClass({ variant: "primary", className: "w-fit" })}
    >
      <LabelSwap>
        <SwapLabel visible={!copied}>{idle}</SwapLabel>
        <SwapLabel visible={copied}>{t("copied")}</SwapLabel>
      </LabelSwap>
    </button>
  );
}
