/**
 * The learner's energy, from the query cache.
 *
 * Authority: `DQ-DEC-015`; `08_DATA_FRESHNESS_CONTRACT.md` (energy is server-
 * authoritative, refreshed on entry, on foreground return, and after each write, and
 * the countdown uses the server's `next_refill_at`); `DQ-STATE-195`–`DQ-STATE-199`.
 *
 * Shared by the path and the lesson, so it lives here rather than in either feature
 * (`06_ARCHITECTURE.md` section 5 rule 3). The lesson controller seeds the entry from
 * the replies that carry energy (`seedEnergy`), so the balance on screen is always one
 * the server returned — never one this client computed.
 *
 * THE COUNTDOWN USES THE SERVER'S CLOCK. Each snapshot carries `serverNow`. The
 * difference between it and the device clock at receipt is the skew, and the time
 * until the next unit is `nextRefillAt − (device now + skew)`. A device clock that is
 * wrong by hours still shows the right number of minutes, and changing it cannot make
 * energy arrive sooner: the server refills from its own time. When the due time
 * passes, energy is read again; the balance shown changes only when the server says.
 *
 * UNKNOWN IS NOT EMPTY (`DQ-STATE-199`). When the read fails and nothing is cached,
 * `energy` is null: no balance is shown, no gate is claimed, and writes rely on the
 * server's answer.
 *
 * Under the reduced-motion and screen-reader settings nothing animates here: the
 * minutes are text, updated at most every 15 seconds.
 */

import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { queryKeys } from '@/lib/queryKeys';
import { getEnergy, type EnergySnapshot } from '@/services/lessons';

/** A snapshot and the device time it arrived, for the skew. */
export type EnergyEntry = { snapshot: EnergySnapshot; receivedAt: number };

class EnergyReadError extends Error {}

const TICK_MS = 15_000;

/** `DQ-DEC-015`: the server refills 1 unit per 30 minutes; used only to draw the ring. */
const REFILL_INTERVAL_MS = 30 * 60_000;

/** How many reply snapshots have been seeded, per account; see `readEnergy`. */
const seeds = new Map<string, number>();

/** Put a server-returned snapshot in the cache. */
export function seedEnergy(queryClient: QueryClient, userId: string, snapshot: EnergySnapshot): void {
  seeds.set(userId, (seeds.get(userId) ?? 0) + 1);
  const entry: EnergyEntry = { snapshot, receivedAt: Date.now() };
  queryClient.setQueryData(queryKeys.energy(userId), entry);
}

/**
 * The query's read. A READ IN FLIGHT NEVER REPLACES A NEWER REPLY: when a write's reply
 * was seeded while this read was outstanding, the read may have run on the server
 * before that write, and react-query would otherwise store it over the reply — the
 * chip would count back up past the energy just spent and, from 0, report energy back
 * (`DQ-STATE-197`) that never came. The seeded reply is at least as new as the write,
 * so it is kept; the due-time re-read still picks up any later refill.
 */
export async function readEnergy(queryClient: QueryClient, userId: string): Promise<EnergyEntry> {
  const seedsBefore = seeds.get(userId) ?? 0;
  const result = await getEnergy();
  // Thrown, so a failed refetch keeps the last server value on screen.
  if (!result.ok) throw new EnergyReadError(result.error.code);
  const cached = queryClient.getQueryData<EnergyEntry>(queryKeys.energy(userId));
  if (cached !== undefined && (seeds.get(userId) ?? 0) !== seedsBefore) return cached;
  return { snapshot: result.data, receivedAt: Date.now() };
}

/** Milliseconds until the next unit by the server's clock; null at the maximum. */
export function msUntilNextUnit(entry: EnergyEntry, deviceNow: number): number | null {
  const { nextRefillAt, serverNow } = entry.snapshot;
  if (nextRefillAt === null) return null;
  const skew = Date.parse(serverNow) - entry.receivedAt;
  return Date.parse(nextRefillAt) - (deviceNow + skew);
}

/** Whole minutes to show; never 0 while a unit is still due. */
export function minutesUntil(ms: number): number {
  return Math.max(1, Math.ceil(ms / 60_000));
}

export type EnergyState = {
  /** Null when energy is unknown (`DQ-STATE-199`). */
  energy: EnergySnapshot | null;
  /** The server says the balance is 0 (`DQ-STATE-196`). */
  blocked: boolean;
  /** Minutes until the next unit, while one is due. */
  minutesToNext: number | null;
  /** Share of the current 30-minute interval already waited, 0 to 1, for the refill ring; null at the maximum. */
  intervalElapsed: number | null;
  /** Energy came back while this surface was blocked (`DQ-STATE-197`). */
  refilled: boolean;
  refresh: () => void;
};

export function useEnergy(userId: string | null): EnergyState {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.energy(userId ?? ''),
    enabled: userId !== null,
    refetchOnMount: 'always',
    queryFn: () => readEnergy(queryClient, userId ?? ''),
  });

  // Foreground return re-reads, as the path does. Nothing polls in the background.
  const { refetch } = query;
  useEffect(() => {
    if (userId === null) return;
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [refetch, userId]);

  const entry = query.data ?? null;
  const [deviceNow, setDeviceNow] = useState(() => Date.now());
  const msLeft = entry === null ? null : msUntilNextUnit(entry, deviceNow);
  const blocked = entry !== null && entry.snapshot.balance === 0;

  // Remembered for this mount only: the surface was blocked and the server now reports
  // energy again. `DQ-STATE-197` exits on "Continue", so it ends the next time the
  // server's balance goes down — the learner answered. The question route and the path
  // stay mounted across questions; without this exit every later question would show
  // and announce it again, and the path would still offer to continue a finished lesson.
  const wasBlocked = useRef(false);
  const lastBalance = useRef<number | null>(null);
  const [refilled, setRefilled] = useState(false);
  useEffect(() => {
    const balance = entry?.snapshot.balance ?? null;
    const before = lastBalance.current;
    lastBalance.current = balance;
    if (blocked) {
      wasBlocked.current = true;
      setRefilled(false);
    } else if (wasBlocked.current && entry !== null) {
      wasBlocked.current = false;
      setRefilled(true);
    } else if (before !== null && balance !== null && balance < before) {
      setRefilled(false);
    }
  }, [blocked, entry]);

  // Read again when the next unit is due. While blocked, also refresh the minutes.
  useEffect(() => {
    if (entry === null || userId === null) return;
    const ms = msUntilNextUnit(entry, Date.now());
    if (ms === null) return;
    const due = setTimeout(
      () => void queryClient.invalidateQueries({ queryKey: queryKeys.energy(userId) }),
      Math.max(ms, 0) + 500,
    );
    const tick = blocked ? setInterval(() => setDeviceNow(Date.now()), TICK_MS) : null;
    return () => {
      clearTimeout(due);
      if (tick !== null) clearInterval(tick);
    };
  }, [blocked, entry, queryClient, userId]);

  return {
    energy: entry?.snapshot ?? null,
    blocked,
    minutesToNext: msLeft === null ? null : minutesUntil(msLeft),
    intervalElapsed: msLeft === null ? null : Math.min(1, Math.max(0, 1 - msLeft / REFILL_INTERVAL_MS)),
    refilled,
    refresh: () => void refetch(),
  };
}
