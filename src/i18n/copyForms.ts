/**
 * Choosing between alternative copy forms.
 *
 * Authority: `06_ARCHITECTURE.md` section 11 (copy lives in `copy.ts`; language is
 * passed in, never read from a global); the Product Owner copy decisions of
 * 2026-09-29 recorded in `docs/supporting/COPY_DECK.md`.
 *
 * Plural choice. Spanish and English both use a singular form for exactly 1 and a
 * plural form otherwise, including 0 ("0 preguntas", "0 questions"). That rule is
 * written out here rather than taken from `Intl.PluralRules`, which Hermes does not
 * guarantee on every device. A future language with different plural categories
 * needs its own rule — this function is where it goes, keyed by `Language`.
 */

import type { Language } from '@/lib/language';

import type { CopyKey } from './copy';

export type CountForm = 'one' | 'other';

export function countForm(_language: Language, count: number): CountForm {
  return count === 1 ? 'one' : 'other';
}

export function minutesCopyKey(language: Language, minutes: number): CopyKey {
  return countForm(language, minutes) === 'one' ? 'scr010.minutes.one' : 'scr010.minutes.other';
}

export function questionsCopyKey(language: Language, total: number): CopyKey {
  return countForm(language, total) === 'one' ? 'scr010.questions.one' : 'scr010.questions.other';
}

/**
 * A completion that was not recorded. The "answers are still saved" form is used only
 * when the server has confirmed that fact — i.e. reconciliation read every answer as
 * recorded — never after a failure the client merely observed.
 */
export function completionNotRecordedCopyKey(answersConfirmedByServer: boolean): CopyKey {
  return answersConfirmedByServer
    ? 'state.071.completionNotRecordedAnswersSaved'
    : 'state.071.completionNotRecorded';
}

const PRAISE: readonly CopyKey[] = ['scr012.correct', 'praise.2', 'praise.3', 'praise.4', 'praise.5'];

/**
 * The heading for a correct answer (`COPY_DECK.md` v1.1, `DQ-DEC-018` D8). Rotated by
 * the question's position, so the same word is not shown every time and the choice is
 * deterministic; a missed question answered correctly on its return gets its own line.
 */
export function praiseCopyKey(questionIndex: number, reviewed: boolean): CopyKey {
  if (reviewed) return 'praise.reviewed';
  return PRAISE[((questionIndex % PRAISE.length) + PRAISE.length) % PRAISE.length] ?? 'scr012.correct';
}
