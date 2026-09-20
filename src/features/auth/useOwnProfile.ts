/**
 * The learner's own profile, from the query cache.
 *
 * Authority: `08_DATA_FRESHNESS_CONTRACT.md` section 4 (`['profile', userId]`) and
 * section 6 (`profile` display name and language tolerate 5 minutes of staleness);
 * `06_ARCHITECTURE.md` section 4 rule 2 ("A hook owns a cache key; it does not own
 * business rules").
 *
 * THE CACHE KEY IS THE PRIVACY MECHANISM. Section 4 rule 1: "`userId` appears in
 * every key holding account-bound data. A cache entry from a previous account can
 * therefore never be served to a new one, independently of whether cache clearing on
 * sign-out succeeded." That is why the identifier comes from `AuthSessionProvider`
 * rather than from a parameter a caller could get wrong, and why the query does not
 * run at all until a session has resolved.
 *
 * `enabled` is gated on `accountStateReady` as well as on the identifier, so a fetch
 * cannot be issued during the window in which a previous account's state is still
 * being discarded (`DQ-STATE-128`).
 */

import { useQuery } from '@tanstack/react-query';

import type { AppError } from '@/lib/errors';
import { useAuthSession } from './AuthSessionProvider';
import { getOwnProfile, type OwnProfile } from '@/services/profile';

export function useOwnProfile(): { data: OwnProfile | null; error: AppError | null } {
  const { status, accountStateReady } = useAuthSession();
  const userId = status.kind === 'authenticated' ? status.userId : null;

  const query = useQuery({
    queryKey: ['profile', userId],
    enabled: userId !== null && accountStateReady,
    queryFn: async (): Promise<{ profile: OwnProfile | null; error: AppError | null }> => {
      if (userId === null) return { profile: null, error: null };
      const result = await getOwnProfile(userId);
      // The service layer returns failures as values, so they are carried through the
      // cache rather than thrown. Throwing would make react-query retry semantics the
      // error policy, and `06` section 10.3 rule 4 reserves that judgement for the
      // surface.
      return result.ok ? { profile: result.data, error: null } : { profile: null, error: result.error };
    },
  });

  return {
    data: query.data?.profile ?? null,
    error: query.data?.error ?? null,
  };
}
