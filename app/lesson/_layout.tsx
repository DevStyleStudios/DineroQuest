/**
 * The protected lesson stack.
 *
 * Authority: `06_ARCHITECTURE.md` section 6.1 ("Protected modal and stack — `lesson/*`
 * — Authenticated only") and section 6.2 rule 1 ("The redirect happens before the
 * protected surface mounts, not after"); `DQ-STATE-128`.
 *
 * The same guard decision as `(tabs)/_layout.tsx`, from the same pure function, so a
 * deep link or a restored navigation state cannot reach a lesson surface — or its
 * attempt state — before the session and the account-state gate have both resolved.
 */

import { Redirect, Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { LoadingSurface } from '@/components/LoadingSurface';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { resolveProtectedAccess } from '@/features/auth/routeGuards';
import { useStackScreenOptions } from '@/hooks/useStackScreenOptions';

export default function LessonGroupLayout(): ReactNode {
  const { status, accountStateReady } = useAuthSession();
  const screenOptions = useStackScreenOptions();

  switch (resolveProtectedAccess(status, accountStateReady)) {
    case 'hold':
      return <LoadingSurface />;
    case 'toResolution':
      return <Redirect href="/" />;
    case 'toAccountAccess':
      return <Redirect href="/(auth)/welcome" />;
    case 'render':
      return <Stack screenOptions={screenOptions} />;
  }
}
