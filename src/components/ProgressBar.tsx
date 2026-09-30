/**
 * A lesson progress bar.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Progress: "Show clear
 * completion/progress meaning"; Lesson UI: "Fixed progress context"), section 5
 * (reduced motion); `DQ-STATE-190`; `DQ-DEC-012` (Duolingo parity, gaps P-05 and P-12
 * in `DUOLINGO_PARITY_GAP_ANALYSIS.md`).
 *
 * The bar is decorative for assistive technology: the lesson's counter text beside it
 * ("Pregunta 1 de 3", with its own accessibility label) carries the same meaning, so
 * the bar is hidden from the accessibility tree rather than announced twice
 * (`DQ-STATE-186`). Its meaning is its length, never its colour alone.
 *
 * The fill animates to a new value only when motion is allowed; under reduced motion
 * it is set directly. Nothing waits on the animation.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius } from '@/theme/tokens';

const FILL_MS = 250;

type ProgressBarProps = {
  /** Share complete, 0 to 1. Values outside that range are clamped. */
  value: number;
  testID?: string;
};

export function ProgressBar({ value, testID }: ProgressBarProps): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, value));
  const fill = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    if (reduceMotion) {
      fill.setValue(clamped);
      return;
    }
    const animation = Animated.timing(fill, { toValue: clamped, duration: FILL_MS, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [clamped, fill, reduceMotion]);

  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}
    >
      <Animated.View
        testID={testID === undefined ? undefined : `${testID}-fill`}
        style={[
          styles.fill,
          {
            backgroundColor: colors.actionPrimary,
            width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, borderRadius: radius.pill, overflow: 'hidden', flexGrow: 1 },
  fill: { height: '100%', borderRadius: radius.pill },
});
