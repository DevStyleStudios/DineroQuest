/**
 * Unit tests for the sign-in orchestration.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2). Not evidence of
 * device, two-account, accessibility, localization, or database behaviour.
 *
 * Organised around the `DQ-FLOW-005` failure paths and the `DQ-CAP-005` acceptance
 * criteria.
 */

import { errorFor, fail, ok } from '@/lib/errors';
import { reconcileSignIn, runSignIn, type SignInDeps } from '@/features/auth/signInFlow';

const USER_ID = '22222222-2222-2222-2222-222222222222';
const VALID = { email: 'ana@dineroquest.invalid', password: 'correct-horse' };

function happyDeps(overrides: Partial<SignInDeps> = {}): SignInDeps {
  return {
    isOffline: () => false,
    signIn: jest.fn(async () => ok({ userId: USER_ID })),
    getCurrentSession: jest.fn(async () => ok({ kind: 'authenticated' as const, userId: USER_ID })),
    getOwnProfile: jest.fn(async () =>
      ok({ userId: USER_ID, displayName: 'Ana', language: 'es' as const }),
    ),
    ...overrides,
  };
}

describe('sign-in: the successful path', () => {
  it("returns the account's authoritative language", async () => {
    const deps = happyDeps({
      getOwnProfile: jest.fn(async () =>
        ok({ userId: USER_ID, displayName: 'Ana', language: 'en' as const }),
      ),
    });

    const outcome = await runSignIn(deps, VALID);

    expect(outcome).toEqual({ kind: 'authenticated', userId: USER_ID, language: 'en' });
  });

  it('trims the email before sending it', async () => {
    const deps = happyDeps();
    await runSignIn(deps, { ...VALID, password: 'x', email: '  ana@dineroquest.invalid  ' });

    expect(deps.signIn).toHaveBeenCalledWith({
      email: 'ana@dineroquest.invalid',
      password: 'x',
    });
  });

  it('does not apply the registration password minimum to an existing account', async () => {
    // An account may predate a rule change. Rejecting a correct password locally
    // would lock a learner out of their own account.
    const deps = happyDeps();

    const outcome = await runSignIn(deps, { ...VALID, password: 'old' });

    expect(outcome.kind).toBe('authenticated');
    expect(deps.signIn).toHaveBeenCalled();
  });
});

describe('sign-in: offline (DQ-FLOW-005, "Offline: Do not accept the sign-in request")', () => {
  it('sends no credentials', async () => {
    const deps = happyDeps({ isOffline: () => true });

    const outcome = await runSignIn(deps, VALID);

    expect(outcome).toEqual({ kind: 'failed', error: expect.objectContaining({ code: 'OFFLINE' }) });
    expect(deps.signIn).not.toHaveBeenCalled();
  });
});

describe('sign-in: validation', () => {
  it('reports both missing fields without sending a request', async () => {
    const deps = happyDeps();

    const outcome = await runSignIn(deps, { email: '', password: '' });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors.map((error) => error.field).sort()).toEqual(['email', 'password']);
    expect(deps.signIn).not.toHaveBeenCalled();
  });

  it('rejects a malformed email without sending a request', async () => {
    const deps = happyDeps();

    const outcome = await runSignIn(deps, { email: 'nope', password: 'x' });

    if (outcome.kind !== 'fieldErrors') throw new Error('expected field errors');
    expect(outcome.errors).toEqual([{ field: 'email', messageKey: 'validation.invalidEmail' }]);
    expect(deps.signIn).not.toHaveBeenCalled();
  });
});

describe('sign-in: credential rejection (DQ-FLOW-005 privacy notes)', () => {
  it('returns a single unattributed failure that names no field', async () => {
    // `06_ARCHITECTURE.md` section 10.3 rule 3: the error must not disclose which
    // credential was wrong or whether the address belongs to an account. A field
    // attribution would itself be a disclosure.
    const deps = happyDeps({
      signIn: jest.fn(async () => fail<{ userId: string }>(errorFor('INVALID_CREDENTIALS'))),
    });

    const outcome = await runSignIn(deps, VALID);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.code).toBe('INVALID_CREDENTIALS');
    expect(outcome.error.field).toBeUndefined();
  });

  it('reports a rate limit as its own state rather than as bad credentials', async () => {
    const deps = happyDeps({
      signIn: jest.fn(async () => fail<{ userId: string }>(errorFor('RATE_LIMITED'))),
    });

    const outcome = await runSignIn(deps, VALID);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.code).toBe('RATE_LIMITED');
  });
});

describe('sign-in: uncertain outcome (DQ-FLOW-005 recovery rules)', () => {
  it('reports a dead transport as uncertain, not as bad credentials', async () => {
    // "Unknown error: Do not claim invalid credentials unless confirmed."
    const deps = happyDeps({
      signIn: jest.fn(async () =>
        fail<{ userId: string }>(errorFor('TIMEOUT_OUTCOME_UNKNOWN', { outcomeKnown: false })),
      ),
    });

    const outcome = await runSignIn(deps, VALID);

    expect(outcome.kind).toBe('outcomeUnknown');
  });

  it('reconciliation resolves the session instead of re-sending credentials', async () => {
    const deps = happyDeps();

    const outcome = await reconcileSignIn(deps);

    expect(deps.signIn).not.toHaveBeenCalled();
    expect(deps.getCurrentSession).toHaveBeenCalled();
    expect(outcome).toEqual({ kind: 'authenticated', userId: USER_ID, language: 'es' });
  });

  it('reconciliation that finds no session reports a definite failure', async () => {
    const deps = happyDeps({ getCurrentSession: jest.fn(async () => ok({ kind: 'none' as const })) });

    const outcome = await reconcileSignIn(deps);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.outcomeKnown).toBe(true);
    expect(deps.signIn).not.toHaveBeenCalled();
  });
});

describe('sign-in: after authentication (DQ-CAP-005 acceptance criteria 1 and 7)', () => {
  it('keeps the session valid when the profile read fails, with the language unreconciled', async () => {
    // "Successful sign-in followed by a progress-load failure must preserve the
    // valid session while progress recovery is attempted."
    const deps = happyDeps({
      getOwnProfile: jest.fn(async () => fail(errorFor('NETWORK_UNAVAILABLE'))),
    });

    const outcome = await runSignIn(deps, VALID);

    expect(outcome).toEqual({ kind: 'authenticated', userId: USER_ID, language: null });
  });

  it('does not enter the account when the profile read is refused', async () => {
    // "Permission denied after authentication: Do not expose protected progress."
    const deps = happyDeps({
      getOwnProfile: jest.fn(async () => fail(errorFor('PERMISSION_DENIED'))),
    });

    const outcome = await runSignIn(deps, VALID);

    if (outcome.kind !== 'failed') throw new Error('expected a definite failure');
    expect(outcome.error.code).toBe('PERMISSION_DENIED');
  });

  it('reports an authenticated account with no profile row as incomplete, not as ready', async () => {
    // The specification gap recorded in signInFlow.ts. The learner must not reach a
    // protected surface, and no display name may be invented.
    const deps = happyDeps({ getOwnProfile: jest.fn(async () => ok(null)) });

    const outcome = await runSignIn(deps, VALID);

    expect(outcome).toEqual({ kind: 'profileSetupIncomplete', userId: USER_ID });
  });
});
