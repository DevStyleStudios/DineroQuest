/**
 * Unit tests for the route guards.
 *
 * These are the tests for the privacy-safe protected-route clearing that Step 3 is
 * responsible for. They are exhaustive over the cross product of `SessionStatus` and
 * `accountStateReady`, because the failure mode `DQ-STATE-128` describes — "Rendering
 * the prior account's progress, name, or XP even briefly" — is exactly the kind of
 * thing that a guard covering five of six cases would still allow.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2). It is NOT evidence
 * that no cross-account exposure occurs in a running application: that is the
 * `Two-account` verification type, it requires two real accounts on two physical
 * devices, and `13_AI_OPERATING_GUIDE.md` section 15 forbids an AI claiming it.
 */

import type { SessionStatus } from '@/features/auth/AuthSessionProvider';
import { resolveAuthGroupAccess, resolveProtectedAccess } from '@/features/auth/routeGuards';

const USER_ID = '33333333-3333-3333-3333-333333333333';

const ALL_STATUSES: SessionStatus[] = [
  { kind: 'resolving' },
  { kind: 'authenticated', userId: USER_ID },
  { kind: 'unauthenticated' },
  { kind: 'expired' },
  { kind: 'corrupted' },
  { kind: 'unavailable' },
];

describe('the protected route group (DQ-STATE-128, DQ-CAP-032)', () => {
  it('renders the protected navigator in exactly one case', () => {
    const rendering = ALL_STATUSES.flatMap((status) =>
      [true, false]
        .filter((ready) => resolveProtectedAccess(status, ready) === 'render')
        .map((ready) => ({ kind: status.kind, ready })),
    );

    // Authenticated AND account state confirmed. Nothing else, in either direction.
    expect(rendering).toEqual([{ kind: 'authenticated', ready: true }]);
  });

  it('does not render for an authenticated session whose account state is unconfirmed', () => {
    // The specific defect this gate prevents: a session resolves while the previous
    // account's cache entries are still in memory.
    expect(resolveProtectedAccess({ kind: 'authenticated', userId: USER_ID }, false)).toBe('hold');
  });

  it('holds rather than redirecting while the session is still resolving', () => {
    // `DQ-STATE-002` prohibits navigating into protected surfaces before identity is
    // confirmed. Redirecting to sign-in instead would be a claim the product cannot
    // yet support, and would bounce a signed-in learner out on every cold start.
    expect(resolveProtectedAccess({ kind: 'resolving' }, false)).toBe('hold');
    expect(resolveProtectedAccess({ kind: 'resolving' }, true)).toBe('hold');
  });

  it('sends an unusable session to account access', () => {
    for (const status of [{ kind: 'unauthenticated' }, { kind: 'expired' }, { kind: 'corrupted' }] as const) {
      expect(resolveProtectedAccess(status, false)).toBe('toAccountAccess');
      // A stale `accountStateReady` must not change the answer.
      expect(resolveProtectedAccess(status, true)).toBe('toAccountAccess');
    }
  });

  it('never presents "cannot validate" as "signed out"', () => {
    // `06_ARCHITECTURE.md` section 7.1: `unauthenticated` and `unavailable` are
    // different facts and must never be merged. `unavailable` goes to the resolution
    // surface, which owns the retry — not to sign-in.
    expect(resolveProtectedAccess({ kind: 'unavailable' }, false)).toBe('toResolution');
    expect(resolveProtectedAccess({ kind: 'unavailable' }, true)).toBe('toResolution');
  });

  it('is total over every session kind', () => {
    for (const status of ALL_STATUSES) {
      for (const ready of [true, false]) {
        expect(['render', 'hold', 'toAccountAccess', 'toResolution']).toContain(
          resolveProtectedAccess(status, ready),
        );
      }
    }
  });
});

describe('the authentication route group (06_ARCHITECTURE.md section 6.1)', () => {
  it('redirects out in exactly one case', () => {
    const leaving = ALL_STATUSES.flatMap((status) =>
      [true, false]
        .filter((ready) => resolveAuthGroupAccess(status, ready) === 'toProtected')
        .map((ready) => ({ kind: status.kind, ready })),
    );

    expect(leaving).toEqual([{ kind: 'authenticated', ready: true }]);
  });

  it('keeps an authenticated learner here until account state is confirmed', () => {
    // Redirecting the moment the session resolved would race the clearing and could
    // mount a protected surface first.
    expect(resolveAuthGroupAccess({ kind: 'authenticated', userId: USER_ID }, false)).toBe('render');
  });

  it('keeps a learner on the account-access surface when the service is unavailable', () => {
    // Bouncing someone who is mid-sign-in to a resolution screen because of a
    // transient outage loses their typed email for no benefit.
    expect(resolveAuthGroupAccess({ kind: 'unavailable' }, false)).toBe('render');
  });
});
