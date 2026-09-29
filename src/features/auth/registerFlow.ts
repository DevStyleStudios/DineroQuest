/**
 * Registration orchestration.
 *
 * Authority: `DQ-FLOW-004`; `DQ-CAP-004`; `DQ-CAP-011`; `DQ-STATE-070`–`074`.
 *
 * WHY THIS IS A PLAIN FUNCTION. Registration is three writes that cannot be made
 * atomic from a client — the Auth account, the profile row, and the consent rows
 * — and `DQ-FLOW-004` specifies distinct behaviour for a failure at each point,
 * including one state ("account created but confirmation failed") that must not
 * be reported as a failure at all. That logic is the part most worth testing and
 * the part least worth testing through a rendered component, so it lives here as
 * a function over injected service dependencies. `useRegister` is a thin shell
 * over it.
 *
 * THE RULE THAT SHAPES EVERYTHING BELOW. `DQ-FLOW-004` recovery rules:
 * "Outcome-unknown registration must be reconciled before another
 * account-creation request is made." A caller therefore never retries by calling
 * `runRegistration` again after an unknown outcome — it calls
 * `reconcileRegistration`, which resolves the authoritative session and never
 * calls `signUp`. `DQ-CAP-004` acceptance criterion 6 is exactly this.
 *
 * Every step after the Auth account is idempotent by server design:
 * `create_own_profile` returns `already_exists`, and `policy_acceptances` has a
 * composite primary key over `(user_id, policy_type, policy_version)`. So
 * resuming a half-finished registration is safe and cannot double anything.
 */

import type { AppError } from '@/lib/errors';
import { errorFor } from '@/lib/errors';
import type { Language } from '@/lib/language';
import type { PolicyType } from '@/lib/policy';
import type { ServiceResult } from '@/lib/errors';
import type { CreateProfileOutcome, SignUpResult } from '@/services/auth';
import type { OwnProfile } from '@/services/profile';
import type { ResolvedSession } from '@/services/session';
import type { FieldError, RegistrationInput } from '@/validation/account';
import { validateRegistration } from '@/validation/account';

/**
 * The service surface registration needs. Injected so the orchestration can be
 * tested against every branch `DQ-FLOW-004` enumerates without a network.
 */
export type RegistrationDeps = {
  isOffline: () => boolean;
  getCurrentSession: () => Promise<ServiceResult<ResolvedSession>>;
  signUp: (input: { email: string; password: string }) => Promise<ServiceResult<SignUpResult>>;
  createOwnProfile: (input: {
    displayName: string;
    language: Language;
  }) => Promise<ServiceResult<CreateProfileOutcome>>;
  recordPolicyAcceptances: (input: {
    userId: string;
    policyTypes?: readonly PolicyType[];
  }) => Promise<ServiceResult<null>>;
  hasAllRequiredPolicyAcceptances: (input: { userId: string }) => Promise<ServiceResult<boolean>>;
  /** Authoritative read of the required policy rows not yet recorded. */
  missingPolicyAcceptances: (input: { userId: string }) => Promise<ServiceResult<PolicyType[]>>;
  getOwnProfile: (userId: string) => Promise<ServiceResult<OwnProfile | null>>;
  /**
   * Used only by reconciliation, as the non-creating account check after an
   * uncertain `signUp` (see `reconcileRegistration`).
   */
  signIn: (input: { email: string; password: string }) => Promise<ServiceResult<{ userId: string }>>;
};

export type RegistrationOutcome =
  /** `DQ-STATE-070`. The account, profile, and consent records all exist. */
  | { kind: 'registered'; userId: string; language: Language }
  /**
   * `DQ-STATE-074`. The account exists; no session could be established, so the
   * profile and consent steps could not run. `DQ-CAP-004` acceptance criterion 7
   * requires routing to sign-in with an accurate explanation, never an error
   * implying no account exists.
   */
  | { kind: 'sessionUnavailable' }
  /** `DQ-STATE-056`. Field-level problems, including the safe duplicate-email reply. */
  | { kind: 'fieldErrors'; errors: FieldError[] }
  /** `DQ-STATE-071`, `090`, `091`, `105`, `107`. A definite failure. */
  | { kind: 'failed'; error: AppError }
  /**
   * `DQ-STATE-072`. The outcome is genuinely unknown. The surface must not offer
   * a plain retry; it offers reconciliation.
   */
  | { kind: 'outcomeUnknown'; error: AppError }
  /**
   * `DQ-STATE-071`, reached only by reconciliation. After an uncertain `signUp`
   * there was no session, and the authoritative account check — signing in with
   * the details still in the form — found no account those details open. So no
   * account exists that this learner can use with them, and a new submission is
   * safe. Deliberately worded (see copy) so it neither claims an account was
   * created nor says whether the email address has one.
   */
  | { kind: 'accountNotConfirmed' };

const DUPLICATE_EMAIL_FIELD_ERROR: FieldError = {
  field: 'email',
  messageKey: 'state.056.duplicateEmail',
};

