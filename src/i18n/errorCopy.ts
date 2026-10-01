/**
 * Error code to learner-visible copy, and error code to status tone.
 *
 * Authority: `06_ARCHITECTURE.md` section 10.2 (error-to-state mapping) and
 * section 10.3 rules 1 and 2.
 *
 * Rule 1: a raw database, authentication, or network message never reaches a
 * learner. This table is the only path from an `AppError` to something a learner
 * reads, and it maps by code — never by `detail`, which is a log token.
 *
 * Rule 2: every learner-visible error has approved copy in both languages. The
 * `CopyKey` return type is what makes that a compile-time property: a code with
 * no copy would not type-check.
 *
 * Every code is mapped, because an exhaustive `Record` is what guarantees no code can
 * fall through to a blank screen. Lesson-specific codes map to their approved lesson
 * copy where the Copy Deck has it and to the generic recovery state where it does not.
 *
 * `OFFLINE` maps to the unauthenticated wording because that is the only surface
 * with no better context. The lesson surfaces do not use this mapping for offline:
 * they name the blocked action instead (`DQ-STATE-107` for an answer,
 * `DQ-STATE-108` for starting or finishing a lesson) — see `lessonCopyKeyForErrorCode`.
 */

import type { AppErrorCode } from '@/lib/errors';
import type { StatusTone } from '@/components/StatusMessage';

import type { CopyKey } from './copy';

const CODE_TO_COPY: Record<AppErrorCode, CopyKey> = {
  // `DQ-STATE-105` is the unauthenticated offline surface; Step 3's screens are
  // all unauthenticated, so an offline write here is best described by the
  // sign-in/registration wording rather than the generic write-blocked line.
  OFFLINE: 'state.105.offlineUnauthenticated',
  NETWORK_UNAVAILABLE: 'state.107.offlineWriteBlocked',
  TIMEOUT_OUTCOME_UNKNOWN: 'state.072.outcomeUnknown',
  SESSION_EXPIRED: 'state.126.sessionExpired',
  SESSION_CORRUPTED: 'state.127.sessionCorrupted',
  PERMISSION_DENIED: 'state.094.genericError',
  VALIDATION_FAILED: 'validation.required',
  INVALID_CREDENTIALS: 'state.071.invalidCredentials',
  DUPLICATE_EMAIL: 'state.056.duplicateEmail',
  RATE_LIMITED: 'state.091.rateLimited',
  SERVER_UNAVAILABLE: 'state.090.serverUnavailable',
  UNKNOWN: 'state.094.genericError',

  // Lesson codes, per `06` section 10.2 (Step 5).
  LESSON_NOT_FOUND: 'state.093.lessonNotFound',
  ATTEMPT_NOT_FOUND: 'state.093.lessonNotFound',
  LESSON_UNAVAILABLE: 'state.140.contentUnavailable',
  CONTENT_VERSION_MISMATCH: 'state.141.versionChanged',
  TRANSLATION_MISSING: 'state.142.missingTranslation',
  // Reconciled by the lesson controller and never shown as a failure (`06` section
  // 10.3 rule 5); mapped so the record stays exhaustive.
  ATTEMPT_ALREADY_COMPLETED: 'state.094.genericError',
  // `DQ-DEC-015`: refused at 0 energy (`DQ-STATE-196`). The lesson surfaces show the
  // energy notice with the time to the next unit; this keeps the record exhaustive.
  ALLOWANCE_EXHAUSTED: 'energy.outTitle',
};

export function copyKeyForErrorCode(code: AppErrorCode): CopyKey {
  return CODE_TO_COPY[code];
}

/**
 * Copy for an error on a lesson surface, where an offline block is described by the
 * action it blocked rather than by the sign-in wording.
 */
export function lessonCopyKeyForErrorCode(
  code: AppErrorCode,
  blockedAction: 'lesson' | 'answer',
): CopyKey {
  if (code === 'OFFLINE') {
    return blockedAction === 'lesson' ? 'state.108.offlineLesson' : 'state.107.offlineWriteBlocked';
  }
  return CODE_TO_COPY[code];
}

/**
 * The status tone for a code.
 *
 * `TIMEOUT_OUTCOME_UNKNOWN` is the only `uncertain` tone, because it is the only
 * code whose outcome is not known. That keeps the visual distinction aligned with
 * the `outcomeKnown` field rather than letting them drift.
 */
export function statusToneForErrorCode(code: AppErrorCode): StatusTone {
  if (code === 'TIMEOUT_OUTCOME_UNKNOWN') return 'uncertain';
  // Running out of energy is not a failure, and is never styled as one (`DQ-DEC-015`).
  if (code === 'ALLOWANCE_EXHAUSTED') return 'info';
  if (code === 'OFFLINE' || code === 'NETWORK_UNAVAILABLE') return 'offline';
  return 'error';
}
