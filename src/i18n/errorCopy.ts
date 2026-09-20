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
 * The codes for surfaces outside Slice 01 Step 3 are still mapped, because an
 * exhaustive `Record` is what guarantees no code can fall through to a blank
 * screen. Lesson-specific codes map to their approved lesson copy where the Copy
 * Deck has it and to the generic recovery state where it does not.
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

  // Not reachable from the Step 3 surfaces. Mapped so the record stays
  // exhaustive and no code can reach a learner without copy.
  LESSON_NOT_FOUND: 'state.094.genericError',
  LESSON_UNAVAILABLE: 'state.094.genericError',
  CONTENT_VERSION_MISMATCH: 'state.094.genericError',
  TRANSLATION_MISSING: 'state.094.genericError',
  ALLOWANCE_EXHAUSTED: 'state.094.genericError',
  ATTEMPT_ALREADY_COMPLETED: 'state.094.genericError',
  ATTEMPT_NOT_FOUND: 'state.094.genericError',
};

export function copyKeyForErrorCode(code: AppErrorCode): CopyKey {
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
  if (code === 'OFFLINE' || code === 'NETWORK_UNAVAILABLE') return 'offline';
  return 'error';
}
