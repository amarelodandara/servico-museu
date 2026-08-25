import type { Metadata } from "next";
import { copy } from "@/lib/copy";
import { NotFoundContent } from "@/components/not-found-content";

/*
 * No `robots` here: Next injects `<meta name="robots" content="noindex" />`
 * for anything returning a 404, so declaring it again emitted the tag
 * twice. The effective directive was the union and so correct — it was only
 * ever the duplication that was wrong.
 *
 * The title picks up the layout's template, so the tab names the site.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = copy("NotFound");
  return { title: t("eyebrow") };
}

export default function NotFound() {
  return <NotFoundContent />;
}
