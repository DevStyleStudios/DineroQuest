/**
 * A read in flight never replaces a newer reply in the energy cache (`DQ-DEC-015`;
 * `08_DATA_FRESHNESS_CONTRACT.md` — the balance shown is always one the server returned,
 * and never an older one over a newer one).
 *
 * The race: the energy read is refetched on mount, on foreground return, and when the
 * next unit is due. If one is outstanding when an answer's reply seeds the cache, and it
 * ran on the server before that answer, react-query stores it over the reply when it
 * resolves — the chip counts back up past the energy just spent, and from 0 the surface
 * reports energy back (`DQ-STATE-197`) that never came.
 *
 * Proves the cache rule with a real QueryClient and a stubbed service only
 * (`11_TEST_STRATEGY.md` section 2).
 */

import { QueryClient } from '@tanstack/react-query';

import { readEnergy, seedEnergy, type EnergyEntry } from '@/hooks/useEnergy';
import { queryKeys } from '@/lib/queryKeys';
import type { ServiceResult } from '@/lib/errors';
import type { EnergySnapshot } from '@/services/lessons';

const mockGetEnergy = jest.fn<Promise<ServiceResult<EnergySnapshot>>, []>();
jest.mock('@/services/lessons', () => ({ getEnergy: () => mockGetEnergy() }));

const snapshot = (balance: number, serverNow: string): EnergySnapshot => ({
  balance,
  max: 25,
  nextRefillAt: '2026-10-02T12:30:00Z',
  serverNow,
});

function deferred(): { promise: Promise<ServiceResult<EnergySnapshot>>; resolve: (v: ServiceResult<EnergySnapshot>) => void } {
  let resolve!: (v: ServiceResult<EnergySnapshot>) => void;
  const promise = new Promise<ServiceResult<EnergySnapshot>>((r) => (resolve = r));
  return { promise, resolve };
}

describe('energy cache', () => {
  let queryClient: QueryClient;
  afterEach(() => queryClient.clear());

  function fetchEnergy(userId: string): Promise<EnergyEntry> {
    return queryClient.fetchQuery({ queryKey: queryKeys.energy(userId), queryFn: () => readEnergy(queryClient, userId) });
  }
  const cached = (userId: string): EnergyEntry | undefined =>
    queryClient.getQueryData<EnergyEntry>(queryKeys.energy(userId));

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockGetEnergy.mockReset();
  });

  it('a read stores what the server returned', async () => {
    mockGetEnergy.mockResolvedValue({ ok: true, data: snapshot(20, '2026-10-02T12:00:00Z') });
    await fetchEnergy('user-a');
    expect(cached('user-a')?.snapshot.balance).toBe(20);
  });

  it('an answer reply seeded while a read is in flight is not overwritten by that read', async () => {
    const read = deferred();
    mockGetEnergy.mockReturnValue(read.promise);
    const fetching = fetchEnergy('user-b');

    // The answer's reply arrives first: 1 → 0 after a wrong answer.
    seedEnergy(queryClient, 'user-b', snapshot(0, '2026-10-02T12:00:02Z'));
    // Then the read, which the server ran before the answer.
    read.resolve({ ok: true, data: snapshot(1, '2026-10-02T12:00:01Z') });
    await fetching;

    expect(cached('user-b')?.snapshot.balance).toBe(0);
  });

  it('a read sent after the last reply replaces it — a refill is not lost', async () => {
    seedEnergy(queryClient, 'user-c', snapshot(0, '2026-10-02T12:00:00Z'));
    mockGetEnergy.mockResolvedValue({ ok: true, data: snapshot(1, '2026-10-02T12:30:01Z') });
    await fetchEnergy('user-c');
    expect(cached('user-c')?.snapshot.balance).toBe(1);
  });

  it("another account's reply does not hold back this account's read", async () => {
    const read = deferred();
    mockGetEnergy.mockReturnValue(read.promise);
    const fetching = fetchEnergy('user-d');
    seedEnergy(queryClient, 'user-e', snapshot(3, '2026-10-02T12:00:02Z'));
    read.resolve({ ok: true, data: snapshot(9, '2026-10-02T12:00:01Z') });
    await fetching;
    expect(cached('user-d')?.snapshot.balance).toBe(9);
    expect(cached('user-e')?.snapshot.balance).toBe(3);
  });
});
