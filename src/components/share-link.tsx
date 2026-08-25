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
  variant = "primary",
  size = "md",
  path,
}: {
  labelKey?: "share" | "shareFigure";
  /** `ghost` for the pair beside a figure; `primary` everywhere else. */
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  /**
   * What to pass on. Defaults to the page the reader is on; a figure gives
   * its own route, so what arrives in someone's chat is a preview of the
   * number rather than of the site.
   */
  path?: string;
}) {
  const t = copy("Share");
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const flash = (next: "copied" | "failed") => {
    setState(next);
    setTimeout(() => setState("idle"), next === "copied" ? 2000 : 4000);
  };

  const share = async () => {
    const url = window.location.origin + (path ?? window.location.pathname);

    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (error) {
        /* A dismissed sheet rejects with `AbortError`, and a dismissal is
           not a failure — the reader thought better of it, and copying the
           link anyway is the opposite of what they asked for. Anything else
           is a real failure of the sheet, and copying is the right fallback
           for that. */
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      /* No `navigator.clipboard` at all on a page the browser does not treat
         as secure, so this is reached as a property access on undefined
         rather than a rejection. */
      await navigator.clipboard.writeText(url);
      flash("copied");
    } catch {
      flash("failed");
    }
  };

  const idle = t(labelKey);

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={buttonClass({ variant, size, className: "w-fit" })}
    >
      <LabelSwap>
        <SwapLabel visible={state === "idle"}>{idle}</SwapLabel>
        <SwapLabel visible={state === "copied"}>{t("copied")}</SwapLabel>
        <SwapLabel visible={state === "failed"}>{t("failed")}</SwapLabel>
      </LabelSwap>
    </button>
  );
}
