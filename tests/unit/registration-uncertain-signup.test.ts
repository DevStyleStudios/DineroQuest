/**
 * Regression tests for an uncertain `signUp` (the defect reported in `DQ-AI-010`).
 *
 * THE DEFECT. When Supabase received the account-creation request but the reply was
 * lost, (1) auth-js returned the failure as an `AuthRetryableFetchError` value with
 * status 0, which `mapAuthError` classified as a KNOWN `UNKNOWN` — a definite failure
 * with a plain retry; and (2) even once treated as unknown, reconciliation found no
 * session (the lost reply carried it) and routed to sign-in under
 * "Your account was created", which it could not know.
 *
 * THE RECOVERY (`DQ-FLOW-004`: "Reconcile by checking whether the account or
 * registration transaction was accepted"): read the session; if none, check the
 * details still in the form by signing in, which creates nothing. Signed in → finish
 * registration. Invalid credentials → `accountNotConfirmed`, neutral, and a new
 * submission is allowed. Anything else → still unknown.
 *
 * The auth server here is an in-memory stand-in that behaves like GoTrue with email
 * confirmation disabled (as in `supabase/config.toml`). Proves logic only
 * (`11_TEST_STRATEGY.md` section 2).
 */

import { reconcileRegistration, runRegistration, type RegistrationDeps } from '@/features/auth/registerFlow';
import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import { copyBundles } from '@/i18n/copy';
import { mapAuthError } from '@/services/mapErrors';
import type { RegistrationInput } from '@/validation/account';

const INPUT: RegistrationInput = {
  displayName: 'Ana',
  email: 'ana@dineroquest.invalid',
  password: 'correct-horse',
  language: 'es',
  consentAccepted: true,
};

const unknown = (): ServiceResult<never> =>
  fail(errorFor('TIMEOUT_OUTCOME_UNKNOWN', { detail: 'auth:signUp:transport', outcomeKnown: false }));

/** The auth error shape, taken from the mapper so this test imports no Supabase code. */
type AuthError = Parameters<typeof mapAuthError>[0];

/** An in-memory auth server plus the profile and consent records behind it. */
class FakeAuth {
  accounts = new Map<string, { id: string; password: string }>();
  session: string | null = null;
  profiles = new Set<string>();
  consents = new Map<string, Set<string>>();
  /** What the next signUp does. */
  nextSignUp: 'ok' | 'lostAfterCreate' | 'lostBeforeCreate' | 'serverError' = 'ok';
  nextSignIn: 'normal' | 'rateLimited' | 'transport' = 'normal';

  deps(): RegistrationDeps & { signUp: jest.Mock; signIn: jest.Mock } {
    return {
      isOffline: () => false,
      getCurrentSession: jest.fn(async () =>
        ok(this.session === null ? { kind: 'none' as const } : { kind: 'authenticated' as const, userId: this.session }),
      ),
      signUp: jest.fn(async ({ email, password }: { email: string; password: string }) => {
        const mode = this.nextSignUp;
        this.nextSignUp = 'ok';
        if (mode === 'lostBeforeCreate') return unknown();
        if (mode === 'serverError') return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'auth:signUp:http_500' }));
        if (this.accounts.has(email)) return fail(errorFor('DUPLICATE_EMAIL', { field: 'email' }));
        const id = `user-${this.accounts.size + 1}`;
        this.accounts.set(email, { id, password });
        if (mode === 'lostAfterCreate') return unknown(); // created; session never arrives
        this.session = id;
        return ok({ userId: id, sessionEstablished: true, likelyExistingAccount: false });
      }),
      signIn: jest.fn(async ({ email, password }: { email: string; password: string }) => {
        const mode = this.nextSignIn;
        this.nextSignIn = 'normal';
        if (mode === 'rateLimited') return fail(errorFor('RATE_LIMITED'));
        if (mode === 'transport') return fail(errorFor('UNKNOWN', { detail: 'auth:signIn:unclassified' }));
        const account = this.accounts.get(email);
        // One answer for "no such address" and "wrong password": no enumeration.
        if (account === undefined || account.password !== password) return fail(errorFor('INVALID_CREDENTIALS'));
        this.session = account.id;
        return ok({ userId: account.id });
      }),
      createOwnProfile: jest.fn(async () => {
        if (this.session === null) return fail(errorFor('SESSION_EXPIRED'));
        const existed = this.profiles.has(this.session);
        this.profiles.add(this.session);
        return ok(existed ? ('already_exists' as const) : ('created' as const));
      }),
      recordPolicyAcceptances: jest.fn(async ({ userId }: { userId: string }) => {
        this.consents.set(userId, new Set(['privacy', 'terms']));
        return ok(null);
      }),
      hasAllRequiredPolicyAcceptances: jest.fn(async ({ userId }: { userId: string }) =>
        ok((this.consents.get(userId)?.size ?? 0) === 2),
      ),
      missingPolicyAcceptances: jest.fn(async ({ userId }: { userId: string }) => {
        const have = this.consents.get(userId) ?? new Set<string>();
        return ok((['privacy', 'terms'] as const).filter((p) => !have.has(p)));
      }),
      getOwnProfile: jest.fn(async (userId: string) =>
        ok(this.profiles.has(userId) ? { userId, displayName: 'Ana', language: 'es' as const } : null),
      ),
    };
  }
}

