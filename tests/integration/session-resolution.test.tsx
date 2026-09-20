/**
 * Integration tests for `AuthSessionProvider`.
 *
 * WHAT THESE PROVE, per `11_TEST_STRATEGY.md` section 2: "The client and the
 * authoritative system interact correctly" — here, with the authoritative system
 * replaced by a mock of the service layer, so strictly that the provider drives the
 * service contract correctly and exposes the states `06_ARCHITECTURE.md` section 7
 * requires. They prove nothing about device, accessibility, localization, or
 * cross-account behaviour with two real accounts.
 *
 * THE TEST THAT MATTERS MOST is "clears the previous account's state before reporting
 * the account as ready". `DQ-STATE-128` prohibits rendering a prior account's data
 * "even briefly", and "briefly" is an ordering claim: it cannot be checked by looking
 * at the end state, only by watching the sequence. So that test records a timeline of
 * every render and every cache clear, and asserts that no render reported the account
 * ready before the clear happened.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AuthSessionProvider, useAuthSession } from '@/features/auth/AuthSessionProvider';
import { errorFor, fail, ok } from '@/lib/errors';
import type { AuthChange } from '@/services/session';

jest.mock('@/services/session', () => ({
  getCurrentSession: jest.fn(),
  subscribeToAuthChanges: jest.fn(() => () => {}),
  signOut: jest.fn(async () => ({ ok: true, data: null })),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const sessionService = require('@/services/session') as {
  getCurrentSession: jest.Mock;
  subscribeToAuthChanges: jest.Mock;
  signOut: jest.Mock;
};

const ACCOUNT_A = 'aaaaaaaa-0000-0000-0000-00000000000a';
const ACCOUNT_B = 'bbbbbbbb-0000-0000-0000-00000000000b';
const OWNER_KEY = 'dq.accountStateOwner';

type Observation = { kind: string; ready: boolean; cleared: boolean };

/**
 * Renders the provider and records what every render observed, plus where each cache
 * clear fell in that sequence.
 */
function renderProvider(): { timeline: string[]; observations: Observation[]; queryClient: QueryClient } {
  const timeline: string[] = [];
  const observations: Observation[] = [];

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 0 }, mutations: { retry: 0 } },
  });
  const realClear = queryClient.clear.bind(queryClient);
  queryClient.clear = () => {
    timeline.push('clear');
    realClear();
  };

  function Probe(): ReactNode {
    const { status, accountStateReady, clearedPreviousAccount } = useAuthSession();
    observations.push({ kind: status.kind, ready: accountStateReady, cleared: clearedPreviousAccount });
    timeline.push(`render:${status.kind}:${accountStateReady ? 'ready' : 'holding'}`);
    return null;
  }

  render(
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider>
        <Probe />
      </AuthSessionProvider>
    </QueryClientProvider>,
  );

  return { timeline, observations, queryClient };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  sessionService.subscribeToAuthChanges.mockImplementation(() => () => {});
});

describe('startup resolution (06_ARCHITECTURE.md section 7.2)', () => {
  it('begins in the resolving state, before any account is known', async () => {
    sessionService.getCurrentSession.mockResolvedValue(ok({ kind: 'none' }));

    const { observations } = renderProvider();

    // Awaited because the first commit flushes in a microtask, not because the
    // assertion is about timing. What is asserted is that the FIRST state the
    // provider ever exposes is `resolving` with the account gate shut: a provider
    // that started at `unauthenticated` would make `app/index` redirect a
    // signed-in learner to sign-in on every cold start.
    // Settle the resolution first, so the assertion runs against a complete
    // sequence and no state update lands after the test ends.
    await waitFor(() => {
      expect(observations.at(-1)?.kind).toBe('unauthenticated');
    });
    expect(observations[0]).toEqual({ kind: 'resolving', ready: false, cleared: false });
  });

  it('reports an absent session as unauthenticated', async () => {
    sessionService.getCurrentSession.mockResolvedValue(ok({ kind: 'none' }));

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.kind).toBe('unauthenticated');
    });
    expect(observations.at(-1)?.ready).toBe(false);
  });

  it('reports a resolved session as authenticated and the account state as ready', async () => {
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_A }),
    );

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)).toEqual({ kind: 'authenticated', ready: true, cleared: false });
    });
  });

  it('records the resolved account as the owner of account-bound state', async () => {
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_A }),
    );

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });
    expect(await AsyncStorage.getItem(OWNER_KEY)).toBe(ACCOUNT_A);
  });
});

