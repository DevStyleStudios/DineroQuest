/**
 * The route-guard decisions, as pure functions.
 *
 * Authority: `06_ARCHITECTURE.md` section 6.1 (group guards), section 6.2 rules 1 and
 * 10, section 7.2 step 7; `DQ-CAP-032`; `DQ-STATE-002`, `DQ-STATE-128`.
 *
 * WHY THESE ARE NOT INLINE IN THE LAYOUTS. Section 6.2 rule 10 says a redirect
 * component "reads resolved state and routes; it does not compute anything". Keeping
 * the decision here honours that, and it makes the decision exhaustively testable
 * without a navigator: the protected-route gate is the mechanism that satisfies
 * `DQ-STATE-128`, and a guarantee nothing can test is a guarantee nobody can trust.
 *
 * Both functions are total over `SessionStatus`, so a new session kind cannot be
 * added without deciding what each guard does with it.
 */

import type { SessionStatus } from './AuthSessionProvider';

/**
 * What the protected route group should do.
 *
 *   `render`             — mount the protected navigator. Only ever returned when the
 *                          session is authenticated AND account-bound state has been
 *                          confirmed to belong to that account.
 *   `hold`               — render a neutral surface with no account content. Used
 *                          while the session is unresolved (`DQ-STATE-002`) and while
 *                          the previous account's state is still being discarded
 *                          (`DQ-STATE-128`).
 *   `toAccountAccess`    — no usable session; redirect to `DQ-SCR-004`.
 *   `toResolution`       — the session could not be validated; redirect to
 *                          `DQ-SCR-001`, which owns the retry. Never to sign-in:
 *                          section 7.1 forbids presenting "cannot validate" as
 *                          "signed out".
 */
export type ProtectedAccess = 'render' | 'hold' | 'toAccountAccess' | 'toResolution';

export function resolveProtectedAccess(
  status: SessionStatus,
  accountStateReady: boolean,
): ProtectedAccess {
  switch (status.kind) {
    case 'resolving':
      return 'hold';
    case 'unavailable':
      return 'toResolution';
    case 'unauthenticated':
    case 'expired':
    case 'corrupted':
      return 'toAccountAccess';
    case 'authenticated':
      // THE `DQ-STATE-128` GATE. Being authenticated is not sufficient. A session can
      // resolve while the previous account's cache entries are still in memory, and
      // that state prohibits rendering the prior account's data "even briefly".
      return accountStateReady ? 'render' : 'hold';
  }
}

/**
 * What the authentication route group should do.
 *
 * `06` section 6.1: "Unauthenticated only; an authenticated learner is redirected
 * out." The redirect waits for `accountStateReady` for the same reason the protected
 * gate does: leaving here the instant a session resolves would land the learner on a
 * protected surface before the previous account's state had been cleared.
 *
 * Every non-authenticated kind renders the account-access surfaces, including
 * `unavailable`. That is deliberate: a learner who is already on sign-in and briefly
 * loses the service should stay on sign-in, not be bounced to a resolution screen.
 */
export type AuthGroupAccess = 'render' | 'toProtected';

export function resolveAuthGroupAccess(
  status: SessionStatus,
  accountStateReady: boolean,
): AuthGroupAccess {
  return status.kind === 'authenticated' && accountStateReady ? 'toProtected' : 'render';
}
