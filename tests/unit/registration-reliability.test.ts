/**
 * Regression tests for the registration lost-reply defect (reported in `DQ-AI-009`).
 *
 * THE DEFECT. postgrest-js does not throw when `fetch` rejects; it returns
 * `{ error: { code: '' }, status: 0 }`. The Step 3 registration writes mapped every
 * error value through `mapPostgrestError`, which turns that shape into a KNOWN
 * `SERVER_UNAVAILABLE`. So a profile or consent write that reached the server and
 * lost only its reply was reported as a definite failure — `DQ-STATE-071`, "nothing
 * changed, try again" — when the write may well have happened. `06_ARCHITECTURE.md`
 * principle 4 and `DQ-FLOW-004` ("Outcome-unknown registration must be reconciled
 * before another account-creation request is made") forbid exactly that.
 *
 * These tests use the REAL registration service functions and the real flow, over a
 * fake Supabase client that behaves like the server: the write lands, then the reply
 * is lost. Only the network and the database are fake. Proves logic only
 * (`11_TEST_STRATEGY.md` section 2).
 */

import { reconcileRegistration, runRegistration, type RegistrationDeps } from '@/features/auth/registerFlow';
import { errorFor, fail, ok } from '@/lib/errors';
import {
  createOwnProfile,
  hasAllRequiredPolicyAcceptances,
  missingPolicyAcceptances,
  recordPolicyAcceptances,
} from '@/services/auth';
import { getOwnProfile } from '@/services/profile';
import type { RegistrationInput } from '@/validation/account';

jest.mock('@/services/supabaseClient', () => ({ getSupabaseClient: jest.fn() }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const clientModule = require('@/services/supabaseClient') as { getSupabaseClient: jest.Mock };

const USER_ID = '11111111-1111-1111-1111-111111111111';
const INPUT: RegistrationInput = {
  displayName: 'Ana',
  email: 'ana@dineroquest.invalid',
  password: 'correct-horse',
  language: 'es',
  consentAccepted: true,
};

/** Exactly what postgrest-js returns when `fetch` rejects (status 0, empty code). */
const LOST_REPLY = {
  data: null,
  error: { message: 'TypeError: Network request failed', details: '', hint: '', code: '' },
  status: 0,
};

type Row = { policy_type: string; policy_version: string };

/** A stand-in for the database behind the registration writes. */
class FakeDatabase {
  profile: { id: string; display_name: string; language: string } | null = null;
  consents: Row[] = [];
  createCalls = 0;
  insertCalls = 0;
  /** Lose the reply of the next write of this kind, AFTER the write lands. */
  loseNext: { profile: boolean; consent: boolean } = { profile: false, consent: false };

  client() {
    return {
      rpc: jest.fn(async (fn: string, args: { p_display_name: string; p_language: string }) => {
        if (fn !== 'create_own_profile') throw new Error(`unexpected rpc ${fn}`);
        this.createCalls += 1;
        const existed = this.profile !== null;
        if (!existed) this.profile = { id: USER_ID, display_name: args.p_display_name, language: args.p_language };
        if (this.loseNext.profile) {
          this.loseNext.profile = false;
          return LOST_REPLY;
        }
        return { data: { status: existed ? 'already_exists' : 'created' }, error: null };
      }),
      from: (table: string) => {
        if (table === 'profiles') {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: this.profile, error: null }),
              }),
            }),
          };
        }
        if (table === 'policy_acceptances') {
          return {
            insert: async (row: Row & { user_id: string }) => {
              this.insertCalls += 1;
              const duplicate = this.consents.some(
                (c) => c.policy_type === row.policy_type && c.policy_version === row.policy_version,
              );
              if (duplicate) {
                return { data: null, error: { message: 'duplicate', details: '', hint: '', code: '23505' } };
              }
              this.consents.push({ policy_type: row.policy_type, policy_version: row.policy_version });
              if (this.loseNext.consent) {
                this.loseNext.consent = false;
                return LOST_REPLY;
              }
              return { data: null, error: null };
            },
            select: () => ({ eq: async () => ({ data: [...this.consents], error: null }) }),
          };
        }
        throw new Error(`unexpected table ${table}`);
      },
    };
  }
}

/**
 * The registration dependencies: the real profile and consent services over the fake
 * database, and an Auth account that is created once and yields a session.
 */
