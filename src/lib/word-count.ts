/**
 * The two word counts the landing page states, both fixed.
 *
 * The TCC pre-project is an already-submitted PDF, so its count does not
 * move. The digest's used to be measured — `src/content/index.mdx` was read
 * off `process.cwd()` and the words counted at build time — and it is a
 * stated round number now. A count that tracks the prose to the word
 * invites a reader to check it, and being out by ninety is worse than being
 * approximate on purpose.
 */
export const ACADEMIC_WORD_COUNT = 7000;
export const DIGEST_WORD_COUNT = 500;
