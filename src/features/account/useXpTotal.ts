/**
 * The account's XP total for the Profile tab (`DQ-CAP-024`, `DQ-DEC-023`).
 *
 * Read on its own and keyed by account (`06` section 7.2), so an unavailable total fails
 * only this read. Null means "not available": the surface then shows no figure rather than
 * 0 (criterion 5). Invalidated after a completion by `LessonSessionProvider`.
 */
import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { queryKeys } from '@/lib/queryKeys';
import { getOwnXpTotal } from '@/services/profile';

export function useXpTotal(): number | null {
  const { status, accountStateReady } = useAuthSession();
  const userId = status.kind === 'authenticated' ? status.userId : null;
  const query = useQuery({
    queryKey: queryKeys.xpTotal(userId),
    enabled: userId !== null && accountStateReady,
    queryFn: async (): Promise<number | null> => {
      if (userId === null) return null;
      const result = await getOwnXpTotal(userId);
      return result.ok ? result.data : null;
    },
  });
  return query.data ?? null;
}
