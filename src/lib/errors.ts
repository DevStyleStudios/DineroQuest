/**
 * The application error taxonomy.
 *
 * Authority: `06_ARCHITECTURE.md` section 10. The `AppErrorCode` union and the
 * `AppError` shape are copied from section 10.1 and must not be extended here:
 * adding a code is a change to that document, not an implementation detail.
 *
 * The load-bearing field is `outcomeKnown`. `06_ARCHITECTURE.md` principle 4
 * and `03_USER_FLOWS.md` section 5.2 require the product to distinguish a
 * definite failure from an unknown outcome. When `outcomeKnown` is false the
 * write may have been accepted, so the surface must present `DQ-STATE-072` and
 * must never offer a plain retry that could produce a second authoritative
 * action.
 *
 * Rule 1 of section 10.3: a raw database, authentication, or network message
 * never reaches a learner. `detail` is sanitized and is for logs only.
 * Rule 7: logs never contain answer content, explanations, display names, email
 * addresses, or any sensitive financial or identity value.
 */

export type AppErrorCode =
  | 'NETWORK_UNAVAILABLE'
  | 'OFFLINE'
  | 'TIMEOUT_OUTCOME_UNKNOWN'
  | 'SESSION_EXPIRED'
  | 'SESSION_CORRUPTED'
  | 'PERMISSION_DENIED'
  | 'VALIDATION_FAILED'
  | 'INVALID_CREDENTIALS'
  | 'DUPLICATE_EMAIL'
  | 'RATE_LIMITED'
  | 'LESSON_NOT_FOUND'
  | 'LESSON_UNAVAILABLE'
  | 'CONTENT_VERSION_MISMATCH'
  | 'TRANSLATION_MISSING'
  | 'ALLOWANCE_EXHAUSTED'
  | 'ATTEMPT_ALREADY_COMPLETED'
  | 'ATTEMPT_NOT_FOUND'
  | 'SERVER_UNAVAILABLE'
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  correlationId: string;
  retryable: boolean;
  /** false ⇒ the write may have been accepted; see `DQ-STATE-072`. */
  outcomeKnown: boolean;
  /** Sanitized. Never surfaced verbatim to a learner. */
  detail?: string;
  /**
   * The form field a `VALIDATION_FAILED` error belongs to, so the surface can
   * associate the message with the field programmatically
   * (`DQ-STATE-056`, `DQ-CAP-004` acceptance criterion 2).
   */
  field?: string;
};

/**
 * A correlation identifier for logs (`06_ARCHITECTURE.md` section 10.3 rule 6).
 *
 * This is deliberately NOT a cryptographic identifier. It exists to tie a
 * learner-visible failure to a log line, not to authenticate anything, so a
 * `crypto` dependency would be unjustified. It is never used as an idempotency
 * key: those come from the server contract in `07_DATABASE_AND_PRIVACY.md`.
 */
export function newCorrelationId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `dq-${Date.now().toString(36)}-${random}`;
}

type AppErrorInit = Omit<AppError, 'correlationId'> & { correlationId?: string };

export function appError(init: AppErrorInit): AppError {
  return { correlationId: init.correlationId ?? newCorrelationId(), ...init };
}

/**
 * Default `retryable` / `outcomeKnown` per code, so a service function cannot
 * quietly mark an unknown outcome as known by forgetting a field.
 *
 * `TIMEOUT_OUTCOME_UNKNOWN` is the only code whose outcome is unknown by
 * definition. Every other code describes a state the client can be sure of:
 * either the request never left, or the server answered.
 */
const CODE_DEFAULTS: Record<AppErrorCode, { retryable: boolean; outcomeKnown: boolean }> = {
  NETWORK_UNAVAILABLE: { retryable: true, outcomeKnown: true },
  OFFLINE: { retryable: true, outcomeKnown: true },
  TIMEOUT_OUTCOME_UNKNOWN: { retryable: false, outcomeKnown: false },
  SESSION_EXPIRED: { retryable: false, outcomeKnown: true },
  SESSION_CORRUPTED: { retryable: false, outcomeKnown: true },
  PERMISSION_DENIED: { retryable: false, outcomeKnown: true },
  VALIDATION_FAILED: { retryable: true, outcomeKnown: true },
  INVALID_CREDENTIALS: { retryable: true, outcomeKnown: true },
  DUPLICATE_EMAIL: { retryable: true, outcomeKnown: true },
  RATE_LIMITED: { retryable: true, outcomeKnown: true },
  LESSON_NOT_FOUND: { retryable: false, outcomeKnown: true },
  LESSON_UNAVAILABLE: { retryable: false, outcomeKnown: true },
  CONTENT_VERSION_MISMATCH: { retryable: true, outcomeKnown: true },
  TRANSLATION_MISSING: { retryable: false, outcomeKnown: true },
  ALLOWANCE_EXHAUSTED: { retryable: false, outcomeKnown: true },
  ATTEMPT_ALREADY_COMPLETED: { retryable: false, outcomeKnown: true },
  ATTEMPT_NOT_FOUND: { retryable: false, outcomeKnown: true },
  SERVER_UNAVAILABLE: { retryable: true, outcomeKnown: true },
  UNKNOWN: { retryable: true, outcomeKnown: true },
};

/**
 * Build an error from its code, taking the taxonomy defaults.
 *
 * `outcomeKnown` may be narrowed to false by a caller that attempted a write
 * and cannot tell whether it landed. It may never be widened to true.
 */
export function errorFor(
  code: AppErrorCode,
  overrides: { detail?: string; field?: string; outcomeKnown?: false } = {},
): AppError {
  const defaults = CODE_DEFAULTS[code];
  const outcomeKnown = overrides.outcomeKnown === false ? false : defaults.outcomeKnown;
  return appError({
    code,
    retryable: outcomeKnown ? defaults.retryable : false,
    outcomeKnown,
    ...(overrides.detail === undefined ? {} : { detail: overrides.detail }),
    ...(overrides.field === undefined ? {} : { field: overrides.field }),
  });
}

/**
 * The service-layer return contract (`06_ARCHITECTURE.md` section 9.1 rule 2).
 * An expected failure is a value, not a thrown exception.
 */
export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AppError };

export function ok<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

export function fail<T = never>(error: AppError): ServiceResult<T> {
  return { ok: false, error };
}
