/**
 * Integration tests for the learning-path read.
 *
 * Covers the three freshness claims `DQ-SCR-009` rests on
 * (`08_DATA_FRESHNESS_CONTRACT.md` sections 4, 6, 7):
 *   - account isolation: the key carries the account, so one account's path is never
 *     served to another, whatever is still in memory;
 *   - restoration: a completion recorded by the server shows as completed after a
 *     relaunch, because the path is re-read from the server, not from local state;
 *   - last-known retention: a failed refetch keeps the valid path and reports the
 *     failure, rather than blanking it.
 *
 * The service layer is mocked; the query client, the hook, and the view model are
 * real. This is not two-account device evidence (`11_TEST_STRATEGY.md` section 5.2).
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { buildPathView } from '@/features/learning/pathModel';
import { useLearningPath } from '@/features/learning/useLearningPath';
import { errorFor, fail, ok } from '@/lib/errors';
import type { Language } from '@/lib/language';
import { queryKeys } from '@/lib/queryKeys';
import type { LearningPathData } from '@/services/lessons';

jest.mock('@/services/lessons', () => ({ getLearningPath: jest.fn() }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const service = require('@/services/lessons') as { getLearningPath: jest.Mock };

const A = 'aaaaaaaa-0000-0000-0000-00000000000a';
const B = 'bbbbbbbb-0000-0000-0000-00000000000b';

function pathFor(title: string, completed: boolean): LearningPathData {
  return {
    units: [
      {
        id: 'budgeting',
        orderIndex: 0,
        title: 'Presupuesto',
        description: 'd',
        lessons: [
          {
            id: 'budgeting-101',
            unitId: 'budgeting',
            orderIndex: 0,
            title,
            description: 'd',
            estimatedMinutes: 5,
            contentVersion: 2,
          },
        ],
      },
    ],
    progress: completed ? [{ lessonId: 'budgeting-101', isCompleted: true, completedContentVersion: 2 }] : [],
  };
}

function client(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: 0, staleTime: 5 * 60 * 1000, gcTime: Infinity } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }): ReactNode {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

function status(data: LearningPathData | null): string | null {
  if (data === null) return null;
  const view = buildPathView(data);
  return view.kind === 'ready' ? (view.units[0]?.lessons[0]?.status ?? null) : view.kind;
}

beforeEach(() => {
  service.getLearningPath.mockReset();
});

it("never serves one account's path to another account (08 section 4 rule 1)", async () => {
  service.getLearningPath.mockImplementation(async (userId: string) =>
    ok(userId === A ? pathFor('A-only', true) : pathFor('B-only', false)),
  );
  const queryClient = client();
  const seen: Array<{ user: string | null; title: string | undefined }> = [];

  const { result, rerender } = await renderHook(
    ({ userId }: { userId: string | null }) => {
      const path = useLearningPath(userId, 'es');
      seen.push({ user: userId, title: path.data?.units[0]?.lessons[0]?.title });
      return path;
    },
    { wrapper: wrapperFor(queryClient), initialProps: { userId: A } },
  );
  await waitFor(() => expect(result.current.data?.units[0]?.lessons[0]?.title).toBe('A-only'));

  // Account B resolves while A's entry is still in the cache (nothing cleared it).
  await rerender({ userId: B });
  await waitFor(() => expect(result.current.data?.units[0]?.lessons[0]?.title).toBe('B-only'));

  expect(service.getLearningPath).toHaveBeenLastCalledWith(B, 'es');
  // No render for account B ever held account A's data.
  expect(seen.filter((s) => s.user === B).map((s) => s.title)).not.toContain('A-only');
});

it('shows a server-recorded completion after a relaunch (DQ-CAP-022, completion survives restoration)', async () => {
  // Relaunch = a brand-new, empty query client. Nothing local says "completed".
  service.getLearningPath.mockResolvedValue(ok(pathFor('Presupuesto', true)));
  const { result } = await renderHook(() => useLearningPath(A, 'es'), { wrapper: wrapperFor(client()) });
  await waitFor(() => expect(result.current.data).not.toBeNull());
  expect(status(result.current.data)).toBe('completed');
});

it('re-reads the path when a completion invalidates it, whether or not it is on screen (08 section 7.1)', async () => {
  service.getLearningPath.mockResolvedValueOnce(ok(pathFor('Presupuesto', false)));
  const queryClient = client();
  const { result } = await renderHook(() => useLearningPath(A, 'es'), { wrapper: wrapperFor(queryClient) });
  await waitFor(() => expect(status(result.current.data)).toBe('recommended'));

  service.getLearningPath.mockResolvedValueOnce(ok(pathFor('Presupuesto', true)));
  await act(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.learningPathForAccount(A) });
  });
  await waitFor(() => expect(status(result.current.data)).toBe('completed'));
});

it('keeps the last-known path and reports the failure when a refetch fails (DQ-STATE-115)', async () => {
  service.getLearningPath.mockResolvedValueOnce(ok(pathFor('Presupuesto', true)));
  const { result } = await renderHook(() => useLearningPath(A, 'es'), { wrapper: wrapperFor(client()) });
  await waitFor(() => expect(result.current.data).not.toBeNull());

  service.getLearningPath.mockResolvedValueOnce(fail(errorFor('NETWORK_UNAVAILABLE')));
  await act(async () => {
    result.current.refresh();
  });
  await waitFor(() => expect(result.current.error?.code).toBe('NETWORK_UNAVAILABLE'));
  expect(status(result.current.data)).toBe('completed');
});

it('reads nothing until the account is confirmed (DQ-STATE-128)', async () => {
  const renders: Array<ReturnType<typeof useLearningPath>> = [];
  await renderHook(
    () => {
      const path = useLearningPath(null, 'es' as Language);
      renders.push(path);
      return path;
    },
    { wrapper: wrapperFor(client()) },
  );
  await waitFor(() => expect(renders.length).toBeGreaterThan(0));
  for (const path of renders) {
    expect(path.data).toBeNull();
    expect(path.isLoading).toBe(false);
  }
  expect(service.getLearningPath).not.toHaveBeenCalled();
});
