import { copy } from "@/lib/copy";
import { ADVISOR, AUTHORS, INSTITUTION, SITE_URL } from "@/lib/site";

/**
 * What the digest is, in the vocabulary a search engine reads.
 *
 * The `<meta>` tags say the page has a title and a description; they have
 * no way to say that this is a piece of academic research, who did it, who
 * supervised it, where, or that it is free to read. `ScholarlyArticle` can
 * say all of it, which is the difference between a blue link and a result
 * that carries the authors' names.
 *
 * `datePublished` is absent because nobody has told the site when the work
 * was defended. It belongs here once it is known — it is one of the few
 * fields a search engine will actually show.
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