function depsOver(db: FakeDatabase): RegistrationDeps & { signUp: jest.Mock } {
  clientModule.getSupabaseClient.mockReturnValue(db.client());
  let session: { kind: 'none' } | { kind: 'authenticated'; userId: string } = { kind: 'none' };
  return {
    isOffline: () => false,
    getCurrentSession: jest.fn(async () => ok(session)),
    signUp: jest.fn(async () => {
      session = { kind: 'authenticated', userId: USER_ID };
      return ok({ userId: USER_ID, sessionEstablished: true, likelyExistingAccount: false });
    }),
    createOwnProfile,
    recordPolicyAcceptances,
    hasAllRequiredPolicyAcceptances,
    missingPolicyAcceptances,
    getOwnProfile,
    signIn: jest.fn(async () => ok({ userId: USER_ID })),
  };
}

describe('the service layer classifies a lost write reply as UNKNOWN', () => {
  it('create_own_profile: a lost reply is an unknown outcome, never a definite failure', async () => {
    const db = new FakeDatabase();
    db.loseNext.profile = true;
    clientModule.getSupabaseClient.mockReturnValue(db.client());

    const result = await createOwnProfile({ displayName: 'Ana', language: 'es' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('TIMEOUT_OUTCOME_UNKNOWN');
    expect(result.error.outcomeKnown).toBe(false);
    expect(result.error.retryable).toBe(false);
  });

  it('policy_acceptances insert: a lost reply is an unknown outcome', async () => {
    const db = new FakeDatabase();
    db.loseNext.consent = true;
    clientModule.getSupabaseClient.mockReturnValue(db.client());

    const result = await recordPolicyAcceptances({ userId: USER_ID });

    expect(!result.ok && result.error.outcomeKnown).toBe(false);
    expect(!result.ok && result.error.code).toBe('TIMEOUT_OUTCOME_UNKNOWN');
  });
});

describe('registration reconciles a lost reply instead of reporting failure (DQ-FLOW-004)', () => {
  it('a profile write that landed but lost its reply ends registered, with one profile and no second create', async () => {
    const db = new FakeDatabase();
    const deps = depsOver(db);
    db.loseNext.profile = true;

    const first = await runRegistration(deps, INPUT);
    expect(first.kind).toBe('outcomeUnknown');

    const reconciled = await reconcileRegistration(deps, INPUT);
    expect(reconciled).toEqual({ kind: 'registered', userId: USER_ID, language: 'es' });

    // Reconciliation READ the profile and found it; it did not send the write again.
    expect(db.createCalls).toBe(1);
    expect(deps.signUp).toHaveBeenCalledTimes(1);
    expect(db.consents.map((c) => c.policy_type).sort()).toEqual(['privacy', 'terms']);
  });

  it('a consent write that landed but lost its reply is confirmed by a read, not re-inserted', async () => {
    const db = new FakeDatabase();
    const deps = depsOver(db);
    db.loseNext.consent = true;

    const first = await runRegistration(deps, INPUT);
    expect(first.kind).toBe('outcomeUnknown');
    const insertsBeforeReconcile = db.insertCalls;

    const reconciled = await reconcileRegistration(deps, INPUT);
    expect(reconciled.kind).toBe('registered');
    // Only the policy row the first attempt never reached is inserted during
    // reconciliation; the one that landed is not sent again.
    expect(db.insertCalls - insertsBeforeReconcile).toBe(1);
    expect(db.consents).toHaveLength(2);
    expect(db.createCalls).toBe(1);
  });

  it('writes during reconciliation only what the reads prove missing', async () => {
    // The profile write never reached the server this time: the read finds nothing,
    // so reconciliation creates it — the write happens once, in total.
    const db = new FakeDatabase();
    const deps = depsOver(db);
    await deps.signUp({ email: INPUT.email, password: INPUT.password });

    const reconciled = await reconcileRegistration(deps, INPUT);

    expect(reconciled.kind).toBe('registered');
    expect(db.createCalls).toBe(1);
    expect(db.profile?.display_name).toBe('Ana');
  });

  it('keeps the outcome unknown when the reconciliation read itself cannot be completed', async () => {
    const db = new FakeDatabase();
    const deps = depsOver(db);
    db.loseNext.profile = true;
    await runRegistration(deps, INPUT);

    const failingRead: RegistrationDeps = {
      ...deps,
      getOwnProfile: jest.fn(async () => fail(errorFor('NETWORK_UNAVAILABLE', { detail: 'test' }))),
    };
    const outcome = await reconcileRegistration(failingRead, INPUT);

    expect(outcome.kind).toBe('outcomeUnknown');
    expect(db.createCalls).toBe(1);
  });
});