/**
 * Run registration.
 *
 * Step order matters and is taken from `DQ-FLOW-004`:
 *
 *  1. Offline is checked FIRST and no request is attempted. The flow's failure
 *     path is explicit: "Network unavailable before submission: Do not attempt
 *     account creation." Note this is an observed connectivity fact supplied by
 *     the caller, never inferred from a failed request, which
 *     `06_ARCHITECTURE.md` section 8 prohibits.
 *  2. Input is validated locally so that a malformed email never becomes a
 *     request ("Invalid email: Explain the format requirement without sending a
 *     request").
 *  3. The current session is resolved BEFORE `signUp`. If a session already
 *     exists, a previous attempt got that far, and calling `signUp` again would
 *     risk a second account. This is what makes an ordinary retry safe.
 *  4. `signUp`, then the two idempotent server steps.
 *  5. Consent is confirmed by an authoritative read, because a blind insert and
 *     a duplicate-key rejection look identical from here, and `DQ-FLOW-004`
 *     forbids protected use while a required consent record is unconfirmed.
 */
export async function runRegistration(
  deps: RegistrationDeps,
  input: RegistrationInput,
): Promise<RegistrationOutcome> {
  if (deps.isOffline()) {
    return { kind: 'failed', error: errorFor('OFFLINE', { detail: 'register:offline' }) };
  }

  const validated = validateRegistration(input);
  if (!validated.valid) return { kind: 'fieldErrors', errors: validated.errors };

  const session = await deps.getCurrentSession();
  if (!session.ok) return { kind: 'failed', error: session.error };

  if (session.data.kind === 'authenticated') {
    // A prior attempt already created the account and a session. Resume the
    // remaining steps instead of creating a second account, reading first.
    return finishRegistration(deps, session.data.userId, validated.value.displayName, input.language, 'resume');
  }

  const created = await deps.signUp({
    email: validated.value.email,
    password: validated.value.password,
  });

  if (!created.ok) {
    if (created.error.code === 'DUPLICATE_EMAIL') {
      return { kind: 'fieldErrors', errors: [DUPLICATE_EMAIL_FIELD_ERROR] };
    }
    if (!created.error.outcomeKnown) return { kind: 'outcomeUnknown', error: created.error };
    return { kind: 'failed', error: created.error };
  }

  if (created.data.likelyExistingAccount) {
    // Supabase obfuscates an existing address this way when confirmation is on.
    // Reported with the same non-committal copy as an explicit duplicate, so the
    // reply confirms nothing about the address either way.
    return { kind: 'fieldErrors', errors: [DUPLICATE_EMAIL_FIELD_ERROR] };
  }

  if (!created.data.sessionEstablished) {
    return { kind: 'sessionUnavailable' };
  }

  return finishRegistration(deps, created.data.userId, validated.value.displayName, input.language, 'fresh');
}

/**
 * Reconcile an uncertain registration outcome.
 *
 * This NEVER calls `signUp`. It asks the authoritative system what happened and
 * acts on the answer, which is what `DQ-FLOW-004` means by reconciling before
 * another account-creation request is made.
 *
 * 1. A resolved session means the account exists and the remaining steps can
 *    finish — in `resume` mode, which READS the profile and the consent records first
 *    and writes only what those reads prove missing. A write whose reply was lost is
 *    therefore confirmed by a read, never sent again blindly.
 *
 * 2. No session. After an uncertain `signUp` this is expected either way: when the
 *    reply is lost, the session tokens it carried are lost with it, whether or not
 *    the account was created. So the absence of a session proves nothing, and saying
 *    "your account was created" (or that it was not) would be a guess. `DQ-FLOW-004`
 *    says how to find out: "Reconcile by checking whether the account or registration
 *    transaction was accepted", and "If the account already exists after an uncertain
 *    response, the learner proceeds through sign-in or safe session restoration". The
 *    check is a sign-in with the email and password still held by the active form
 *    (`DQ-FLOW-004` allows the password "for the active registration context"). It
 *    creates nothing, and it reveals nothing the sign-in screen does not: it answers
 *    only whether these exact details open an account, never whether the email
 *    address has one.
 *      - It signs in → the account exists; registration finishes in `resume` mode.
 *      - Invalid credentials → no account these details open; `accountNotConfirmed`,
 *        after which a new submission is safe (a duplicate address is still caught by
 *        `signUp` itself, with the same non-committal reply as always).
 *      - Anything else (rate limit, network, server) → still unknown.
 *
 * Offline, or a session read that fails, leaves the outcome unknown too: returning a
 * failure there would re-enable a plain submit, which could send a second
 * account-creation request before this one was reconciled.
 */
