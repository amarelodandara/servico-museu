import type { ReactNode } from "react";
import { Footer } from "@/components/footer";

/**
 * Adds the site footer to the digest without the root layout — which the
 * 404 boundary also renders under — carrying it. A route group so it costs
 * no URL segment.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
