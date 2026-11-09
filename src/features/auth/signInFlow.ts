/**
 * Sign-in orchestration.
 *
 * Authority: `DQ-FLOW-005`; `DQ-CAP-005`; `DQ-CAP-032`.
 *
 * Kept as a plain function over injected dependencies for the same reason as
 * `registerFlow`: the branches worth testing are the failure and reconciliation
 * branches, and testing them through a rendered form would prove less.
 */

import type { AppError, ServiceResult } from '@/lib/errors';
import { errorFor } from '@/lib/errors';
import type { Language } from '@/lib/language';
import type { OwnProfile } from '@/services/profile';
import type { ResolvedSession } from '@/services/session';
import type { FieldError, SignInInput } from '@/validation/account';
import { validateSignIn } from '@/validation/account';

export type SignInDeps = {
  isOffline: () => boolean;
  signIn: (input: { email: string; password: string }) => Promise<ServiceResult<{ userId: string }>>;
  getCurrentSession: () => Promise<ServiceResult<ResolvedSession>>;
  getOwnProfile: (userId: string) => Promise<ServiceResult<OwnProfile | null>>;
};

export type SignInOutcome =
  /**
   * A session exists for the intended account and its authoritative language is
   * known. `DQ-FLOW-005` step 9 and `DQ-CAP-001` acceptance criterion 4: the
   * account preference becomes authoritative over the device-local one.
   */
  | { kind: 'authenticated'; userId: string; language: Language | null }
  /** `DQ-STATE-056`: missing or malformed input, reported per field. */
  | { kind: 'fieldErrors'; errors: FieldError[] }
  /** `DQ-STATE-071`, `090`, `091`, `105`. A definite failure. */
  | { kind: 'failed'; error: AppError }
  /**
   * `DQ-STATE-072`. The transport died after the credentials went out, so a
   * session may exist. `DQ-FLOW-005` recovery: "If session establishment is
   * uncertain, DQ-FLOW-001 must resolve the current session before another
   * sign-in request is sent."
   */
  | { kind: 'outcomeUnknown'; error: AppError }
  /**
   * Authenticated, but the account has no profile row.
   *
   * SPECIFICATION GAP, reported rather than guessed at. It can only arise when an
   * environment has email confirmation enabled, because then `signUp` returns no
   * session and registration cannot reach `create_own_profile`. There is no
   * approved surface in `04_SCREEN_STATE_MATRIX.md` for "signed in, profile
   * incomplete", and inventing one — or silently creating a profile with a
   * fabricated display name — would both be worse than stopping. Protected
   * surfaces are not entered; see `docs/supporting/AI_EXECUTION_LOG.md`
   * (`DQ-AI-006`). Unreachable in the local development environment, where
   * `supabase/config.toml` disables email confirmation.
   */
  | { kind: 'profileSetupIncomplete'; userId: string };

export async function runSignIn(deps: SignInDeps, input: SignInInput): Promise<SignInOutcome> {
  if (deps.isOffline()) {
    // `DQ-FLOW-005` failure path "Offline: Do not accept the sign-in request."
    return { kind: 'failed', error: errorFor('OFFLINE', { detail: 'signIn:offline' }) };
  }

  const validated = validateSignIn(input);
  if (!validated.valid) return { kind: 'fieldErrors', errors: validated.errors };

  const result = await deps.signIn(validated.value);
  if (!result.ok) {
    if (!result.error.outcomeKnown) return { kind: 'outcomeUnknown', error: result.error };
    return { kind: 'failed', error: result.error };
  }

  return resolveAuthenticatedAccount(deps, result.data.userId);
}

/**
 * Reconcile an uncertain sign-in outcome by an authoritative session read.
 *
 * Never re-sends credentials. `DQ-FLOW-005` recovery rules require session
 * resolution to happen first, and re-sending would also count against the
 * rate limit the learner may already have hit.
 */
export async function reconcileSignIn(deps: SignInDeps): Promise<SignInOutcome> {
  if (deps.isOffline()) {
    return { kind: 'failed', error: errorFor('OFFLINE', { detail: 'signIn:reconcile:offline' }) };
  }

  const session = await deps.getCurrentSession();
  if (!session.ok) return { kind: 'failed', error: session.error };
  if (session.data.kind === 'none') {
    // Resolved, and there is no session. That is a definite answer, so it is
    // reported as a failure the learner can act on rather than left uncertain.
    return { kind: 'failed', error: errorFor('INVALID_CREDENTIALS', { detail: 'signIn:reconcile:no_session' }) };
  }
  return resolveAuthenticatedAccount(deps, session.data.userId);
}

/**
 * Read the authoritative account language once a session exists.
 *
 * A failed profile read does NOT invalidate the session. `DQ-FLOW-005` recovery:
 * "Successful sign-in followed by a progress-load failure must preserve the valid
 * session while progress recovery is attempted." So the outcome is still
 * `authenticated`, with a null language meaning "not yet reconciled" — the
 * device-local preference keeps rendering until a later read succeeds.
 */
async function resolveAuthenticatedAccount(
  deps: SignInDeps,
  userId: string,
): Promise<SignInOutcome> {
  const profile = await deps.getOwnProfile(userId);

  if (profile.ok) {
    if (profile.data === null) return { kind: 'profileSetupIncomplete', userId };
    return { kind: 'authenticated', userId, language: profile.data.language };
  }

  if (profile.error.code === 'PERMISSION_DENIED' || profile.error.code === 'SESSION_EXPIRED') {
    // `DQ-FLOW-005` failure path "Permission denied after authentication: Do not
    // expose protected progress. End the unusable session." The caller ends it;
    // this reports the reason.
    return { kind: 'failed', error: profile.error };
  }

  // Any other read failure leaves the session valid with the language
  // unreconciled. `DQ-FLOW-005` recovery: "Successful sign-in followed by a
  // progress-load failure must preserve the valid session while progress recovery
  // is attempted."
  return { kind: 'authenticated', userId, language: null };
}