export async function reconcileRegistration(
  deps: RegistrationDeps,
  input: RegistrationInput,
): Promise<RegistrationOutcome> {
  if (deps.isOffline()) {
    return { kind: 'outcomeUnknown', error: errorFor('OFFLINE', { detail: 'register:reconcile:offline' }) };
  }

  const session = await deps.getCurrentSession();
  if (!session.ok) return { kind: 'outcomeUnknown', error: session.error };

  const displayName = input.displayName.trim();
  if (session.data.kind === 'authenticated') {
    return finishRegistration(deps, session.data.userId, displayName, input.language, 'resume');
  }

  const validated = validateRegistration(input);
  if (!validated.valid) {
    // The form changed after the uncertain submit and no longer holds usable
    // details, so the check cannot run. Still unknown; nothing is sent.
    return {
      kind: 'outcomeUnknown',
      error: errorFor('UNKNOWN', { detail: 'register:reconcile:form_changed', outcomeKnown: false }),
    };
  }

  const check = await deps.signIn({ email: validated.value.email, password: validated.value.password });
  if (check.ok) {
    return finishRegistration(deps, check.data.userId, validated.value.displayName, input.language, 'resume');
  }
  if (check.error.code === 'INVALID_CREDENTIALS') return { kind: 'accountNotConfirmed' };
  // The check itself did not answer. The error is kept so a rate limit can be
  // stated as one (`DQ-STATE-091`); the outcome stays unknown either way.
  return { kind: 'outcomeUnknown', error: check.error };
}

/**
 * The two idempotent server steps plus the authoritative consent check.
 *
 * Runs with a confirmed session and a confirmed account identifier.
 *
 * `fresh` follows a `signUp` that just succeeded, so nothing can exist yet and the
 * writes go straight out. `resume` follows an earlier attempt whose outcome is not
 * known — a reconciliation, or a session found already in place — so each step is
 * READ first and written only when the read proves it missing (`DQ-FLOW-004`: an
 * outcome-unknown registration is reconciled, not repeated). Both writes are also
 * idempotent on the server, so even a lost race cannot double anything; the reads are
 * what make the reconciliation truthful rather than merely harmless. A read that
 * cannot be completed leaves the outcome unknown.
 */
async function finishRegistration(
  deps: RegistrationDeps,
  userId: string,
  displayName: string,
  language: Language,
  mode: 'fresh' | 'resume',
): Promise<RegistrationOutcome> {
  let profileExists = false;
  if (mode === 'resume') {
    const existing = await deps.getOwnProfile(userId);
    if (!existing.ok) return { kind: 'outcomeUnknown', error: existing.error };
    profileExists = existing.data !== null;
  }

  const profile = profileExists ? null : await deps.createOwnProfile({ displayName, language });
  if (profile !== null && !profile.ok) {
    if (profile.error.code === 'VALIDATION_FAILED' && profile.error.field === 'display_name') {
      // The server rejected a display name the local schema accepted. Surfaced
      // against that field so the learner can correct it, rather than as a
      // generic failure.
      return {
        kind: 'fieldErrors',
        errors: [{ field: 'displayName', messageKey: 'validation.required' }],
      };
    }
    if (profile.error.code === 'VALIDATION_FAILED') {
      // A server rejection of the language is not correctable at a form field:
      // the surface only ever offers the two supported values, so this means the
      // client and the database disagree about the supported set. Reported as a
      // failure rather than blamed on a field the learner cannot fix.
      return { kind: 'failed', error: profile.error };
    }
    if (!profile.error.outcomeKnown) return { kind: 'outcomeUnknown', error: profile.error };
    return { kind: 'failed', error: profile.error };
  }

  let policyTypes: readonly PolicyType[] | undefined;
  if (mode === 'resume') {
    const missing = await deps.missingPolicyAcceptances({ userId });
    if (!missing.ok) return { kind: 'outcomeUnknown', error: missing.error };
    if (missing.data.length === 0) return registered(deps, userId, language);
    policyTypes = missing.data;
  }

  const consent = await deps.recordPolicyAcceptances(
    policyTypes === undefined ? { userId } : { userId, policyTypes },
  );
  if (!consent.ok) {
    if (!consent.error.outcomeKnown) return { kind: 'outcomeUnknown', error: consent.error };
    return { kind: 'failed', error: consent.error };
  }

  const confirmed = await deps.hasAllRequiredPolicyAcceptances({ userId });
  if (!confirmed.ok) {
    // The records may well be there; this client could not confirm it. Reported
    // as unknown rather than failed, because `DQ-FLOW-004` forbids protected use
    // while consent is unconfirmed AND forbids describing an uncertain outcome as
    // a definite failure.
    return { kind: 'outcomeUnknown', error: confirmed.error };
  }
  if (!confirmed.data) {
    return {
      kind: 'failed',
      error: errorFor('UNKNOWN', { detail: 'register:consent_not_recorded' }),
    };
  }

  return registered(deps, userId, language);
}

async function registered(
  deps: RegistrationDeps,
  userId: string,
  language: Language,
): Promise<RegistrationOutcome> {
  // The account's own language preference is authoritative from here on
  // (`06_ARCHITECTURE.md` section 8). It is read back rather than assumed, so
  // that an `already_exists` profile created by an earlier attempt in the other
  // language wins over what this form happened to hold.
  const stored = await deps.getOwnProfile(userId);
  const resolvedLanguage = stored.ok && stored.data !== null ? stored.data.language : language;

  return { kind: 'registered', userId, language: resolvedLanguage };
}
