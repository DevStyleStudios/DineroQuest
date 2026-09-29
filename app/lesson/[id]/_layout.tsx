/**
 * One lesson: the session provider and the lesson's own stack.
 *
 * Authority: `06_ARCHITECTURE.md` section 8 (the lesson reducer owns the attempt
 * reference and the transient question state) and section 6.2 rules 3, 8 and 9.
 *
 * The provider is keyed by account and lesson, so a different account or lesson can
 * never inherit this one's in-memory attempt. The parent layout has already confirmed
 * the session and the account-state gate before this renders.
 *
 * Swipe-back is disabled inside a lesson: leaving after meaningful interaction must
 * pass through `DQ-SCR-013` (section 6.2 rule 8), and each surface handles the
 * visible exit and the Android back control with the same logic (rule 9).
 * Transitions follow the system reduced-motion preference (`DQ-STATE-190`).
 */

import { Stack, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';

import { LoadingSurface } from '@/components/LoadingSurface';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { LessonSessionProvider } from '@/features/attempt/LessonSessionProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function LessonLayout(): ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAuthSession();
  const reducedMotion = useReducedMotion();

  if (status.kind !== 'authenticated' || typeof id !== 'string' || id.length === 0) {
    return <LoadingSurface />;
  }

  return (
    <LessonSessionProvider key={`${status.userId}:${id}`} lessonId={id} userId={status.userId}>
      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
          animation: reducedMotion ? 'none' : 'default',
        }}
      />
    </LessonSessionProvider>
  );
}
