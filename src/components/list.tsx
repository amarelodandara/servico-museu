import type { ComponentPropsWithoutRef } from "react";

/**
 * Markdown lists, given the same treatment as `paragraph.tsx` — Tailwind's
 * reset strips markers, padding and margin from every list, so a list left
 * unregistered here renders as a run of unmarked, unindented lines at the
 * browser's default size while the paragraphs around it are `text-xl`. The
 * three research cuts in the digest read as three stray sentences rather
 * than as the enumeration they are authored as.
 *
 * The size matches `P`, because the items are running text that happens to
 * be counted; the marker sits outside the measure so the text of every item
 * lines up with the paragraph above it.
 */
export function Ol(props: ComponentPropsWithoutRef<"ol">) {
  return <ol className="list-decimal space-y-2 pl-6 text-xl" {...props} />;
}

export function Ul(props: ComponentPropsWithoutRef<"ul">) {
  return <ul className="list-disc space-y-2 pl-6 text-xl" {...props} />;
}

export function Li(props: ComponentPropsWithoutRef<"li">) {
  return <li className="pl-1" {...props} />;
}
