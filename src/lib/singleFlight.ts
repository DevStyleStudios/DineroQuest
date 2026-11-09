/**
 * Duplicate-submission suppression.
 *
 * Authority: `DQ-STATE-006` (duplicate action suppressed), whose prohibition is
 * "Issuing a second authoritative request for the same intent";
 * `DQ-FLOW-004` step 9 ("Submission controls prevent duplicate taps while the
 * request is pending"); `DQ-CAP-004` acceptance criterion 4 ("Duplicate
 * submission while a request is pending produces exactly one account").
 *
 * Disabling the button is the visible half and is necessary but not sufficient:
 * two touches can be dispatched in the same frame, before any state update has
 * re-rendered the control. This guard is the half that actually holds, because it
 * is checked synchronously at call time.
 *
 * A suppressed call returns the IN-FLIGHT promise rather than a rejection or
 * undefined, so a caller awaiting it observes the single real outcome instead of
 * having to treat suppression as a special case.
 */

export type SingleFlight<T> = {
  run: (operation: () => Promise<T>) => Promise<T>;
  readonly isRunning: boolean;
};

export function createSingleFlight<T>(): SingleFlight<T> {
  let inFlight: Promise<T> | null = null;

  return {
    run(operation: () => Promise<T>): Promise<T> {
      if (inFlight !== null) return inFlight;
      const promise = operation().finally(() => {
        inFlight = null;
      });
      inFlight = promise;
      return promise;
    },
    get isRunning(): boolean {
      return inFlight !== null;
    },
  };
}
