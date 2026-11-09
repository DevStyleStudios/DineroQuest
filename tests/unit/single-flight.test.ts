/**
 * Unit tests for duplicate-submission suppression.
 *
 * `DQ-CAP-004` acceptance criterion 4: "Duplicate submission while a request is
 * pending produces exactly one account." Disabling the button is not sufficient —
 * two touches can be dispatched before a state update re-renders the control — so
 * this guard is the half that actually holds, and it is worth testing directly.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import { createSingleFlight } from '@/lib/singleFlight';

/** A promise with externally controlled settlement, so timing is deterministic. */
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (reason: unknown) => void } {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('createSingleFlight', () => {
  it('runs the operation once for concurrent calls', async () => {
    const gate = deferred<string>();
    const operation = jest.fn(() => gate.promise);
    const flight = createSingleFlight<string>();

    const first = flight.run(operation);
    const second = flight.run(operation);
    const third = flight.run(operation);

    gate.resolve('done');
    await Promise.all([first, second, third]);

    expect(operation).toHaveBeenCalledTimes(1);
  });

  it('gives every suppressed caller the single real outcome', async () => {
    // Returning the in-flight promise rather than undefined means a caller awaiting a
    // suppressed call still observes what happened, instead of having to treat
    // suppression as a special case at every call site.
    const gate = deferred<string>();
    const flight = createSingleFlight<string>();

    const results = Promise.all([
      flight.run(() => gate.promise),
      flight.run(() => gate.promise),
    ]);
    gate.resolve('registered');

    expect(await results).toEqual(['registered', 'registered']);
  });

  it('allows a new run once the first has settled', async () => {
    const operation = jest.fn(async () => 'ok');
    const flight = createSingleFlight<string>();

    await flight.run(operation);
    await flight.run(operation);

    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('releases the guard after a rejection so a genuine retry is possible', async () => {
    const flight = createSingleFlight<string>();

    await expect(flight.run(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    expect(flight.isRunning).toBe(false);

    await expect(flight.run(async () => 'second')).resolves.toBe('second');
  });

  it('reports whether a run is in flight', async () => {
    const gate = deferred<string>();
    const flight = createSingleFlight<string>();

    expect(flight.isRunning).toBe(false);
    const running = flight.run(() => gate.promise);
    expect(flight.isRunning).toBe(true);

    gate.resolve('x');
    await running;
    expect(flight.isRunning).toBe(false);
  });
});
