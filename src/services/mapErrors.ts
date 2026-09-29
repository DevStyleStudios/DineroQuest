/**
 * Translation from backend failures into the `06_ARCHITECTURE.md` section 10.1
 * taxonomy.
 *
 * Section 9.1 rule 3: "A raw Supabase or Postgres error never escapes the
 * service layer." Everything that crosses out of `src/services/` is an
 * `AppError` whose `detail` is a sanitized token, never a backend message.
 *
 * Section 10.3 rule 3: authentication errors do not disclose whether an email
 * belongs to an account. That rule is why `mapAuthError` never returns
 * `DUPLICATE_EMAIL` for a sign-in failure, and why sign-in maps every
 * credential rejection to the single `INVALID_CREDENTIALS` code regardless of
 * which half was wrong.
 */

import type { AuthError, PostgrestError } from '@supabase/supabase-js';

import { errorFor, type AppError } from '@/lib/errors';

/**
 * Whether a thrown value looks like a transport failure whose outcome is not
 * knowable from the client.
 *
 * A request that was never sent has a known outcome: nothing happened. A
 * request that was sent and then timed out does not, and
 * `06_ARCHITECTURE.md` principle 4 forbids collapsing the two. The Supabase
 * client surfaces both as a thrown `TypeError` / `AbortError`, so a caller that
 * performed a write must treat an unclassifiable throw as unknown rather than
 * as a definite failure. `writeOutcomeUnknown` below exists for that.
 */
function isAbortLike(thrown: unknown): boolean {
  if (typeof thrown !== 'object' || thrown === null) return false;
  const name = (thrown as { name?: unknown }).name;
  return name === 'AbortError' || name === 'TimeoutError';
}

/** Map a Supabase auth failure. `intent` decides how an "already registered" reply is read. */
export function mapAuthError(error: AuthError, intent: 'signUp' | 'signIn'): AppError {
  const status = error.status ?? 0;
  const code = error.code ?? '';

  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit' || status === 429) {
    // DQ-STATE-091. The message must not reveal whether an account exists
    // (section 10.3 rule 3), so the code carries no account information.
    return errorFor('RATE_LIMITED', { detail: `auth:${intent}:rate_limited` });
  }

  if (
    intent === 'signUp' &&
    ((error.name === 'AuthRetryableFetchError' && status === 0) || status === 504)
  ) {
    // The account-creation request may have reached the server. auth-js reports a
    // dead transport as an `AuthRetryableFetchError` VALUE with status 0 (not a
    // throw), and a 504 means a gateway gave up on an upstream that may still have
    // acted. Either way the outcome is unknown (`DQ-STATE-072`) and registration
    // must reconcile before another account-creation request (`DQ-FLOW-004`).
    // Sign-in is deliberately excluded: repeating a sign-in cannot create anything,
    // and its reconciliation would misreport a network fault as bad credentials.
    return errorFor('TIMEOUT_OUTCOME_UNKNOWN', {
      detail: `auth:signUp:${status === 0 ? 'transport' : 'http_504'}`,
      outcomeKnown: false,
    });
  }

  if (intent === 'signUp' && (code === 'user_already_exists' || code === 'email_exists')) {
    // DQ-CAP-004 acceptance criterion 5: reported without leaking whether the
    // existing account belongs to anyone in particular. The copy for this code
    // directs the learner to sign-in; it does not confirm the address.
    return errorFor('DUPLICATE_EMAIL', { detail: 'auth:signUp:email_exists', field: 'email' });
  }

  if (intent === 'signIn' && (code === 'invalid_credentials' || status === 400)) {
    return errorFor('INVALID_CREDENTIALS', { detail: 'auth:signIn:invalid_credentials' });
  }

  if (code === 'weak_password' || code === 'validation_failed') {
    return errorFor('VALIDATION_FAILED', {
      detail: `auth:${intent}:${code}`,
      field: code === 'weak_password' ? 'password' : 'email',
    });
  }

  if (status >= 500) {
    return errorFor('SERVER_UNAVAILABLE', { detail: `auth:${intent}:http_${status}` });
  }

  if (status === 401 || status === 403) {
    return errorFor('SESSION_EXPIRED', { detail: `auth:${intent}:http_${status}` });
  }

  return errorFor('UNKNOWN', { detail: `auth:${intent}:${code === '' ? 'unclassified' : code}` });
}

