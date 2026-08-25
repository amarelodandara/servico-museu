import { copy } from "@/lib/copy";
import {
  ADVISOR,
  AUTHORS,
  DEFENDED_ON,
  INSTITUTION,
  SITE_URL,
} from "@/lib/site";

/**
 * What the digest is, in the vocabulary a search engine reads.
 *
 * The `<meta>` tags say the page has a title and a description; they have
 * no way to say that this is a piece of academic research, who did it, who
 * supervised it, where, or that it is free to read. `ScholarlyArticle` can
 * say all of it, which is the difference between a blue link and a result
 * that carries the authors' names.
 *
 * No `license` field: the code in this repository is MIT and the research
 * is not, so a licence declared on the article would be claiming the wrong
 * one. `isAccessibleForFree` is the true and separate thing — free to read,
 * which is not free to reuse.
 *
 * Rendered as a raw script tag, which is the only way structured data can
 * be delivered. `JSON.stringify` is what builds the string, so nothing
 * unescaped from `copy.json` reaches the page; the one guard it doesn't
 * give for free is a literal `</script>` inside a string, so `<` is
 * escaped after the fact.
 */
export function ResearchJsonLd() {
  const t = copy("Digest");

  const schema = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: `${t("title")}: ${t("titleSubtitle")}`,
    description: t("titleSubtitle"),
    inLanguage: "pt-BR",
    datePublished: DEFENDED_ON,
    url: SITE_URL,
    author: AUTHORS.map((author) => ({ "@type": "Person", ...author })),
    contributor: { "@type": "Person", name: ADVISOR },
    publisher: { "@type": "CollegeOrUniversity", name: INSTITUTION },
    isAccessibleForFree: true,
    about: ["Museologia", "Design de serviços", "Design da informação"],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
