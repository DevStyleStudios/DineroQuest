/**
 * The authentication route group.
 *
 * Authority: `06_ARCHITECTURE.md` section 6.1 — this group's guard is
 * "Unauthenticated only; an authenticated learner is redirected out"; section 6.2
 * rule 2 — "An authenticated learner is never returned to onboarding"; section 6.2
 * rule 10 — a redirect routes and does not compute.
 *
 * The redirect out waits for `accountStateReady`, not merely for `authenticated`.
 * Leaving here the instant a session resolves would land the learner on a protected
 * surface before the previous account's state had been cleared, which is what
 * `DQ-STATE-128` prohibits. While the gate is closed the learner stays on the
 * account-access surface they are already on, which holds nothing account bound.
 *
 * See `resolveAuthGroupAccess` and `tests/unit/route-guards.test.ts`.
 */

import { Redirect, Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { resolveAuthGroupAccess } from '@/features/auth/routeGuards';
import { useStackScreenOptions } from '@/hooks/useStackScreenOptions';

export default function AuthLayout(): ReactNode {
  const { status, accountStateReady } = useAuthSession();
  const screenOptions = useStackScreenOptions();

  if (resolveAuthGroupAccess(status, accountStateReady) === 'toProtected') {
    return <Redirect href="/(tabs)/learn" />;
  }

  return <Stack screenOptions={screenOptions} />;
}
