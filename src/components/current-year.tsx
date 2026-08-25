"use client";

import { useSyncExternalStore } from "react";

/** Nothing to subscribe to — the year does not change while a tab is open. */
const noSubscription = () => () => {};
const now = () => new Date().getFullYear();

/**
 * The year, read when the page is *viewed* rather than when it is built.
 *
 * The footer used to call `new Date().getFullYear()` in a Server Component.
 * The page is generated once and served statically, so that year froze at
 * the last deploy — a site nobody redeploys keeps claiming the year it was
 * last touched, indefinitely.
 *
 * `useSyncExternalStore` rather than an effect, so the server value and the
 * hydration pass agree by construction: `buildYear` is what the server
 * renders and what a reader without script sees, and React swaps in the
 * real one on its own. Same shape as `ui/overlay-portal.tsx`.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(noSubscription, now, () => buildYear);
  return <>{year}</>;
}
