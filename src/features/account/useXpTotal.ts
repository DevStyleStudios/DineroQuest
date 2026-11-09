/**
 * The account's XP total for Learn and Profile (`DQ-CAP-024`, `DQ-DEC-023`/`024`).
 *
 * Read on its own and keyed by account (`06` section 7.2), so an unavailable total fails
 * only this read. Null means "not available": the surface then shows no figure rather than
 * 0 (criterion 5). Invalidated after a completion by `LessonSessionProvider`, and
 * re-read when the learner refreshes the path.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { queryKeys } from '@/lib/queryKeys';
import { getOwnXpTotal } from '@/services/profile';

function useAccountUserId(): { userId: string | null; ready: boolean } {
  const { status, accountStateReady } = useAuthSession();
  return { userId: status.kind === 'authenticated' ? status.userId : null, ready: accountStateReady };
}

export function useXpTotal(): number | null {
  const { userId, ready } = useAccountUserId();
  const query = useQuery({
    queryKey: queryKeys.xpTotal(userId),
    enabled: userId !== null && ready,
    queryFn: async (): Promise<number | null> => {
      if (userId === null) return null;
      const result = await getOwnXpTotal(userId);
      return result.ok ? result.data : null;
    },
  });
  return query.data ?? null;
}

/** Re-read the total (the path's refresh action). */
export function useRefreshXpTotal(): () => void {
  const { userId } = useAccountUserId();
  const queryClient = useQueryClient();
  return useCallback(() => {
    if (userId !== null) void queryClient.invalidateQueries({ queryKey: queryKeys.xpTotal(userId) });
  }, [queryClient, userId]);
}
