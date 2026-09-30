/**
 * Reconciliation of an outstanding unknown outcome.
 *
 * Authority: `08_DATA_FRESHNESS_CONTRACT.md` section 8 (rules 1–7, triggers in 8.2)
 * and its Slice 01 interpretation ("Pending reconciliation persists only an
 * attempt/idempotency reference; there is no automatic support escalation");
 * `DQ-STATE-072`, `DQ-STATE-074`, `DQ-STATE-109`.
 *
 * A reference is written when a protected write's outcome becomes unknown, and
 * before a completion is sent. It is resolved by `get_attempt_status` — a read,
 * never a repeat of the write (rule 1) — and cleared once the authoritative system
 * has answered either way. While the read cannot be completed the reference stays,
 * and the triggers below try again: launch, foreground return, and connectivity
 * restored (section 8.2). The learning path does not render lesson state until the
 * first check has settled, and the lesson surface runs the same check before it
 * creates a new attempt.
 *
 * Section 8.3 bounds the number of attempts before a support path is offered, and
 * section 12 leaves that bound undecided. `DQ-DEC-006` excludes automatic support
 * escalation. So there is deliberately no bound here: the reference stays until the
 * server answers, and the learner is told plainly that the result is still being
 * checked.
 *
 * Lives in `src/hooks/` because both the learning feature and the attempt feature
 * run it, and `06_ARCHITECTURE.md` section 5 rule 3 forbids one feature importing
 * another's internals.
 */

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { AppError, ServiceResult } from '@/lib/errors';
import {
  clearPendingReconciliation,
  readPendingReconciliation,
  type PendingReconciliation,
} from '@/lib/localStore';
import { queryKeys } from '@/lib/queryKeys';
import { getAttemptStatus, type AttemptStatus } from '@/services/lessons';

import { useConnectivity } from './useConnectivity';

export type ReconcileOutcome =
  /** Nothing outstanding for this account. */
  | { kind: 'none' }
  /** The authoritative read answered; the reference has been cleared. */
  | { kind: 'resolved'; reference: PendingReconciliation; status: AttemptStatus }
  /** The read could not be completed; the reference is kept for the next trigger. */
  | { kind: 'unresolved'; reference: PendingReconciliation; error: AppError };

export type ReconcileDeps = {
  readPending: () => Promise<PendingReconciliation | null>;
  clearPending: () => Promise<void>;
  getAttemptStatus: (attemptId: string) => Promise<ServiceResult<AttemptStatus>>;
};

export const defaultReconcileDeps: ReconcileDeps = {
  readPending: readPendingReconciliation,
  clearPending: clearPendingReconciliation,
  getAttemptStatus,
};

/**
 * Resolve the outstanding reference for `userId`, if any.
 *
 * `lessonId`, when given, restricts the check to that lesson, for the "learner opens
 * the affected lesson" trigger. A reference owned by a different account is
 * discarded rather than reconciled: it cannot be read as this account, the other
 * account's server state is untouched by discarding it, and `DQ-STATE-128` forbids
 * carrying one account's state into another's session.
 */
export async function reconcilePendingReference(
  deps: ReconcileDeps,
  userId: string,
  lessonId?: string,
): Promise<ReconcileOutcome> {
  const reference = await deps.readPending();
  if (reference === null) return { kind: 'none' };

  if (reference.ownerUserId !== userId) {
    await deps.clearPending();
    return { kind: 'none' };
  }
  if (lessonId !== undefined && reference.lessonId !== lessonId) return { kind: 'none' };

  const result = await deps.getAttemptStatus(reference.attemptId);
  if (result.ok) {
    await deps.clearPending();
    return { kind: 'resolved', reference, status: result.data };
  }
  if (result.error.code === 'ATTEMPT_NOT_FOUND') {
    // A definite answer: the attempt does not exist for this account. Nothing was
    // recorded against it, so there is nothing left to reconcile.
    await deps.clearPending();
    return { kind: 'none' };
  }
  return { kind: 'unresolved', reference, error: result.error };
}

export type PendingReconciliationState = {
  /** `checking` holds lesson state off screen until the first read settles. */
  status: 'checking' | 'clear' | 'unresolved';
  /**
   * `DQ-STATE-109`: connectivity has just returned and reconciliation, then the
   * re-read of the mounted path, is running. Cleared when both have settled.
   */
  reconnecting: boolean;
  recheck: () => void;
};

/**
 * Runs the section 8.2 triggers for the signed-in account.
 *
 * `userId` must be null until the session is authenticated AND account-bound state
 * is confirmed to belong to it (`DQ-STATE-128`); the caller owns that gate.
 */
export function usePendingReconciliation(userId: string | null): PendingReconciliationState {
  const queryClient = useQueryClient();
  const { isOffline } = useConnectivity();

  const [status, setStatus] = useState<PendingReconciliationState['status']>('checking');
  const [reconnecting, setReconnecting] = useState(false);
  const running = useRef(false);
  const mounted = useRef(true);

  const run = useCallback(async (): Promise<void> => {
    if (userId === null || running.current) return;
    running.current = true;
    try {
      const outcome = await reconcilePendingReference(defaultReconcileDeps, userId);
      if (!mounted.current) return;
      if (outcome.kind === 'unresolved') {
        setStatus('unresolved');
        return;
      }
      if (outcome.kind === 'resolved') {
        // The authoritative record may now show a completion the path has not seen.
        await queryClient.invalidateQueries({ queryKey: queryKeys.learningPathForAccount(userId) });
      }
      if (mounted.current) setStatus('clear');
    } finally {
      running.current = false;
    }
  }, [queryClient, userId]);

  // Launch, and any change of account.
  useEffect(() => {
    mounted.current = true;
    void run();
    return () => {
      mounted.current = false;
    };
  }, [run]);

  // Foreground return.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void run();
    });
    return () => subscription.remove();
  }, [run]);

  // Connectivity restored (`DQ-STATE-109`). `08` section 9: "Reconciliation first,
  // then the mounted surface" — so the path is re-read only after the reconciliation
  // read has settled, and the learner is told while both are running.
  const wasOffline = useRef(isOffline);
  useEffect(() => {
    if (wasOffline.current && !isOffline && userId !== null) {
      setReconnecting(true);
      void (async () => {
        try {
          await run();
          await queryClient.invalidateQueries({ queryKey: queryKeys.learningPathForAccount(userId) });
        } finally {
          if (mounted.current) setReconnecting(false);
        }
      })();
    }
    wasOffline.current = isOffline;
  }, [isOffline, queryClient, run, userId]);

  return { status, reconnecting, recheck: () => void run() };
}
