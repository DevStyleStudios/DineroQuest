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
 * The ended-attempt summary. With no correct answers the attempt ended on its first
 * question — the first incorrect answer ends an attempt (`DQ-DEC-001`) — and the
 * owner-approved wording says so instead of a "0 of N" score.
 */
export function endedScoreCopyKey(correctAnswers: number): CopyKey {
  return correctAnswers === 0 ? 'scr015.scoreZero' : 'scr015.score';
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
