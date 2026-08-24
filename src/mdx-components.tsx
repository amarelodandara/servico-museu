import type { MDXComponents } from "mdx/types";
import { H2, H3 } from "@/components/headings";
import { P } from "@/components/paragraph";
import { Quote } from "@/components/quote";
import { Sidenote } from "@/components/sidenote";
import { GlossaryTerm } from "@/components/glossary-term";
import { Aside } from "@/components/aside";
import { WordCountBars } from "@/components/word-count-bars";
import { DocumentPile } from "@/components/document-pile";
import { PlanningLevels } from "@/components/planning-levels";
import { AudienceVerdict } from "@/components/audience-verdict";
import { OutreachGraphic } from "@/components/outreach-graphic";
import { PanoramaVenn } from "@/components/panorama-venn";
import { Cronograma } from "@/components/cronograma";
import { ShareLink } from "@/components/share-link";
import { BookCarousel } from "@/components/book-carousel";

// Global MDX component overrides, registered here so every .mdx file in
// src/content can use them without per-file imports.
const components: MDXComponents = {
  h2: H2,
  h3: H3,
  p: P,
  Quote,
  Sidenote,
  GlossaryTerm,
  Aside,
  WordCountBars,
  DocumentPile,
  PlanningLevels,
  AudienceVerdict,
  OutreachGraphic,
  PanoramaVenn,
  Cronograma,
  ShareLink,
  BookCarousel,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
