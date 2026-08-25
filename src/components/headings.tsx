import type { ComponentPropsWithoutRef } from "react";

/**
 * The two heading levels the digest uses. `rehype-slug` (next.config.ts)
 * gives every heading an `id`, so they stay linkable.
 *
 * H2's top margin is asymmetric on purpose: a section heading belongs to
 * the text under it, so it needs more air above than below to read as a
 * break rather than as a caption for the paragraph it follows. The digest
 * column sets a 1.5rem rhythm via `space-y-6`, and this adds to it — so
 * `mt-10` is 4rem above the heading against 1.5rem below, which is the
 * asymmetry the rule wants without the 5.5rem gulf `mt-16` was opening.
 */
export function H2(props: ComponentPropsWithoutRef<"h2">) {
  return <h2 className="mt-10 text-3xl" {...props} />;
}

export function H3(props: ComponentPropsWithoutRef<"h3">) {
  return <h3 className="text-2xl" {...props} />;
}
