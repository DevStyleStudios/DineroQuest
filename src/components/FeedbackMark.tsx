/**
 * The DineroQuest feedback mark — PLACEHOLDER (`DQ-DEC-018` D9, D10).
 *
 * Authority: `POLISH_PASS_01_PROPOSAL.md` section 4.6; `09_DESIGN_SYSTEM.md` v0.7 section 6
 * ("simple DQ monogram, emerald field, mustard accent, flat vector geometry; no
 * dollar-sign mascot, no imitation of another learning product").
 *
 * An original geometric coin: a mustard ring around an emerald disc, whose centre shows
 * the moment — a check when a lesson is complete, a resting line while energy
 * recharges, a loop when missed questions return. It is not a character and copies no
 * other product's shapes. It is a temporary placeholder: it is never presented as final
 * art, and production artwork remains `OWNER_ACTIONS.md` OA-008.
 *
 * Decorative: always beside text that says the same thing, so hidden from assistive
 * technology. Its entrance scales in with a short spring, and under Reduce Motion it is
 * simply shown.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';

export type MarkState = 'complete' | 'resting' | 'review';

export function FeedbackMark({ state, size = 72, testID }: { state: MarkState; size?: number; testID?: string }): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0.6)).current;

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    scale.setValue(0.6);
    const animation = Animated.spring(scale, { toValue: 1, damping: 12, stiffness: 160, mass: 1, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, scale, state]);

  const disc = state === 'complete' ? colors.actionPrimary : state === 'review' ? colors.reviewAccent : colors.energyEmpty;
  const ring = state === 'review' ? colors.reviewSurface : colors.energyAccent;
  const inner = colors.surfaceRaised;

  return (
    <Animated.View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, transform: [{ scale }] }}
    >
      <Svg width={size} height={size} viewBox="0 0 72 72">
        <Circle cx={36} cy={36} r={33} fill={ring} />
        <Circle cx={36} cy={36} r={26} fill={disc} />
        <Circle cx={36} cy={36} r={20} fill="none" stroke={inner} strokeOpacity={0.35} strokeWidth={2} />
        {state === 'complete' ? (
          <Path d="M25 37l7.5 7.5L47 29" stroke={inner} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ) : null}
        {state === 'resting' ? (
          <Path d="M26 38c3 3 7 3 10 0M36 38c3 3 7 3 10 0" stroke={inner} strokeWidth={4} strokeLinecap="round" fill="none" />
        ) : null}
        {state === 'review' ? (
          <>
            <Path d="M46 36a10 10 0 1 1-2.93-7.07" stroke={inner} strokeWidth={4} strokeLinecap="round" fill="none" />
            <Path d="M46 25v6h-6" stroke={inner} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        ) : null}
      </Svg>
    </Animated.View>
  );
}
