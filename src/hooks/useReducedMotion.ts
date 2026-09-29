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
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (!cancelled) setReduced(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  return reduced;
}