describe('classification of an auth reply (mapAuthError)', () => {
  const authError = (name: string, status: number | undefined, code?: string): AuthError =>
    ({ name, status, code, message: 'x' }) as unknown as AuthError;

  it('a signUp transport failure (AuthRetryableFetchError, status 0) is an UNKNOWN outcome', () => {
    const error = mapAuthError(authError('AuthRetryableFetchError', 0), 'signUp');
    expect(error.code).toBe('TIMEOUT_OUTCOME_UNKNOWN');
    expect(error.outcomeKnown).toBe(false);
    expect(error.retryable).toBe(false);
  });

  it('a signUp gateway timeout (504) is an UNKNOWN outcome', () => {
    expect(mapAuthError(authError('AuthRetryableFetchError', 504), 'signUp').outcomeKnown).toBe(false);
  });

  it('a signUp server error the server answered (500) stays a KNOWN failure', () => {
    const error = mapAuthError(authError('AuthRetryableFetchError', 500), 'signUp');
    expect(error.code).toBe('SERVER_UNAVAILABLE');
    expect(error.outcomeKnown).toBe(true);
  });

  it('sign-in classification is unchanged: a transport failure is not an unknown outcome there', () => {
    expect(mapAuthError(authError('AuthRetryableFetchError', 0), 'signIn').outcomeKnown).toBe(true);
  });
});

