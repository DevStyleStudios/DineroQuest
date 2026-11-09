/**
 * One lesson session, shared by the lesson routes.
 *
 * Authority: `06_ARCHITECTURE.md` section 8 ("Active attempt identifier — Lesson
 * reducer, mirrored from the server response"; "Current question index, selected
 * option, submitting flag — Lesson reducer. Transient; never persisted; never in the
 * cache").
 *
 * Mounted by `app/lesson/[id]/_layout.tsx`, so the state lives exactly as long as the
 * learner is inside that lesson and is gone the moment they leave, sign out, or the
 * protected guard closes. Nothing here is persisted except the pending-reconciliation
 * reference the controller writes through `localStore`.
 *
 * `userId` is passed in by the route layout rather than read from the auth feature,
 * because `06_ARCHITECTURE.md` section 5 rule 3 forbids one feature importing
 * another's internals. The layout passes it only once the protected guard has
 * confirmed the session AND the account-state gate (`DQ-STATE-128`).
 */

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';

import { defaultReconcileDeps } from '@/hooks/usePendingReconciliation';
import { useConnectivity } from '@/hooks/useConnectivity';
import { seedEnergy } from '@/hooks/useEnergy';
import { useLanguage } from '@/i18n/LanguageProvider';
import { newIdempotencyKey } from '@/lib/idempotency';
import { writePendingReconciliation } from '@/lib/localStore';
import { queryKeys } from '@/lib/queryKeys';
import {
  completeLessonAttempt,
  getAttemptStatus,
  getLessonContent,
  startLessonAttempt,
  submitAnswer,
} from '@/services/lessons';

import { createLessonController, type LessonController } from './lessonController';
import { createLessonStore, type LessonState, type LessonStore } from './lessonState';

type LessonSessionValue = { lessonId: string; userId: string; state: LessonState; actions: LessonController };

const LessonSessionContext = createContext<LessonSessionValue | null>(null);

export function LessonSessionProvider({
  lessonId,
  userId,
  children,
}: {
  lessonId: string;
  userId: string;
  children: ReactNode;
}): ReactNode {
  const { active: language } = useLanguage();
  const { isOffline } = useConnectivity();
  const queryClient = useQueryClient();

  // Read through refs so the controller, created once, always sees current values.
  const live = useRef({ userId, language, isOffline });
  live.current = { userId, language, isOffline };

  const storeRef = useRef<LessonStore | null>(null);
  if (storeRef.current === null) storeRef.current = createLessonStore();
  const store = storeRef.current;

  const actions = useMemo(
    () =>
      createLessonController(lessonId, store, {
        userId: () => live.current.userId,
        language: () => live.current.language,
        isOffline: () => live.current.isOffline,
        getLessonContent,
        startLessonAttempt,
        submitAnswer,
        completeLessonAttempt,
        getAttemptStatus,
        writePending: writePendingReconciliation,
        reconcile: defaultReconcileDeps,
        newIdempotencyKey,
        onProgressChanged: () => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.learningPathForAccount(live.current.userId),
          });
          // A completion may have changed the XP total (`DQ-CAP-024`).
          void queryClient.invalidateQueries({ queryKey: queryKeys.xpTotal(live.current.userId) });
        },
        onEnergy: (energy) => seedEnergy(queryClient, live.current.userId, energy),
        onEnergyStale: () => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.energy(live.current.userId) });
        },
      }),
    [lessonId, queryClient, store],
  );

  const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);

  const value = useMemo(() => ({ lessonId, userId, state, actions }), [lessonId, userId, state, actions]);
  return <LessonSessionContext.Provider value={value}>{children}</LessonSessionContext.Provider>;
}

export function useLessonSession(): LessonSessionValue {
  const value = useContext(LessonSessionContext);
  if (value === null) throw new Error('useLessonSession must be used inside LessonSessionProvider');
  return value;
}
