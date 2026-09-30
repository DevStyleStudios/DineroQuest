/**
 * Refresh outcomes on the learning path, and reconnection reconciliation.
 *
 * Authority: `DQ-STATE-109` (reconnection and reconciliation), `117` (updated after
 * refresh), `118` (unchanged after refresh), `119` (another-device change);
 * `08_DATA_FRESHNESS_CONTRACT.md` sections 8.2, 9 and 10 rule 5.
 *
 * Proves isolated logic and hook wiring with the service layer mocked. It is not device
 * evidence of reconnection (`11_TEST_STRATEGY.md` section 2.1).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { buildPathView, pathFingerprint, refreshOutcome } from '@/features/learning/pathModel';
import { useRefreshNotice } from '@/features/learning/useRefreshNotice';
import { usePendingReconciliation } from '@/hooks/usePendingReconciliation';
import { ok } from '@/lib/errors';
import { readPendingReconciliation, writePendingReconciliation } from '@/lib/localStore';
import { queryKeys } from '@/lib/queryKeys';
import type { LearningPathData } from '@/services/lessons';

let mockOffline = false;
jest.mock('@/hooks/useConnectivity', () => ({
  useConnectivity: () => ({ isOffline: mockOffline }),
}));

jest.mock('@/services/lessons', () => ({ getAttemptStatus: jest.fn() }));

function data(completed: boolean, title = 'Tu primer presupuesto'): LearningPathData {
  return {
    units: [
      {
        id: 'budgeting',
        orderIndex: 0,
        title: 'Presupuesto',
        description: 'd',
        lessons: [
          { id: 'budgeting-101', unitId: 'budgeting', orderIndex: 0, title, description: 'd', estimatedMinutes: 5, contentVersion: 2 },
        ],
      },
    ],
    progress: completed ? [{ lessonId: 'budgeting-101', isCompleted: true, completedContentVersion: 2 }] : [],
  };
}

describe('pathFingerprint and refreshOutcome', () => {
  const before = pathFingerprint(buildPathView(data(false)));
  const completed = pathFingerprint(buildPathView(data(true)));

  it('differs when a lesson becomes completed (DQ-STATE-117/119)', () => {
    expect(completed).not.toBe(before);
    expect(refreshOutcome(before, completed, false)).toBe('updated');
    expect(refreshOutcome(before, completed, true)).toBe('updated');
  });

  it('differs when displayed text changes, e.g. after a language change', () => {
    expect(pathFingerprint(buildPathView(data(false, 'Your first budget')))).not.toBe(before);
  });

  it('reports "unchanged" only for a refresh the learner asked for (DQ-STATE-118, no noise)', () => {
    expect(refreshOutcome(before, before, true)).toBe('unchanged');
    expect(refreshOutcome(before, before, false)).toBeNull();
  });

  it('reports nothing without a before and an after', () => {
    expect(refreshOutcome(null, before, true)).toBeNull();
    expect(refreshOutcome(before, null, true)).toBeNull();
  });

  it('reads status only from the server record: the fingerprint contains no local decision', () => {
    expect(before).toContain('budgeting-101:Tu primer presupuesto:recommended');
    expect(completed).toContain('budgeting-101:Tu primer presupuesto:completed');
  });
});

describe('useRefreshNotice', () => {
  const A = pathFingerprint(buildPathView(data(false)));
  const B = pathFingerprint(buildPathView(data(true)));

  it('says "updated" when a background refresh changed the path', async () => {
    const { result, rerender } = await renderHook(
      ({ fp, refreshing }: { fp: string; refreshing: boolean }) => useRefreshNotice(fp, refreshing, false),
      { initialProps: { fp: A, refreshing: false } },
    );
    await rerender({ fp: A, refreshing: true });
    await rerender({ fp: B, refreshing: false });
    expect(result.current.notice).toBe('updated');
  });

  it('says "unchanged" after a requested refresh with nothing new, and clears on the next refresh', async () => {
    const { result, rerender } = await renderHook(
      ({ fp, refreshing }: { fp: string; refreshing: boolean }) => useRefreshNotice(fp, refreshing, false),
      { initialProps: { fp: A, refreshing: false } },
    );
    await act(async () => result.current.markRequested());
    await rerender({ fp: A, refreshing: true });
    await rerender({ fp: A, refreshing: false });
    expect(result.current.notice).toBe('unchanged');

    await rerender({ fp: A, refreshing: true });
    expect(result.current.notice).toBeNull();
  });

  it('says nothing after a failed refresh; that is the stale state (DQ-STATE-115)', async () => {
    const { result, rerender } = await renderHook(
      ({ refreshing, failed }: { refreshing: boolean; failed: boolean }) => useRefreshNotice(A, refreshing, failed),
      { initialProps: { refreshing: false, failed: false } },
    );
    await act(async () => result.current.markRequested());
    await rerender({ refreshing: true, failed: false });
    await rerender({ refreshing: false, failed: true });
    expect(result.current.notice).toBeNull();
  });
});

describe('reconnection (DQ-STATE-109): reconciliation first, then the mounted path', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const lessons = require('@/services/lessons') as { getAttemptStatus: jest.Mock };

  it('reports reconnecting, then re-reads the path after reconciliation settles', async () => {
    mockOffline = true;
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 0 } } });
    const order: string[] = [];
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries').mockImplementation(async (filters) => {
      order.push(`invalidate:${JSON.stringify(filters?.queryKey)}`);
    });
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result, rerender } = await renderHook(() => usePendingReconciliation('user-a'), { wrapper });
    await waitFor(() => expect(result.current.status).toBe('clear'));
    expect(result.current.reconnecting).toBe(false);

    mockOffline = false;
    await rerender({});
    await waitFor(() => expect(result.current.reconnecting).toBe(false));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.learningPathForAccount('user-a') });
    expect(order).toEqual([`invalidate:${JSON.stringify(queryKeys.learningPathForAccount('user-a'))}`]);
    // Nothing was outstanding, so no attempt status was read and nothing was written.
    expect(lessons.getAttemptStatus).not.toHaveBeenCalled();
  });

  it('with an outstanding unknown outcome, reads its status BEFORE re-reading the path, and sends no write', async () => {
    mockOffline = true;
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 0 } } });
    const order: string[] = [];
    jest.spyOn(queryClient, 'invalidateQueries').mockImplementation(async () => {
      order.push('path re-read');
    });
    lessons.getAttemptStatus.mockImplementation(async () => {
      order.push('status read');
      return ok({
        attemptId: 'attempt-1',
        lessonId: 'budgeting-101',
        attemptEnded: false,
        completionRecorded: false,
        thresholdMet: null,
        correctAnswers: 1,
        totalQuestions: 3,
        answeredQuestionIds: ['q1'],
        lessonCompleted: false,
      });
    });
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result, rerender } = await renderHook(() => usePendingReconciliation('user-a'), { wrapper });
    await waitFor(() => expect(result.current.status).toBe('clear'));

    // An answer's outcome became unknown while offline.
    await writePendingReconciliation({ ownerUserId: 'user-a', lessonId: 'budgeting-101', attemptId: 'attempt-1', idempotencyKey: 'k' });

    mockOffline = false;
    await rerender({});
    await waitFor(() => expect(result.current.reconnecting).toBe(false));

    expect(order[0]).toBe('status read');
    expect(order.slice(1).every((step) => step === 'path re-read')).toBe(true);
    expect(order.length).toBeGreaterThan(1);
    expect(await readPendingReconciliation()).toBeNull();
  });

  it('does nothing on reconnection before an account is confirmed (DQ-STATE-128)', async () => {
    mockOffline = true;
    const queryClient = new QueryClient();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result, rerender } = await renderHook(() => usePendingReconciliation(null), { wrapper });
    mockOffline = false;
    await rerender({});
    expect(result.current.reconnecting).toBe(false);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
