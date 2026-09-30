/**
 * A short entrance motion for content that replaces other content on the same
 * surface — the next question, a result panel.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 ("Respect system reduced-motion
 * preference"; no animation-only feedback); `DQ-STATE-190` (prohibited: "Blocking
 * navigation behind an animation"); `DQ-DEC-012` (Duolingo parity, gap P-13).
 *
 * Returns a value that runs from 0 to 1 over `ENTER_MS` each time `key` changes; the
 * caller maps it to opacity and an offset. Under reduced motion, or with no key, the
 * value is held at 1, so the content is simply shown. The motion never gates anything:
 * controls inside the moving content are live from the first frame.
 */

import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

export const ENTER_MS = 200;
/** How far, in points, entering content travels. */
export const ENTER_OFFSET = 24;

export function useEnterMotion(key: string | null, reduceMotion: boolean): Animated.Value {
  const progress = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (key === null || reduceMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: ENTER_MS, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [key, progress, reduceMotion]);
  return progress;
}
