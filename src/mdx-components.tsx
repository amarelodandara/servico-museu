import type { MDXComponents } from "mdx/types";
import { H2, H3 } from "@/components/headings";
import { P } from "@/components/paragraph";
import { Ol, Ul, Li } from "@/components/list";
import { A } from "@/components/prose-link";
import { Quote } from "@/components/quote";
import { Sidenote } from "@/components/sidenote";
import { GlossaryTerm } from "@/components/glossary-term";
import { Aside } from "@/components/aside";
import { PlanningLevels } from "@/components/planning-levels";
import { AudienceVerdict } from "@/components/audience-verdict";
import { PanoramaVenn } from "@/components/panorama-venn";

// Global MDX component overrides, registered here so every .mdx file in
// src/content can use them without per-file imports.
const components: MDXComponents = {
  h2: H2,
  h3: H3,
  p: P,
  ol: Ol,
  ul: Ul,
  li: Li,
  a: A,
  Quote,
  Sidenote,
  GlossaryTerm,
  Aside,
  PlanningLevels,
  AudienceVerdict,
  PanoramaVenn,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
