/**
 * The registration hook.
 *
 * A thin shell over `runRegistration` / `reconcileRegistration`. It owns three
 * things and no business rules, per `06_ARCHITECTURE.md` section 4 rule 2:
 *
 *  - the in-flight guard that makes `DQ-STATE-006` hold,
 *  - the outcome the surface renders,
 *  - the decision of whether the next action is a submit or a reconciliation,
 *    which `DQ-CAP-004` acceptance criterion 6 requires be a reconciliation
 *    after any uncertain outcome.
 */

import { useCallback, useMemo, useRef, useState } from 'react';

import { useConnectivity } from '@/hooks/useConnectivity';
import { createSingleFlight } from '@/lib/singleFlight';
import {
  createOwnProfile,
  hasAllRequiredPolicyAcceptances,
  missingPolicyAcceptances,
  recordPolicyAcceptances,
  signIn,
  signUp,
} from '@/services/auth';
import { getOwnProfile } from '@/services/profile';
import { getCurrentSession } from '@/services/session';
import type { RegistrationInput } from '@/validation/account';

import {
  reconcileRegistration,
  runRegistration,
  type RegistrationDeps,
  type RegistrationOutcome,
} from './registerFlow';

export type RegisterState = {
  phase: 'idle' | 'submitting' | 'settled';
  outcome: RegistrationOutcome | null;
  /**
   * True once an uncertain outcome has been seen. While true the surface must
   * offer reconciliation instead of a plain retry (`DQ-STATE-072`).
   */
  awaitingReconciliation: boolean;
};

export function useRegister(): RegisterState & {
  submit: (input: RegistrationInput) => Promise<RegistrationOutcome>;
  reconcile: (input: RegistrationInput) => Promise<RegistrationOutcome>;
} {
  const { isOffline } = useConnectivity();
  const [state, setState] = useState<RegisterState>({
    phase: 'idle',
    outcome: null,
    awaitingReconciliation: false,
  });

  // One guard instance for the life of the surface, so a second tap is
  // suppressed even before the `submitting` phase has rendered.
  const flight = useRef(createSingleFlight<RegistrationOutcome>()).current;

  // `isOffline` is read through a ref so that the dependency object stays stable
  // while still reporting the current reading at call time.
  const offlineRef = useRef(isOffline);
  offlineRef.current = isOffline;

  const deps = useMemo<RegistrationDeps>(
    () => ({
      isOffline: () => offlineRef.current,
      getCurrentSession,
      signUp,
      createOwnProfile,
      recordPolicyAcceptances,
      hasAllRequiredPolicyAcceptances,
      missingPolicyAcceptances,
      getOwnProfile,
      signIn,
    }),
    [],
  );

  const execute = useCallback(
    async (
      operation: (deps: RegistrationDeps, input: RegistrationInput) => Promise<RegistrationOutcome>,
      input: RegistrationInput,
    ): Promise<RegistrationOutcome> => {
      setState((previous) => ({ ...previous, phase: 'submitting' }));
      const outcome = await flight.run(() => operation(deps, input));
      setState({
        phase: 'settled',
        outcome,
        awaitingReconciliation: outcome.kind === 'outcomeUnknown',
      });
      return outcome;
    },
    [deps, flight],
  );

  const submit = useCallback(
    (input: RegistrationInput) => execute(runRegistration, input),
    [execute],
  );

  const reconcile = useCallback(
    (input: RegistrationInput) => execute(reconcileRegistration, input),
    [execute],
  );

  return { ...state, submit, reconcile };
}
