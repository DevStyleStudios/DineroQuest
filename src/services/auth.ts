/**
 * Account creation, sign-in, and the registration-time writes.
 *
 * Authority: `06_ARCHITECTURE.md` section 9.2 (`signUp`, `signIn`);
 * `07_DATABASE_AND_PRIVACY.md` section 8 (`create_own_profile`) and section 6.2
 * (insert-self on `policy_acceptances`); `DQ-DEC-006` (registration uses the
 * `create_own_profile` RPC, not Auth display-name metadata).
 *
 * The display name is deliberately NOT passed to Supabase Auth. `DQ-DEC-006`
 * requires it to exist in exactly one place, `public.profiles`, reached through
 * an ownership-validating RPC. Putting it in `auth.users.raw_user_meta_data` as
 * well would make the field inventory in `07` section 13 inaccurate and would
 * place a learner-entered value outside the table whose RLS protects it.
 */

import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import type { Language } from '@/lib/language';
import { requiredPolicyAcceptances, type PolicyType } from '@/lib/policy';
import { getSupabaseClient } from './supabaseClient';

import {
  isUniqueViolation,
  mapAuthError,
  mapReadError,
  mapThrownWrite,
  mapWriteError,
} from './mapErrors';

export type SignUpResult = {
  userId: string;
  /**
   * True when the reply has the shape Supabase returns for an address that is
   * ALREADY registered while email confirmation is enabled: a user object with
   * an empty `identities` array and no error. Supabase does that deliberately,
   * so that a caller cannot enumerate registered addresses.
   *
   * It is surfaced rather than ignored because `DQ-CAP-004` acceptance criterion
   * 5 requires a duplicate email to be reported, and criterion 4 plus
   * `DQ-FLOW-004` require that it never create a second account. The message the
   * learner sees is the same non-committal "if you already have an account, sign
   * in" copy used for an explicit duplicate, so nothing is confirmed either way.
   */
  likelyExistingAccount: boolean;
  /**
   * False when the account exists but no session was established — the case
   * `DQ-FLOW-004` describes as "Account created but confirmation failed" and
   * `DQ-CAP-004` acceptance criterion 7 requires routing to sign-in for, with
   * an accurate explanation rather than an error implying no account exists.
   *
   * It happens whenever email confirmation is enabled for the environment.
   */
  sessionEstablished: boolean;
};

/**
 * Create the Auth account only.
 *
 * The profile and the consent records are separate, idempotent steps, because
 * the three cannot be made atomic from a client and pretending otherwise would
 * hide a partial failure. `DQ-FLOW-004` names that partial state explicitly:
 * "If the account exists but a required consent record is not confirmed,
 * protected use must not proceed until the state is reconciled." The
 * orchestration and that rule live in `src/features/auth/registerFlow.ts`.
 */
export async function signUp(input: {
  email: string;
  password: string;
}): Promise<ServiceResult<SignUpResult>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'auth:signUp:unconfigured' }));
  }

  try {
    const { data, error } = await client.auth.signUp({
      email: input.email,
      password: input.password,
    });
    if (error !== null) return fail(mapAuthError(error, 'signUp'));

    const userId = data.user?.id;
    if (typeof userId !== 'string' || userId.length === 0) {
      // No identifier and no error is not a state this client can interpret.
      // It is reported as unknown-outcome rather than guessed at, because an
      // account may exist.
      return fail(
        errorFor('TIMEOUT_OUTCOME_UNKNOWN', {
          detail: 'auth:signUp:no_user_returned',
          outcomeKnown: false,
        }),
      );
    }

    return ok({
      userId,
      sessionEstablished: data.session !== null,
      likelyExistingAccount: (data.user?.identities ?? []).length === 0,
    });
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, 'auth:signUp'));
  }
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<ServiceResult<{ userId: string }>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'auth:signIn:unconfigured' }));
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });
    if (error !== null) return fail(mapAuthError(error, 'signIn'));

    const userId = data.user?.id;
    if (typeof userId !== 'string' || userId.length === 0) {
      return fail(errorFor('UNKNOWN', { detail: 'auth:signIn:no_user_returned' }));
    }
    return ok({ userId });
  } catch (thrown) {
    // Sign-in creates a session, so a dead transport leaves the outcome open:
    // a session may exist on the next resolution. `DQ-FLOW-005` requires
    // DQ-FLOW-001 to resolve the current session before another sign-in
    // request is sent.
    return fail(mapThrownWrite(thrown, 'auth:signIn'));
  }
}

export type CreateProfileOutcome = 'created' | 'already_exists';

/**
 * Create the calling learner's profile through the approved RPC.
 *
 * The row identifier is taken from `auth.uid()` inside the function and is not a
 * parameter, so there is no identifier for a caller to substitute. The RPC is
 * idempotent: a retried registration returns `already_exists` rather than
 * failing or creating a second row, which is what makes the orchestration in
 * `registerFlow` safe to re-run after an uncertain outcome.
 */
