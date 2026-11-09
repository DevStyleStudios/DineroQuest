/**
 * Observed connectivity.
 *
 * Authority: `06_ARCHITECTURE.md` section 8, prohibition 5 — "Deriving
 * connectivity from a failed request. A failed request is an error; it is not
 * proof of being offline." `DQ-CAP-039`; `DQ-STATE-105`, `DQ-STATE-107`.
 *
 * `isOffline` is true only when the platform reports no connection. While the
 * platform has not answered yet, or reports an indeterminate state, `isOffline`
 * is FALSE — the product attempts the request and reports whatever actually
 * happens. Claiming "you are offline" on an unknown state would be the same
 * class of untruth as claiming a write failed when its outcome is unknown.
 */

import { useNetworkState } from 'expo-network';

export function useConnectivity(): { isOffline: boolean } {
  const state = useNetworkState();

  // `isConnected` is undefined until the first reading arrives. Only an explicit
  // false is treated as offline; see the note above.
  const isOffline = state.isConnected === false;

  return { isOffline };
}
