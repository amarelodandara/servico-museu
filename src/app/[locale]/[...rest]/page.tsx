import { notFound } from "next/navigation";

/**
 * Catches any path depth under `[locale]` that no real route handles, so
 * locale negotiation and the shared layout still run — then defers to
 * `[locale]/not-found.tsx` for both the real HTTP 404 status and the
 * content. Without this, an arbitrary multi-segment garbage path wouldn't
 * match anything under the dynamic `[locale]` segment at all, and Next
 * would fall back to the root 404 with no locale context.
 */
export default function CatchAll() {
  notFound();
}
