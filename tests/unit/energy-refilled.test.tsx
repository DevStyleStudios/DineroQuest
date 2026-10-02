/**
 * "Energy back" (`DQ-STATE-197`) is a moment, not a lasting state.
 *
 * `04_SCREEN_STATE_MATRIX.md`: the surface was showing `DQ-STATE-196`, the server now
 * reports energy, and the learner is told they can continue; its exit is "Continue".
 * The question route stays mounted from one question to the next, and the path stays
 * mounted under the lesson, so the flag must end when the learner continues — which
 * the server shows as the balance going down again. Otherwise every later question
 * re-mounts the banner (and re-announces it), and the path still says "you can
 * continue your lesson" after the lesson is finished.
 *
 * The hook and a real QueryClient; the service is stubbed. Every balance is one a
 * server reply carried (`seedEnergy`). Not device evidence.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { seedEnergy, useEnergy } from '@/hooks/useEnergy';
import { ok } from '@/lib/errors';
import type { EnergySnapshot } from '@/services/lessons';

jest.mock('@/services/lessons', () => ({ getEnergy: jest.fn() }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const service = require('@/services/lessons') as { getEnergy: jest.Mock };

const USER = 'aaaaaaaa-0000-0000-0000-00000000000a';
let clock = Date.parse('2026-10-02T12:00:00Z');

function snapshot(balance: number): EnergySnapshot {
  clock += 1000;
  return {
    balance,
    max: 25,
    nextRefillAt: balance < 25 ? new Date(clock + 29 * 60_000).toISOString() : null,
    serverNow: new Date(clock).toISOString(),
  };
}

async function mount(initial: number): Promise<{ queryClient: QueryClient; result: { current: ReturnType<typeof useEnergy> } }> {
  service.getEnergy.mockResolvedValue(ok(snapshot(initial)));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 0, gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = await renderHook(() => useEnergy(USER), { wrapper });
  await waitFor(() => expect(result.current.energy?.balance).toBe(initial));
  return { queryClient, result };
}

async function reply(queryClient: QueryClient, balance: number): Promise<void> {
  await act(async () => {
    seedEnergy(queryClient, USER, snapshot(balance));
  });
}

afterEach(() => {
  service.getEnergy.mockReset();
});

it('is set when the server reports energy on a surface that was blocked', async () => {
  const { queryClient, result } = await mount(0);
  expect(result.current.blocked).toBe(true);
  expect(result.current.refilled).toBe(false);

  await reply(queryClient, 2);
  await waitFor(() => expect(result.current.refilled).toBe(true));
  expect(result.current.blocked).toBe(false);
});

it('stays while the learner has not continued, including through a further refill', async () => {
  const { queryClient, result } = await mount(0);
  await reply(queryClient, 1);
  await waitFor(() => expect(result.current.refilled).toBe(true));
  await reply(queryClient, 2);
  expect(result.current.refilled).toBe(true);
});

it('ends when the learner continues — the next answer spends energy — so later questions do not repeat it', async () => {
  const { queryClient, result } = await mount(0);
  await reply(queryClient, 2);
  await waitFor(() => expect(result.current.refilled).toBe(true));

  await reply(queryClient, 1);
  await waitFor(() => expect(result.current.refilled).toBe(false));
  await reply(queryClient, 1);
  expect(result.current.refilled).toBe(false);
});

it('is never set on a surface that was not blocked', async () => {
  const { queryClient, result } = await mount(10);
  await reply(queryClient, 11);
  await reply(queryClient, 9);
  expect(result.current.refilled).toBe(false);
});