/** Map a PostgREST failure from a table read or write. */
export function mapPostgrestError(error: PostgrestError, operation: string): AppError {
  // 42501 is insufficient_privilege: RLS or a missing grant refused the row.
  if (error.code === '42501') {
    return errorFor('PERMISSION_DENIED', { detail: `db:${operation}:42501` });
  }
  // 23505 is unique_violation. For an idempotent insert keyed by a composite
  // primary key this is the success case, so callers check for it before
  // treating it as a failure; see recordPolicyAcceptances.
  if (error.code === '23505') {
    return errorFor('VALIDATION_FAILED', { detail: `db:${operation}:23505` });
  }
  if (error.code === 'PGRST301' || error.code === 'PGRST303') {
    return errorFor('SESSION_EXPIRED', { detail: `db:${operation}:${error.code}` });
  }
  if (error.code === 'PGRST116') {
    // No row matched a single-row read. Not an error taxonomy member on its own;
    // callers that can act on absence check for it first.
    return errorFor('UNKNOWN', { detail: `db:${operation}:no_row` });
  }
  return errorFor('SERVER_UNAVAILABLE', { detail: `db:${operation}:${error.code}` });
}

/**
 * True when a PostgREST "error" is really a transport failure.
 *
 * postgrest-js does not throw when `fetch` rejects. It catches the rejection and
 * returns `{ error: { code: '', message: 'FetchError: …' }, status: 0 }`, so a lost
 * response arrives through the same channel as a server refusal. Every real
 * PostgREST or Postgres error carries a code (`PGRST…` or a SQLSTATE); only the
 * transport path leaves it empty. An aborted request (the timeout below) takes the
 * same path.
 */
export function isTransportFailure(error: PostgrestError): boolean {
  return typeof error.code !== 'string' || error.code.length === 0;
}

/**
 * Map a failure from a READ. A transport failure means the read did not happen;
 * nothing can have changed, so the outcome is known.
 */
export function mapReadError(error: PostgrestError, operation: string): AppError {
  if (isTransportFailure(error)) {
    return errorFor('NETWORK_UNAVAILABLE', { detail: `read:${operation}:transport` });
  }
  return mapPostgrestError(error, operation);
}

/**
 * Map a failure from a WRITE.
 *
 * A transport failure after the request was sent leaves the outcome unknown, so it
 * becomes `TIMEOUT_OUTCOME_UNKNOWN` (`DQ-STATE-072`) and must be reconciled by an
 * authoritative read, never repeated blindly (`08` section 8.1 rule 1). A request
 * that never left the device is indistinguishable here, which is why the lesson
 * surfaces check observed connectivity BEFORE sending (`DQ-STATE-107`) and why an
 * unknown outcome that proves to be "not accepted" costs one extra read, nothing more.
 */
export function mapWriteError(error: PostgrestError, operation: string): AppError {
  if (isTransportFailure(error)) {
    return errorFor('TIMEOUT_OUTCOME_UNKNOWN', {
      detail: `write:${operation}:transport`,
      outcomeKnown: false,
    });
  }
  return mapPostgrestError(error, operation);
}

/** True when a PostgREST error means "the row is already there". */
export function isUniqueViolation(error: PostgrestError): boolean {
  return error.code === '23505';
}

/** True when a PostgREST single-row read matched nothing. */
export function isNoRowFound(error: PostgrestError): boolean {
  return error.code === 'PGRST116';
}

/**
 * Map an unexpected thrown value from a READ, where nothing could have changed.
 * The outcome is known: the read did not happen.
 */
export function mapThrownRead(thrown: unknown, operation: string): AppError {
  if (isAbortLike(thrown)) {
    return errorFor('NETWORK_UNAVAILABLE', { detail: `read:${operation}:aborted` });
  }
  return errorFor('NETWORK_UNAVAILABLE', { detail: `read:${operation}:threw` });
}

/**
 * Map an unexpected thrown value from a WRITE.
 *
 * This is the case `06_ARCHITECTURE.md` principle 4 exists for. The client
 * cannot tell whether the server accepted the write before the transport died,
 * so the outcome is unknown, the error is not retryable, and the surface must
 * present `DQ-STATE-072` and reconcile by an authoritative read rather than
 * repeat the write.
 */
export function mapThrownWrite(thrown: unknown, operation: string): AppError {
  return errorFor('TIMEOUT_OUTCOME_UNKNOWN', {
    detail: `write:${operation}:${isAbortLike(thrown) ? 'aborted' : 'threw'}`,
    outcomeKnown: false,
  });
}
