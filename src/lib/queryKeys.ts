/**
 * Query-cache keys shared across features.
 *
 * Authority: `08_DATA_FRESHNESS_CONTRACT.md` section 4. Key shape is part of that
 * contract, and `06_ARCHITECTURE.md` section 5 rule 3 forbids one feature importing
 * another's internals, so a key that one feature reads and another invalidates lives
 * here rather than in either feature.
 *
 * `userId` is the second element of every account-bound key (section 4 rule 1), so
 * a previous account's entry is unreachable by construction, not only by clearing.
 *
 * DOCUMENTED INTERPRETATION — `learning-path` has no `contentVersion` element.
 * Section 4 lists `['learning-path', userId, language, contentVersion]`, but the
 * path spans lessons that each carry their own version, and no single version is
 * knowable before the read that returns them. The key is therefore
 * `['learning-path', userId, language]`, and the version travels with each lesson
 * in the value. Curriculum that IS a single versioned object — lesson content —
 * is not cached here at all: `DQ-SCR-010` re-reads it on every entry (section 5.1),
 * and the attempt fixes its version on the server.
 */

import type { Language } from './language';

export const queryKeys = {
  learningPath: (userId: string, language: Language) => ['learning-path', userId, language] as const,
  /** Prefix covering every language, for invalidation after an accepted write. */
  learningPathForAccount: (userId: string) => ['learning-path', userId] as const,
  /** The account's energy (`DQ-DEC-015`); read by the path and the lesson, seeded by writes. */
  energy: (userId: string) => ['energy', userId] as const,
  /** The account's XP total (`DQ-CAP-024`); read by Profile, invalidated after a completion. */
  xpTotal: (userId: string | null) => ['xp-total', userId] as const,
};