describe('an uncertain signUp is reconciled truthfully (DQ-FLOW-004)', () => {
  it('received success: registers once, with no reconciliation needed', async () => {
    const server = new FakeAuth();
    const deps = server.deps();

    const outcome = await runRegistration(deps, INPUT);

    expect(outcome).toEqual({ kind: 'registered', userId: 'user-1', language: 'es' });
    expect(deps.signUp).toHaveBeenCalledTimes(1);
    expect(deps.signIn).not.toHaveBeenCalled();
  });

  it('definite failure: reported as a failure, with no account created and no check', async () => {
    const server = new FakeAuth();
    const deps = server.deps();
    server.nextSignUp = 'serverError';

    const outcome = await runRegistration(deps, INPUT);

    expect(outcome.kind).toBe('failed');
    expect(server.accounts.size).toBe(0);
    expect(deps.signIn).not.toHaveBeenCalled();
  });

  it('uncertain outcome: reported as unknown, never as failure, and signUp is not repeated', async () => {
    const server = new FakeAuth();
    const deps = server.deps();
    server.nextSignUp = 'lostAfterCreate';

    const outcome = await runRegistration(deps, INPUT);

    expect(outcome.kind).toBe('outcomeUnknown');
    expect(deps.signUp).toHaveBeenCalledTimes(1);
  });

  it('recovery WITH a session: finishes registration from the session, no check, no signUp', async () => {
    const server = new FakeAuth();
    const deps = server.deps();
    server.nextSignUp = 'lostAfterCreate';
    await runRegistration(deps, INPUT);
    server.session = 'user-1'; // e.g. the session was restored by the auth client

    const outcome = await reconcileRegistration(deps, INPUT);

    expect(outcome).toEqual({ kind: 'registered', userId: 'user-1', language: 'es' });
    expect(deps.signIn).not.toHaveBeenCalled();
    expect(deps.signUp).toHaveBeenCalledTimes(1);
    expect(server.profiles.has('user-1')).toBe(true);
  });

  it('recovery WITHOUT a session, account was created: the check signs in and registration finishes', async () => {
    const server = new FakeAuth();
    const deps = server.deps();
    server.nextSignUp = 'lostAfterCreate';
    await runRegistration(deps, INPUT);

    const outcome = await reconcileRegistration(deps, INPUT);

    expect(outcome).toEqual({ kind: 'registered', userId: 'user-1', language: 'es' });
    expect(deps.signUp).toHaveBeenCalledTimes(1);
    expect(server.accounts.size).toBe(1);
    expect(server.consents.get('user-1')?.size).toBe(2);
  });

  it('recovery WITHOUT a session, account was not created: neutral "not confirmed", then a new submit is safe', async () => {
    const server = new FakeAuth();
    const deps = server.deps();
    server.nextSignUp = 'lostBeforeCreate';
    await runRegistration(deps, INPUT);

    const outcome = await reconcileRegistration(deps, INPUT);
    expect(outcome).toEqual({ kind: 'accountNotConfirmed' });
    expect(deps.signUp).toHaveBeenCalledTimes(1);

    // Only now, after the authoritative check, does a deliberate resubmit create it.
    const again = await runRegistration(deps, INPUT);
    expect(again.kind).toBe('registered');
    expect(deps.signUp).toHaveBeenCalledTimes(2);
    expect(server.accounts.size).toBe(1);
  });

  it('recovery WITHOUT a session, check cannot answer (rate limit, network): still unknown, nothing re-sent', async () => {
    for (const mode of ['rateLimited', 'transport'] as const) {
      const server = new FakeAuth();
      const deps = server.deps();
      server.nextSignUp = 'lostAfterCreate';
      await runRegistration(deps, INPUT);
      server.nextSignIn = mode;

      const outcome = await reconcileRegistration(deps, INPUT);

      expect(outcome.kind).toBe('outcomeUnknown');
      expect(deps.signUp).toHaveBeenCalledTimes(1);
    }
  });

  it('never reaches "account created" routing from reconciliation', async () => {
    for (const mode of ['lostAfterCreate', 'lostBeforeCreate'] as const) {
      const server = new FakeAuth();
      const deps = server.deps();
      server.nextSignUp = mode;
      await runRegistration(deps, INPUT);
      expect((await reconcileRegistration(deps, INPUT)).kind).not.toBe('sessionUnavailable');
    }
  });
});

describe('Slice 01 copy names only surfaces that exist (Product Owner, 2026-10-01)', () => {
  it('the language helper does not send the learner to a profile Slice 01 lacks', () => {
    for (const text of [copyBundles.es['scr002.helper'], copyBundles.en['scr002.helper']]) {
      expect(text).not.toMatch(/perfil|profile/i);
    }
  });

  it('the not-confirmed message points to signing in, not to creating the account again', () => {
    expect(copyBundles.es['state.071.registrationNotConfirmed']).toMatch(/iniciar sesión/);
    expect(copyBundles.en['state.071.registrationNotConfirmed']).toMatch(/signing in/);
    for (const text of [copyBundles.es['state.071.registrationNotConfirmed'], copyBundles.en['state.071.registrationNotConfirmed']]) {
      expect(text).not.toMatch(/crearla de nuevo|creating it again/i);
    }
  });
});

describe('the not-confirmed copy stays neutral (no account enumeration)', () => {
  it('neither claims an account was created nor says whether the address has one', () => {
    for (const text of [copyBundles.es['state.071.registrationNotConfirmed'], copyBundles.en['state.071.registrationNotConfirmed']]) {
      expect(text).not.toMatch(/quedó creada|was created|ya existe|already (exists|has|registered)|no existe|does not exist/i);
    }
  });
});
