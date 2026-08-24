import { copy } from "@/lib/copy";
import { ACADEMIC_WORD_COUNT, getDigestWordCount } from "@/lib/word-count";

export function WordCountBars() {
  const t = copy("Digest");
  const digestWords = getDigestWordCount();

  const stats = [
    {
      key: "academic",
      label: t("wordCountAcademic"),
      value: ACADEMIC_WORD_COUNT,
      valueClassName: "text-neutral-900 dark:text-neutral-100",
    },
    {
      key: "digest",
      label: t("wordCountDigest"),
      value: digestWords,
      valueClassName: "text-[var(--accent)]",
    }

  ];

  return (
    <div className="flex flex-col gap-1 text-lg">
      {stats.map((stat) => (
        <div key={stat.key} className="flex flex-row gap-2">
          <span
            className={` ${stat.valueClassName}`}
          >
            {stat.value.toLocaleString("pt-BR")}
          </span>
          <span className="">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
