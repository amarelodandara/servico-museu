import type { ComponentPropsWithoutRef } from "react";

/**
 * A link in the digest's running text, registered as the `a` override in
 * `mdx-components.tsx` so markdown link syntax picks it up.
 *
 * The digest had no `a` override at all, which meant any link authored in
 * the MDX rendered in the browser's own blue with its own underline —
 * against a page whose accent is a different blue and whose every other
 * underline is offset and dotted or thin.
 *
 * The treatment matches the glossary term it will most often sit beside:
 * the accent carries the decoration rather than the text, so a link reads
 * as marked prose rather than as a control. The colour comes up on hover,
 * which is the only state a link in a sidenote can afford.
 */
export const PROSE_LINK_CLASS =
  "underline decoration-[var(--accent)]/40 underline-offset-2 " +
  "transition-[color,text-decoration-color] duration-150 ease-out " +
  "hoverable:text-[var(--accent)] hoverable:decoration-[var(--accent)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

export function A({ href, ...props }: ComponentPropsWithoutRef<"a">) {
  const external = href?.startsWith("http");

  return (
    <a
      href={href}
      /* Authored links in the digest point at sources, which live
         elsewhere — so an external one opens beside the reading rather than
         taking the reader out of it. */
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={PROSE_LINK_CLASS}
      {...props}
    />
  );
}
