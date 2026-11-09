/**
 * Session lifecycle and the private-state guarantee.
 *
 * Authority: `06_ARCHITECTURE.md` section 7; `DQ-CAP-005`; `DQ-CAP-032`;
 * `DQ-STATE-001`, `002`, `125`–`128`, `132`, `090`.
 *
 * `SessionStatus` is transcribed from section 7.1 and is a discriminated union
 * rather than a nullable session on purpose. Section 7.1 is explicit that
 * `unauthenticated` and `unavailable` "are different facts and must never be
 * merged", because merging them tells a learner they are signed out when the
 * product simply could not reach the service.
 *
 * THE PRIVACY GUARANTEE THIS PROVIDER OWNS. Section 7.2 step 7: on a resolved
 * session, compare the user identifier against the owner recorded for any
 * account-bound local state, and on mismatch clear that state BEFORE any
 * protected surface mounts. Section 7.2 closes with the reason: "Rendering a
 * protected surface and then correcting it is a privacy defect, not a visual
 * one." That is why this provider exposes `accountStateReady` as a separate
 * field from `status`. A protected route group must gate on BOTH: being
 * authenticated is not sufficient, because the previous account's cache may not
 * have been cleared yet. `DQ-STATE-128` prohibits rendering the prior account's
 * data "even briefly".
 *
 * The query cache is cleared through the injected `QueryClient`. Per
 * `08_DATA_FRESHNESS_CONTRACT.md` section 4 rule 1 the account-scoped key shape
 * is the actual guarantee and this clearing is belt and braces, which is also
 * what section 7.3 calls it.
 */

import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import {
  clearAccountBoundStorage,
  readAccountStateOwner,
  writeAccountStateOwner,
} from '@/lib/localStore';
import {
  getCurrentSession,
  signOut as signOutService,
  subscribeToAuthChanges,
} from '@/services/session';

/** Transcribed from `06_ARCHITECTURE.md` section 7.1. Do not extend here. */
export type SessionStatus =
  | { kind: 'resolving' } // DQ-STATE-002
  | { kind: 'authenticated'; userId: string } // DQ-STATE-021
  | { kind: 'unauthenticated' } // DQ-STATE-125
  | { kind: 'expired' } // DQ-STATE-126
  | { kind: 'corrupted' } // DQ-STATE-127
  | { kind: 'unavailable' }; // DQ-STATE-090 — cannot validate