export async function createOwnProfile(input: {
  displayName: string;
  language: Language;
}): Promise<ServiceResult<CreateProfileOutcome>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'rpc:create_own_profile:unconfigured' }));
  }

  try {
    const { data, error } = await client.rpc('create_own_profile', {
      p_display_name: input.displayName,
      p_language: input.language,
    });
    // `mapWriteError`, not `mapPostgrestError`: postgrest-js returns a dead transport
    // as an error VALUE (`code: ''`), so a reply lost after the profile was created
    // must be an unknown outcome, never a definite failure (see `DQ-AI-010`).
    if (error !== null) return fail(mapWriteError(error, 'rpc:create_own_profile'));

    const status = readStatus(data);
    switch (status) {
      case 'created':
        return ok('created');
      case 'already_exists':
        return ok('already_exists');
      case 'not_authenticated':
        return fail(
          errorFor('SESSION_EXPIRED', { detail: 'rpc:create_own_profile:not_authenticated' }),
        );
      case 'validation_failed':
        return fail(
          errorFor('VALIDATION_FAILED', {
            detail: 'rpc:create_own_profile:validation_failed',
            ...(readField(data) === null ? {} : { field: readField(data) as string }),
          }),
        );
      default:
        return fail(
          errorFor('UNKNOWN', { detail: `rpc:create_own_profile:status_${status ?? 'absent'}` }),
        );
    }
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, 'rpc:create_own_profile'));
  }
}

/**
 * Record acceptance of every required policy version.
 *
 * `07_DATABASE_AND_PRIVACY.md` section 6.2 grants `insert` on
 * `policy_acceptances` to the owning account, so this is a direct insert rather
 * than an RPC: no protected decision is involved, the row's ownership is
 * enforced by the insert policy's `with check`, and the composite primary key
 * `(user_id, policy_type, policy_version)` makes a retry incapable of creating a
 * duplicate (`DQ-CAP-011` acceptance criterion 3).
 *
 * A unique violation is therefore the SUCCESS path on a retry, not a failure.
 * The insert is per row so that one already-present record cannot mask a second
 * one that is genuinely missing.
 *
 * `policyTypes` restricts the insert to the rows a reconciliation read proved
 * missing, so a row that already landed is not sent again. Omitted, every required
 * row is inserted — the first-attempt path, where nothing can exist yet.
 */
export async function recordPolicyAcceptances(input: {
  userId: string;
  policyTypes?: readonly PolicyType[];
}): Promise<ServiceResult<null>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:policy_acceptances:unconfigured' }));
  }

  const wanted = input.policyTypes;
  const rows = requiredPolicyAcceptances().filter((r) => wanted === undefined || wanted.includes(r.policyType));

  for (const acceptance of rows) {
    try {
      const { error } = await client.from('policy_acceptances').insert({
        user_id: input.userId,
        policy_type: acceptance.policyType,
        policy_version: acceptance.policyVersion,
      });
      if (error !== null && !isUniqueViolation(error)) {
        // A lost reply is an unknown outcome: the row may have been written.
        return fail(mapWriteError(error, `db:policy_acceptances:${acceptance.policyType}`));
      }
    } catch (thrown) {
      return fail(mapThrownWrite(thrown, `db:policy_acceptances:${acceptance.policyType}`));
    }
  }

  return ok(null);
}

/**
 * Whether every required consent record exists for this account.
 *
 * Used to reconcile the partial state `DQ-FLOW-004` names: the account exists
 * but a consent record is unconfirmed. An authoritative read answers it; a
 * blind re-insert would not, because a unique violation and a successful insert
 * are indistinguishable to the learner.
 */
export async function hasAllRequiredPolicyAcceptances(input: {
  userId: string;
}): Promise<ServiceResult<boolean>> {
  const missing = await missingPolicyAcceptances(input);
  return missing.ok ? ok(missing.data.length === 0) : missing;
}

/**
 * The required policy types this account has NOT yet accepted at the required
 * version — the authoritative read registration reconciles against.
 */
export async function missingPolicyAcceptances(input: {
  userId: string;
}): Promise<ServiceResult<PolicyType[]>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:policy_acceptances:unconfigured' }));
  }

  try {
    const { data, error } = await client
      .from('policy_acceptances')
      .select('policy_type, policy_version')
      .eq('user_id', input.userId);
    if (error !== null) return fail(mapReadError(error, 'db:policy_acceptances:select'));

    const present = new Set((data ?? []).map((row) => `${row.policy_type}|${row.policy_version}`));
    return ok(
      requiredPolicyAcceptances()
        .filter((r) => !present.has(`${r.policyType}|${r.policyVersion}`))
        .map((r) => r.policyType),
    );
  } catch {
    return fail(errorFor('NETWORK_UNAVAILABLE', { detail: 'db:policy_acceptances:select:threw' }));
  }
}

/** Read the `status` discriminant out of an RPC's jsonb result. */
function readStatus(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const status = (data as { status?: unknown }).status;
  return typeof status === 'string' ? status : null;
}

function readField(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const field = (data as { field?: unknown }).field;
  return typeof field === 'string' ? field : null;
}
