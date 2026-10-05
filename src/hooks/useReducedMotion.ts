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
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const read = (): void => {
      void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
        if (!cancelled) setReduced(value);
      });
    };
    read();
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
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
