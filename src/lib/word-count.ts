import fs from "node:fs";
import path from "node:path";

// The TCC pre-project is a fixed, already-submitted PDF — its word count
// doesn't move the way the digest's does, so it isn't computed dynamically.
export const ACADEMIC_WORD_COUNT = 7000;

/**
 * Rough word count of an MDX source file: strips JSX/MDX tags, expression
 * braces, and markdown emphasis/heading/list markers before splitting on
 * whitespace. Not exact, but tracks the prose as it's edited instead of
 * being hand-maintained.
 *
 * Computed once and held, rather than on every call. The read is against
 * `process.cwd()`, which is the project root during a build and is not
 * promised to be anything in particular at request time — so this used to
 * be a filesystem read performed by page-rendering code, waiting to fail
 * anywhere the page is rendered outside the tree it was built in. Memoised,
 * the read happens once during static generation and the number is baked
 * into the page like any other build-time value.
 */
let cached: number | null = null;

export function getDigestWordCount(): number {
  if (cached !== null) return cached;

  const filePath = path.join(process.cwd(), "src/content/index.mdx");
  const raw = fs.readFileSync(filePath, "utf8");

  const text = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_>`-]/g, " ");

  cached = text.trim().split(/\s+/).filter(Boolean).length;
  return cached;
}
