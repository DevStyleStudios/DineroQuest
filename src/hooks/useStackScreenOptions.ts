/**
 * Screen options shared by every stack navigator.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 ("Respect system reduced-motion
 * preference"); `DQ-STATE-190` ("Static or minimal transitions with equivalent
 * semantic confirmation"; prohibited: "Blocking navigation behind an animation");
 * `DQ-STATE-192`.
 *
 * Step 5 honoured reduced motion inside a lesson only. Every other stack — startup,
 * language, onboarding, account access, and the lesson group — used the default
 * slide. With the system preference on, each of them now changes screen without
 * animation; nothing in the product is carried by a transition, so no meaning is lost.
 * The scene background is the canvas token, so a transition never shows a colour the
 * current appearance does not use.
 */

import { useReducedMotion } from './useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';

export type StackScreenOptions = {
  headerShown: false;
  animation: 'none' | 'default';
  contentStyle: { backgroundColor: string };
};

export function stackScreenOptions(reducedMotion: boolean, canvas: string): StackScreenOptions {
  return {
    headerShown: false,
    animation: reducedMotion ? 'none' : 'default',
    contentStyle: { backgroundColor: canvas },
  };
}

export function useStackScreenOptions(): StackScreenOptions {
  const reducedMotion = useReducedMotion();
  const { colors } = useAppTheme();
  return stackScreenOptions(reducedMotion, colors.surfaceCanvas);
}
