import Image from "next/image";
import { copy } from "@/lib/copy";

/**
 * The site's mark: the hero plate's own wave, inside the picture frame the
 * plate is drawn in.
 *
 * It is the artwork rather than a drawing of the artwork. The wave is a
 * stippled grain-gradient — the same composition and the same four colours
 * as `components/hero-shader.tsx` — so there is no vector version of it and
 * there should not be one; dither is not a thing to redraw as paths.
 * `tools/render-mark.py` scales the master down to the sizes the site
 * actually uses, and this is served the 64px one: twice its box, so it
 * stays sharp on a dense screen without the browser having to reduce a
 * 512px stipple by eighteen times.
 */
export function FrameMark({ className = "" }: { className?: string }) {
  const t = copy("Digest");

  return (
    <Image
      src="/icons/mark-64.png"
      alt={t("logoAlt")}
      width={64}
      height={64}
      /* Already the right size and only 3KB — there is nothing for the
         optimiser to decide, and a round trip through it would cost more
         than it saves. */
      unoptimized
      /* Top of the page and above the fold in every layout — lazy-loading
         the one mark on the site would pop it in after first paint. */
      priority
      className={className}
    />
  );
}