type AuthSessionContextValue = {
  status: SessionStatus;
  /**
   * False until account-bound state is known to belong to `status.userId`.
   * A protected surface must not mount while this is false (`DQ-STATE-128`).
   */
  accountStateReady: boolean;
  /**
   * True when this resolution actually discarded a previous account's state, so
   * the surface can announce `DQ-STATE-132` rather than change silently.
   */
  clearedPreviousAccount: boolean;
  /** Re-run resolution. Offered for `DQ-STATE-090`/`095` retry. */
  resolveNow: () => void;
  /** End the session and clear everything account-bound. */
  signOut: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }): ReactNode {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<SessionStatus>({ kind: 'resolving' });
  const [accountStateReady, setAccountStateReady] = useState(false);
  const [clearedPreviousAccount, setClearedPreviousAccount] = useState(false);
  const [resolveToken, setResolveToken] = useState(0);

  /** Guards against a late resolution overwriting a newer one. */
  const resolutionSeq = useRef(0);

  /**
   * False once the provider has unmounted.
   *
   * A resolution is several awaits long, so it can outlive the tree that started it.
   * Without this guard those late continuations still call setState, which React
   * reports and which would also let a stale resolution reopen the account gate.
   */
  const mounted = useRef(true);

  /**
   * Reconcile account-bound local state with the account that just resolved.
   *
   * Clears first and records ownership second, so that an interruption between
   * the two leaves the product in the safe state (nothing retained, ownership
   * unknown) rather than the unsafe one (state retained, ownership claimed).
   */
  const reconcileAccountState = useCallback(
    async (userId: string): Promise<void> => {
      const previousOwner = await readAccountStateOwner();
      if (previousOwner !== null && previousOwner !== userId) {
        queryClient.clear();
        await clearAccountBoundStorage();
        if (mounted.current) setClearedPreviousAccount(true);
      }
      await writeAccountStateOwner(userId);
    },
    [queryClient],
  );

  /** Remove every trace of account-bound state from memory and storage. */
  const discardAccountState = useCallback(async (): Promise<void> => {
    queryClient.clear();
    await clearAccountBoundStorage();
  }, [queryClient]);

  const resolve = useCallback(async (): Promise<void> => {
    const seq = ++resolutionSeq.current;
    const stale = (): boolean => seq !== resolutionSeq.current || !mounted.current;

    const result = await getCurrentSession();
    if (stale()) return;

    if (!result.ok) {
      // `06_ARCHITECTURE.md` section 7.1: an inability to validate is NOT
      // `unauthenticated`. A corrupted local session is its own state so that
      // `DQ-STATE-127` can offer a local reset instead of a pointless retry.
      const kind = result.error.code === 'SESSION_CORRUPTED' ? 'corrupted' : 'unavailable';
      if (kind === 'corrupted') await discardAccountState();
      if (stale()) return;
      // No protected surface may mount on an unresolved session either way.
      setAccountStateReady(false);
      setStatus({ kind });
      return;
    }

    if (result.data.kind === 'none') {
      await discardAccountState();
      if (stale()) return;
      setAccountStateReady(false);
      setStatus({ kind: 'unauthenticated' });
      return;
    }

    const { userId } = result.data;
    await reconcileAccountState(userId);
    if (stale()) return;
    setStatus({ kind: 'authenticated', userId });
    // Set last, and only after reconciliation has finished. This ordering is the
    // whole point of the field.
    setAccountStateReady(true);
  }, [discardAccountState, reconcileAccountState]);

  // Startup resolution, and any explicit re-resolution.
  useEffect(() => {
    void resolve();
  }, [resolve, resolveToken]);

  // Invalidate any in-flight resolution on unmount, so a late continuation cannot
  // reopen the account gate on a tree that no longer exists.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      resolutionSeq.current += 1;
    };
  }, []);

  // `06_ARCHITECTURE.md` section 3: the session is observed, not polled.
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((change) => {
      if (change.kind === 'tokenRefreshed') {
        // Section 7.3: "Token refreshed — Silent; no surface change."
        return;
      }
      if (change.kind === 'signedOut') {
        resolutionSeq.current += 1;
        setAccountStateReady(false);
        setStatus({ kind: 'unauthenticated' });
        void discardAccountState();
        return;
      }
      // A sign-in observed from the auth client re-runs full resolution, so the
      // account-state reconciliation cannot be skipped on this path either.
      setResolveToken((token) => token + 1);
    });
    return unsubscribe;
  }, [discardAccountState]);

  // Section 7.3: "Foreground return — Re-resolve the session before re-enabling
  // protected writes." Slice 01 has no protected write outside the lesson loop
  // yet, but the re-resolution is what makes the later one safe, and
  // `DQ-STATE-194` prohibits assuming a mounted surface is still current.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') setResolveToken((token) => token + 1);
    });
    return () => subscription.remove();
  }, []);

  const resolveNow = useCallback(() => {
    setStatus({ kind: 'resolving' });
    setAccountStateReady(false);
    setResolveToken((token) => token + 1);
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    // Order matters: private content leaves the view and the cache first, then
    // the session ends. Section 7.3 requires removing private content before
    // presenting an expiry, and the same ordering is right here — a failed
    // network sign-out must not leave account data on screen.
    resolutionSeq.current += 1;
    setAccountStateReady(false);
    setStatus({ kind: 'unauthenticated' });
    await discardAccountState();
    await signOutService();
  }, [discardAccountState]);

  const value = useMemo<AuthSessionContextValue>(
    () => ({ status, accountStateReady, clearedPreviousAccount, resolveNow, signOut }),
    [status, accountStateReady, clearedPreviousAccount, resolveNow, signOut],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSessionContextValue {
  const value = useContext(AuthSessionContext);
  if (value === null) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return value;
}
