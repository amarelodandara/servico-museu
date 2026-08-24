import type { Metadata } from "next";
import { copy } from "@/lib/copy";
import { NotFoundContent } from "@/components/not-found-content";

export async function generateMetadata(): Promise<Metadata> {
  const t = copy("NotFound");
  return {
    title: t("eyebrow"),
    robots: { index: false, follow: false },
  };
}

export default function NotFound() {
  return <NotFoundContent />;
}
