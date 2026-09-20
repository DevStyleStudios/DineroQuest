/**
 * Informational onboarding completion.
 *
 * Authority: `06_ARCHITECTURE.md` section 8 ("Onboarding completion — Local
 * storage. Informational; does not gate anything protected"); `DQ-FLOW-003`.
 *
 * `status` is separate from `complete` for the same reason the language provider
 * separates them: until the marker has been read, `complete === false` is not a
 * fact, and routing on it would send a returning learner through onboarding on
 * every launch.
 *
 * `DQ-FLOW-003` failure path "Onboarding-completion persistence failed: Allow the
 * learner to continue to account access, but retry persistence so onboarding does
 * not repeat unnecessarily." So `markComplete` advances the local flag even when
 * the write fails: onboarding carries nothing protected and nothing legal —
 * `DQ-FLOW-003` recovery rules state that a required policy acceptance "must not
 * be inferred from onboarding completion" — so the cost of a lost marker is a
 * repeated informational screen, never a lost consent record. Blocking the
 * learner over it would be the worse outcome.
 */

import { useCallback, useEffect, useState } from 'react';

import { readOnboardingComplete, writeOnboardingComplete } from '@/lib/localStore';

export function useOnboardingStatus(): {
  status: 'reading' | 'ready';
  complete: boolean;
  markComplete: () => Promise<void>;
} {
  const [status, setStatus] = useState<'reading' | 'ready'>('reading');
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const value = await readOnboardingComplete();
      if (cancelled) return;
      setComplete(value);
      setStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const markComplete = useCallback(async (): Promise<void> => {
    setComplete(true);
    await writeOnboardingComplete();
  }, []);

  return { status, complete, markComplete };
}
