/**
 * The learner-facing result of the learning path's most recent refresh.
 *
 * Authority: `DQ-STATE-117`, `DQ-STATE-118`, `DQ-STATE-119`, `DQ-STATE-186`;
 * `08_DATA_FRESHNESS_CONTRACT.md` section 9 (refresh triggers). The rule itself is
 * `refreshOutcome`; this hook only watches a refresh start and finish.
 *
 * The fingerprint is captured when a refresh starts, while the previous values are
 * still on screen, and compared with the fingerprint when it finishes. A notice lasts
 * until the next refresh starts, so it is never a timed message.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { refreshOutcome } from './pathModel';

export type RefreshNotice = 'updated' | 'unchanged' | null;

export function useRefreshNotice(
  fingerprint: string | null,
  isRefreshing: boolean,
  failed: boolean,
): { notice: RefreshNotice; markRequested: () => void } {
  const [notice, setNotice] = useState<RefreshNotice>(null);
  const before = useRef<string | null>(null);
  const requested = useRef(false);
  const wasRefreshing = useRef(false);

  useEffect(() => {
    if (isRefreshing && !wasRefreshing.current) {
      before.current = fingerprint;
      setNotice(null);
    } else if (!isRefreshing && wasRefreshing.current) {
      setNotice(failed ? null : refreshOutcome(before.current, fingerprint, requested.current));
      requested.current = false;
    }
    wasRefreshing.current = isRefreshing;
  }, [isRefreshing, fingerprint, failed]);

  const markRequested = useCallback((): void => {
    requested.current = true;
  }, []);

  return { notice, markRequested };
}
