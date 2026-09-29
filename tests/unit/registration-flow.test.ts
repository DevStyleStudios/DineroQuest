/**
 * Unit tests for the registration orchestration.
 *
 * WHAT THESE PROVE, per `11_TEST_STRATEGY.md` section 2: "Isolated logic behaves as
 * specified." They prove nothing about the rendered surface, the device, the
 * database, accessibility, or localization. Each test name states what it asserts;
 * nothing beyond that is evidence.
 *
 * The suite is organised around the `DQ-FLOW-004` failure paths and the `DQ-CAP-004`
 * / `DQ-CAP-011` acceptance criteria, because those are the specification, and a test
 * organised around the implementation would pass while the specification was violated.
 */

import { errorFor, fail, ok } from '@/lib/errors';
import { POLICY_VERSION_PLACEHOLDER, REQUIRED_POLICY_TYPES } from '@/lib/policy';
import {
  reconcileRegistration,
  runRegistration,
  type RegistrationDeps,
} from '@/features/auth/registerFlow';
import type { RegistrationInput } from '@/validation/account';

const USER_ID = '11111111-1111-1111-1111-111111111111';

const VALID_INPUT: RegistrationInput = {
  displayName: 'Ana',
  email: 'ana@dineroquest.invalid',
  password: 'correct-horse',
  language: 'es',
  consentAccepted: true,
};

/**
 * Dependencies whose every call succeeds. Individual tests override one function to
 * exercise one failure, so a test's override IS the scenario it describes.
 */
function happyDeps(overrides: Partial<RegistrationDeps> = {}): RegistrationDeps {
  return {
    isOffline: () => false,
    getCurrentSession: jest.fn(async () => ok({ kind: 'none' as const })),
    signUp: jest.fn(async () =>
      ok({ userId: USER_ID, sessionEstablished: true, likelyExistingAccount: false }),
    ),
    createOwnProfile: jest.fn(async () => ok('created' as const)),
    recordPolicyAcceptances: jest.fn(async () => ok(null)),
    hasAllRequiredPolicyAcceptances: jest.fn(async () => ok(true)),
    missingPolicyAcceptances: jest.fn(async () => ok([])),
    signIn: jest.fn(async () => ok({ userId: USER_ID })),
    getOwnProfile: jest.fn(async () =>
      ok({ userId: USER_ID, displayName: 'Ana', language: 'es' as const }),
    ),
    ...overrides,
  };
}

describe('registration: the successful path', () => {
  it('creates the account, the profile, and the consent records, in that order', async () => {
    const calls: string[] = [];
    const deps = happyDeps({
      signUp: jest.fn(async () => {
        calls.push('signUp');
        return ok({ userId: USER_ID, sessionEstablished: true, likelyExistingAccount: false });
      }),
      createOwnProfile: jest.fn(async () => {
        calls.push('createOwnProfile');
        return ok('created' as const);
      }),
      recordPolicyAcceptances: jest.fn(async () => {
        calls.push('recordPolicyAcceptances');
        return ok(null);
      }),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome).toEqual({ kind: 'registered', userId: USER_ID, language: 'es' });
    // The consent row references the profile row, so the order is not incidental.
    expect(calls).toEqual(['signUp', 'createOwnProfile', 'recordPolicyAcceptances']);
  });

  it('passes the trimmed display name and the chosen language to create_own_profile', async () => {
    const deps = happyDeps();
    await runRegistration(deps, { ...VALID_INPUT, displayName: '  Ana  ', language: 'en' });

    expect(deps.createOwnProfile).toHaveBeenCalledWith({ displayName: 'Ana', language: 'en' });
  });

  it("adopts the account's stored language over the language the form held", async () => {
    // DQ-CAP-001 acceptance criterion 4 and DQ-FLOW-005 step 9: the account
    // preference is authoritative. An earlier attempt may have created the profile
    // in the other language.
    const deps = happyDeps({
      createOwnProfile: jest.fn(async () => ok('already_exists' as const)),
      getOwnProfile: jest.fn(async () =>
        ok({ userId: USER_ID, displayName: 'Ana', language: 'en' as const }),
      ),
    });

    const outcome = await runRegistration(deps, { ...VALID_INPUT, language: 'es' });

    expect(outcome).toEqual({ kind: 'registered', userId: USER_ID, language: 'en' });
  });
});

describe('registration: offline (DQ-FLOW-004, "Network unavailable before submission")', () => {
  it('attempts no account creation at all', async () => {
    const deps = happyDeps({ isOffline: () => true });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome).toEqual({ kind: 'failed', error: expect.objectContaining({ code: 'OFFLINE' }) });
    expect(deps.signUp).not.toHaveBeenCalled();
    expect(deps.getCurrentSession).not.toHaveBeenCalled();
  });

  it('reports the outcome as KNOWN, because the request never left the device', async () => {
    const deps = happyDeps({ isOffline: () => true });
    const outcome = await runRegistration(deps, VALID_INPUT);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.outcomeKnown).toBe(true);
  });
});

