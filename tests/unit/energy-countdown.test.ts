/**
 * The energy countdown uses the server's clock (`DQ-DEC-015`; `08_DATA_FRESHNESS_CONTRACT.md`).
 *
 * The scope-change record's client test plan: "countdown from the server time with
 * clock skew". A device clock that is wrong shows the right minutes, and the minutes
 * never read 0 while a unit is still due. The balance itself is never computed on the
 * device — these functions return only time.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import { minutesUntil, msUntilNextUnit, type EnergyEntry } from '@/hooks/useEnergy';

const MIN = 60_000;

function entry(serverNow: string, nextRefillAt: string | null, receivedAt: number): EnergyEntry {
  return { snapshot: { balance: 0, max: 25, nextRefillAt, serverNow }, receivedAt };
}

describe('msUntilNextUnit', () => {
  const server = '2026-10-01T12:00:00Z';
  const due = '2026-10-01T12:30:00Z';

  it('with matching clocks, is the time to the server due time', () => {
    const at = Date.parse(server);
    expect(msUntilNextUnit(entry(server, due, at), at)).toBe(30 * MIN);
    expect(msUntilNextUnit(entry(server, due, at), at + 10 * MIN)).toBe(20 * MIN);
  });

  it('a device clock three hours fast still shows 30 minutes, not a negative time', () => {
    const fast = Date.parse(server) + 3 * 60 * MIN;
    expect(msUntilNextUnit(entry(server, due, fast), fast)).toBe(30 * MIN);
  });

  it('a device clock an hour slow still shows 30 minutes, not 90', () => {
    const slow = Date.parse(server) - 60 * MIN;
    expect(msUntilNextUnit(entry(server, due, slow), slow + 5 * MIN)).toBe(25 * MIN);
  });

  it('has nothing to count down at the maximum', () => {
    expect(msUntilNextUnit(entry(server, null, Date.parse(server)), Date.parse(server))).toBeNull();
  });
});

describe('minutesUntil', () => {
  it('rounds up, so 29 minutes 1 second reads 30', () => {
    expect(minutesUntil(29 * MIN + 1000)).toBe(30);
  });

  it('never reads 0 while a unit is still due, or once it is due and not yet read', () => {
    expect(minutesUntil(1000)).toBe(1);
    expect(minutesUntil(0)).toBe(1);
    expect(minutesUntil(-5000)).toBe(1);
  });
});
