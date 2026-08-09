import type { ReactNode } from "react";
import { Footer } from "@/components/footer";

/**
 * Adds the site footer to every real page (home, panorama, colaborar, the
 * dev labs) without the `[locale]` root layout — shared by the 404
 * catch-all too — carrying it. A route group so it costs no URL segment.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
