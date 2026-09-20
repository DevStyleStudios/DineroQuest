/**
 * The sign-in hook. A thin shell over `runSignIn` / `reconcileSignIn`.
 *
 * See `useRegister` for why the orchestration is not in here.
 */

import { useCallback, useMemo, useRef, useState } from 'react';

import { useConnectivity } from '@/hooks/useConnectivity';
import { createSingleFlight } from '@/lib/singleFlight';
import { signIn } from '@/services/auth';
import { getOwnProfile } from '@/services/profile';
import { getCurrentSession } from '@/services/session';
import type { SignInInput } from '@/validation/account';

import { reconcileSignIn, runSignIn, type SignInDeps, type SignInOutcome } from './signInFlow';

export type SignInState = {
  phase: 'idle' | 'submitting' | 'settled';
  outcome: SignInOutcome | null;
  awaitingReconciliation: boolean;
};

export function useSignIn(): SignInState & {
  submit: (input: SignInInput) => Promise<SignInOutcome>;
  reconcile: () => Promise<SignInOutcome>;
} {
  const { isOffline } = useConnectivity();
  const [state, setState] = useState<SignInState>({
    phase: 'idle',
    outcome: null,
    awaitingReconciliation: false,
  });

  const flight = useRef(createSingleFlight<SignInOutcome>()).current;

  const offlineRef = useRef(isOffline);
  offlineRef.current = isOffline;

  const deps = useMemo<SignInDeps>(
    () => ({
      isOffline: () => offlineRef.current,
      signIn,
      getCurrentSession,
      getOwnProfile,
    }),
    [],
  );

  const settle = useCallback((outcome: SignInOutcome): SignInOutcome => {
    setState({
      phase: 'settled',
      outcome,
      awaitingReconciliation: outcome.kind === 'outcomeUnknown',
    });
    return outcome;
  }, []);

  const submit = useCallback(
    async (input: SignInInput): Promise<SignInOutcome> => {
      setState((previous) => ({ ...previous, phase: 'submitting' }));
      return settle(await flight.run(() => runSignIn(deps, input)));
    },
    [deps, flight, settle],
  );

  const reconcile = useCallback(async (): Promise<SignInOutcome> => {
    setState((previous) => ({ ...previous, phase: 'submitting' }));
    return settle(await flight.run(() => reconcileSignIn(deps)));
  }, [deps, flight, settle]);

  return { ...state, submit, reconcile };
}
