/**
 * The system reduced-motion preference.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 ("Respect system reduced-motion
 * preference"); `DQ-STATE-190` ("Static or minimal transitions with equivalent
 * semantic confirmation"; prohibited: "Blocking navigation behind an animation").
 *
 * Starts as `false` until the platform answers, which only affects whether the very
 * first transition animates; no meaning in the product is carried by motion, so a
 * late answer can never hide information.
 *
 * READ AGAIN ON RETURN (Part 10 iPhone QA, 10.13). A component that stays mounted for
 * the whole session — the energy chip on the path, and the explainer it owns — read the
 * preference when it mounted. After Reduce Motion was turned on in Settings, the
 * explainer still slid on the iPhone while the "Why?" sheet, mounted afresh, did not:
 * the change event evidently did not reach the long-lived component (inferred from that
 * difference; not observed natively). Changing the setting means leaving the app, so
 * the preference is read again each time the app becomes active; the change event still
 * applies when it arrives.
 *
 * START FROM WHAT IS KNOWN (Polish Pass 03). The banner, the review introduction, and the
 * completion celebration move as they appear. A fresh hook used to start at `false`
 * until the platform answered, so under Reduce Motion each of them began its motion and
 * stopped it a moment later. Every instance now starts from the last answer any instance
 * received, so once the app has asked once, a newly shown state has no timing at all.
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';

/** The last answer the platform gave any instance; null until the first. */
let known: boolean | null = null;

/** For tests: forget the last answer, as at app start. */
export function resetReducedMotionForTests(): void {
  known = null;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => known ?? false);

  useEffect(() => {
    let cancelled = false;
    const apply = (value: boolean): void => {
      known = value;
      if (!cancelled) setReduced(value);
    };
    const read = (): void => {
      void AccessibilityInfo.isReduceMotionEnabled().then(apply);
    };
    read();
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', apply);
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') read();
    });
    return () => {
      cancelled = true;
      subscription.remove();
      appState.remove();
    };
  }, []);

  return reduced;
}