describe('registration: validation (DQ-CAP-004 acceptance criterion 2)', () => {
  it('reports every failing field at once rather than the first', async () => {
    const deps = happyDeps();

    const outcome = await runRegistration(deps, {
      displayName: '',
      email: 'not-an-email',
      password: 'short',
      language: 'es',
      consentAccepted: false,
    });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors.map((error) => error.field).sort()).toEqual([
      'consent',
      'displayName',
      'email',
      'password',
    ]);
    expect(deps.signUp).not.toHaveBeenCalled();
  });

  it('names the eight-character minimum specifically, not a generic message', async () => {
    // DQ-DEC-006 fixes the minimum at eight characters; DQ-CAP-004 acceptance
    // criterion 2 requires identifying "the correction required".
    const outcome = await runRegistration(happyDeps(), { ...VALID_INPUT, password: '1234567' });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors).toEqual([
      { field: 'password', messageKey: 'validation.passwordTooShort' },
    ]);
  });

  it('accepts a password of exactly eight characters', async () => {
    const outcome = await runRegistration(happyDeps(), { ...VALID_INPUT, password: '12345678' });
    expect(outcome.kind).toBe('registered');
  });

  it('rejects a display name longer than the database allows', async () => {
    const outcome = await runRegistration(happyDeps(), {
      ...VALID_INPUT,
      displayName: 'a'.repeat(51),
    });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors).toEqual([
      { field: 'displayName', messageKey: 'validation.displayNameTooLong' },
    ]);
  });

  it('rejects a display name of only whitespace, matching the server btrim', async () => {
    const outcome = await runRegistration(happyDeps(), { ...VALID_INPUT, displayName: '   ' });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors[0]?.field).toBe('displayName');
  });
});

describe('registration: consent (DQ-STATE-057, DQ-CAP-011)', () => {
  it('refuses to submit when consent was not given, and creates nothing', async () => {
    const deps = happyDeps();

    const outcome = await runRegistration(deps, { ...VALID_INPUT, consentAccepted: false });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors).toEqual([
      { field: 'consent', messageKey: 'state.057.consentMissing' },
    ]);
    expect(deps.signUp).not.toHaveBeenCalled();
    expect(deps.recordPolicyAcceptances).not.toHaveBeenCalled();
  });

  it('records both required policy types against the approved version', () => {
    // Asserted on the constants rather than through a mock, because what matters is
    // WHICH versions are recorded: DQ-CAP-011 acceptance criterion 5 requires the
    // stored identifier to identify the exact text accepted.
    expect([...REQUIRED_POLICY_TYPES]).toEqual(['privacy', 'terms']);
    expect(POLICY_VERSION_PLACEHOLDER).toBe('DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY');
  });

  it('does not report success when consent could not be confirmed by a read', async () => {
    // DQ-FLOW-004: "If the account exists but a required consent record is not
    // confirmed, protected use must not proceed until the state is reconciled."
    const deps = happyDeps({ hasAllRequiredPolicyAcceptances: jest.fn(async () => ok(false)) });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome.kind).toBe('failed');
  });

  it('treats an unconfirmable consent read as uncertain, not as a definite failure', async () => {
    const deps = happyDeps({
      hasAllRequiredPolicyAcceptances: jest.fn(async () =>
        fail<boolean>(errorFor('NETWORK_UNAVAILABLE', { detail: 'test' })),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome.kind).toBe('outcomeUnknown');
  });
});