describe('cannot-validate is not signed-out (06_ARCHITECTURE.md section 7.1)', () => {
  it('reports an unresolvable session as unavailable, never as unauthenticated', async () => {
    sessionService.getCurrentSession.mockResolvedValue(fail(errorFor('SERVER_UNAVAILABLE')));

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.kind).toBe('unavailable');
    });
    // The account-state gate stays closed, so no protected surface can mount.
    expect(observations.at(-1)?.ready).toBe(false);
    expect(observations.map((o) => o.kind)).not.toContain('unauthenticated');
  });

  it('reports a corrupted session as corrupted and discards local account state', async () => {
    await AsyncStorage.setItem(OWNER_KEY, ACCOUNT_A);
    sessionService.getCurrentSession.mockResolvedValue(fail(errorFor('SESSION_CORRUPTED')));

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.kind).toBe('corrupted');
    });
    // `DQ-STATE-127`: the unusable material is discarded rather than guessed from.
    await waitFor(async () => {
      expect(await AsyncStorage.getItem(OWNER_KEY)).toBeNull();
    });
  });
});

describe('wrong-account protection (DQ-STATE-128, 06_ARCHITECTURE.md section 7.2 step 7)', () => {
  it("clears the previous account's state BEFORE reporting the account as ready", async () => {
    // The ordering assertion. `DQ-STATE-128` prohibits rendering the prior account's
    // data even briefly, so the end state is not enough: the clear must precede the
    // first render that would let a protected surface mount.
    await AsyncStorage.setItem(OWNER_KEY, ACCOUNT_A);
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_B }),
    );

    const { timeline, observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });

    const clearIndex = timeline.indexOf('clear');
    const firstReadyIndex = timeline.findIndex((entry) => entry.endsWith(':ready'));

    expect(clearIndex).toBeGreaterThanOrEqual(0);
    expect(firstReadyIndex).toBeGreaterThanOrEqual(0);
    expect(clearIndex).toBeLessThan(firstReadyIndex);
  });

  it('reports that a previous account was discarded, so the change is not silent', async () => {
    // `DQ-STATE-132` and `DQ-STATE-186`: a material change is announced rather than
    // performed invisibly.
    await AsyncStorage.setItem(OWNER_KEY, ACCOUNT_A);
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_B }),
    );

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.cleared).toBe(true);
    });
  });

  it('replaces the recorded owner with the newly resolved account', async () => {
    await AsyncStorage.setItem(OWNER_KEY, ACCOUNT_A);
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_B }),
    );

    const { observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });
    expect(await AsyncStorage.getItem(OWNER_KEY)).toBe(ACCOUNT_B);
  });

  it('does not clear or announce anything when the same account resolves again', async () => {
    await AsyncStorage.setItem(OWNER_KEY, ACCOUNT_A);
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_A }),
    );

    const { timeline, observations } = renderProvider();

    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });
    expect(timeline).not.toContain('clear');
    expect(observations.at(-1)?.cleared).toBe(false);
  });
});

describe('session events (06_ARCHITECTURE.md section 7.3)', () => {
  it('a token refresh changes nothing the learner can observe', async () => {
    let emit: ((change: AuthChange) => void) | null = null;
    sessionService.subscribeToAuthChanges.mockImplementation((listener: (c: AuthChange) => void) => {
      emit = listener;
      return () => {};
    });
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_A }),
    );

    const { observations, timeline } = renderProvider();
    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });

    const before = timeline.length;
    await act(async () => {
      emit?.({ kind: 'tokenRefreshed', userId: ACCOUNT_A });
    });

    // "Token refreshed — Silent; no surface change."
    expect(timeline.length).toBe(before);
    expect(sessionService.getCurrentSession).toHaveBeenCalledTimes(1);
  });

  it('a sign-out closes the account-state gate and clears the cache', async () => {
    let emit: ((change: AuthChange) => void) | null = null;
    sessionService.subscribeToAuthChanges.mockImplementation((listener: (c: AuthChange) => void) => {
      emit = listener;
      return () => {};
    });
    sessionService.getCurrentSession.mockResolvedValue(
      ok({ kind: 'authenticated', userId: ACCOUNT_A }),
    );

    const { observations, timeline } = renderProvider();
    await waitFor(() => {
      expect(observations.at(-1)?.ready).toBe(true);
    });

    await act(async () => {
      emit?.({ kind: 'signedOut' });
    });

    await waitFor(() => {
      expect(observations.at(-1)?.kind).toBe('unauthenticated');
    });
    expect(observations.at(-1)?.ready).toBe(false);
    expect(timeline).toContain('clear');
    await waitFor(async () => {
      expect(await AsyncStorage.getItem(OWNER_KEY)).toBeNull();
    });
  });
});
