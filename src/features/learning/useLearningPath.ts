/**
 * The learning path from the query cache.
 *
 * Authority: `08_DATA_FRESHNESS_CONTRACT.md` section 4 (account-scoped key), section
 * 5 (`DQ-SCR-009` must be fresh at entry, foreground return, manual refresh, and
 * after any accepted completion), section 6 (5-minute window; a failed refetch
 * discloses `DQ-STATE-115` and never blanks valid content), section 10 (offline
 * read-only, labelled).
 *
 * WHY A FAILED READ THROWS HERE, unlike `useOwnProfile`. The path must keep showing
 * last-known progress when a refetch fails (`DQ-FLOW-008` failure paths: "Progress
 * loading failure with valid cached state: Show last-known account-bound progress
 * marked stale"). TanStack Query keeps the previous `data` only when the query
 * function rejects; returning the failure as a value would overwrite the valid entry
 * with an error. The rejection carries the typed `AppError`, and retries stay at the
 * application default of zero.
 *
 * `enabled` waits for the session AND the account-state gate (`DQ-STATE-128`), and
 * `userId` is part of the key, so a previous account's path can never be served.
 */

import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { errorFor, type AppError } from '@/lib/errors';
import type { Language } from '@/lib/language';
import { queryKeys } from '@/lib/queryKeys';
import { getLearningPath, type LearningPathData } from '@/services/lessons';

class PathReadError extends Error {
  constructor(readonly appError: AppError) {
    super(appError.code);
  }
}

export type LearningPathState = {
  /** Last successfully read data, retained across a failed refetch. */
  data: LearningPathData | null;
  /** The most recent read's failure, if it failed. */
  error: AppError | null;
  /** First read in progress with nothing to show (`DQ-STATE-003`). */
  isLoading: boolean;
  /** A refetch is running over valid content (`DQ-STATE-004`). */
  isRefreshing: boolean;
  refresh: () => void;
};

export function useLearningPath(userId: string | null, language: Language): LearningPathState {
  const query = useQuery({
    queryKey: queryKeys.learningPath(userId ?? '', language),
    enabled: userId !== null,
    // Entry: always re-read, while the cached value (if any) stays on screen.
    refetchOnMount: 'always',
    queryFn: async (): Promise<LearningPathData> => {
      // Unreachable while `enabled` is false; handled rather than asserted.
      if (userId === null) throw new PathReadError(errorFor('UNKNOWN', { detail: 'learning_path:no_user' }));
      const result = await getLearningPath(userId, language);
      if (!result.ok) throw new PathReadError(result.error);
      return result.data;
    },
  });

  // Foreground return (`DQ-STATE-194`). No polling runs while backgrounded
  // (`08` section 9.1 rule 2); this only reacts to the return.
  const { refetch } = query;
  useEffect(() => {
    if (userId === null) return;
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [refetch, userId]);

  const error = query.error instanceof PathReadError ? query.error.appError : null;

  return {
    data: query.data ?? null,
    error,
    isLoading: query.data === undefined && query.isFetching,
    isRefreshing: query.data !== undefined && query.isFetching,
    refresh: () => void refetch(),
  };
}