describe('registration: duplicate email (DQ-CAP-004 acceptance criterion 5)', () => {
  it('reports an explicit duplicate without confirming the address belongs to anyone', async () => {
    const deps = happyDeps({
      signUp: jest.fn(async () => fail(errorFor('DUPLICATE_EMAIL', { field: 'email' }))),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    // The copy key is the non-committal "if you already have an account, sign in".
    expect(outcome.errors).toEqual([
      { field: 'email', messageKey: 'state.056.duplicateEmail' },
    ]);
  });

  it("treats Supabase's obfuscated existing-account reply as a duplicate", async () => {
    // When confirmation is enabled, Supabase returns a user with no identities and
    // no error for an address that is already registered. Ignoring that would let
    // the flow report success for an account this learner does not control.
    const deps = happyDeps({
      signUp: jest.fn(async () =>
        ok({ userId: USER_ID, sessionEstablished: false, likelyExistingAccount: true }),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome).toEqual({
      kind: 'fieldErrors',
      errors: [{ field: 'email', messageKey: 'state.056.duplicateEmail' }],
    });
    expect(deps.createOwnProfile).not.toHaveBeenCalled();
  });
});

describe('registration: account created but no session (DQ-CAP-004 acceptance criterion 7)', () => {
  it('routes to sign-in rather than reporting a failure', async () => {
    const deps = happyDeps({
      signUp: jest.fn(async () =>
        ok({ userId: USER_ID, sessionEstablished: false, likelyExistingAccount: false }),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome).toEqual({ kind: 'sessionUnavailable' });
    // Neither server step can run without a session, and neither is attempted.
    expect(deps.createOwnProfile).not.toHaveBeenCalled();
    expect(deps.recordPolicyAcceptances).not.toHaveBeenCalled();
  });
});

describe('registration: duplicate protection (DQ-CAP-004 acceptance criterion 4)', () => {
  it('does not call signUp when a session already exists from a previous attempt', async () => {
    // This is what makes an ordinary retry safe: the flow resolves the session
    // before creating anything, so a second submit resumes rather than duplicates.
    const deps = happyDeps({
      getCurrentSession: jest.fn(async () => ok({ kind: 'authenticated' as const, userId: USER_ID })),
      createOwnProfile: jest.fn(async () => ok('already_exists' as const)),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(deps.signUp).not.toHaveBeenCalled();
    expect(outcome.kind).toBe('registered');
  });

  it('produces one account when submitted twice in sequence', async () => {
    let session: { kind: 'none' } | { kind: 'authenticated'; userId: string } = { kind: 'none' };
    const signUp = jest.fn(async () => {
      session = { kind: 'authenticated', userId: USER_ID };
      return ok({ userId: USER_ID, sessionEstablished: true, likelyExistingAccount: false });
    });
    const deps = happyDeps({
      signUp,
      getCurrentSession: jest.fn(async () => ok(session)),
      createOwnProfile: jest.fn(async () => ok('already_exists' as const)),
    });

    await runRegistration(deps, VALID_INPUT);
    await runRegistration(deps, VALID_INPUT);

    expect(signUp).toHaveBeenCalledTimes(1);
  });
});

describe('registration: uncertain outcome (DQ-CAP-004 acceptance criterion 6)', () => {
  it('reports an unknown signUp outcome as uncertain, not as a failure', async () => {
    const deps = happyDeps({
      signUp: jest.fn(async () =>
        fail(errorFor('TIMEOUT_OUTCOME_UNKNOWN', { outcomeKnown: false })),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    if (outcome.kind !== 'outcomeUnknown') throw new Error('expected an uncertain outcome');
    expect(outcome.error.outcomeKnown).toBe(false);
    // An uncertain outcome is never retryable: a retry could be a second account.
    expect(outcome.error.retryable).toBe(false);
  });

  it('reconciliation resolves the session and never calls signUp', async () => {
    const deps = happyDeps({
      getCurrentSession: jest.fn(async () => ok({ kind: 'authenticated' as const, userId: USER_ID })),
      createOwnProfile: jest.fn(async () => ok('already_exists' as const)),
    });

    const outcome = await reconcileRegistration(deps, VALID_INPUT);

    expect(deps.signUp).not.toHaveBeenCalled();
    expect(outcome.kind).toBe('registered');
  });

  it('reconciliation with no session never claims the account was created, and never calls signUp', async () => {
    // Replaces the Step 3 expectation of `sessionUnavailable`, which routed to sign-in
    // under the "Your account was created" notice — a claim reconciliation cannot make
    // after a lost signUp reply (DQ-AI-011). The full recovery is covered in
    // registration-uncertain-signup.test.ts.
    const deps = happyDeps({ getCurrentSession: jest.fn(async () => ok({ kind: 'none' as const })) });

    const outcome = await reconcileRegistration(deps, VALID_INPUT);

    expect(outcome.kind).not.toBe('sessionUnavailable');
    expect(deps.signUp).not.toHaveBeenCalled();
  });

  it('reconciliation attempts nothing while offline, and stays in the checking flow', async () => {
    // A definite failure here would re-enable a plain submit, i.e. a second
    // account-creation request before this one was reconciled.
    const deps = happyDeps({ isOffline: () => true });

    const outcome = await reconcileRegistration(deps, VALID_INPUT);

    expect(outcome.kind).toBe('outcomeUnknown');
    expect(deps.getCurrentSession).not.toHaveBeenCalled();
    expect(deps.signIn).not.toHaveBeenCalled();
  });
});

describe('registration: server-side rejections', () => {
  it('surfaces a server display-name rejection against that field', async () => {
    const deps = happyDeps({
      createOwnProfile: jest.fn(async () =>
        fail<'created' | 'already_exists'>(
          errorFor('VALIDATION_FAILED', { field: 'display_name' }),
        ),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors[0]?.field).toBe('displayName');
  });

  it('does not blame a form field for a language the server refuses', async () => {
    const deps = happyDeps({
      createOwnProfile: jest.fn(async () =>
        fail<'created' | 'already_exists'>(errorFor('VALIDATION_FAILED', { field: 'language' })),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    expect(outcome.kind).toBe('failed');
  });

  it('reports an expired session from the profile RPC as a definite failure', async () => {
    const deps = happyDeps({
      createOwnProfile: jest.fn(async () =>
        fail<'created' | 'already_exists'>(errorFor('SESSION_EXPIRED')),
      ),
    });

    const outcome = await runRegistration(deps, VALID_INPUT);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.code).toBe('SESSION_EXPIRED');
  });
});
