/**
 * A lesson progress bar.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Progress: "Show clear
 * completion/progress meaning"; Lesson UI: "Fixed progress context"), section 5
 * (reduced motion), v0.7 sections 2.3 and 5.1 (`DQ-DEC-018`); `DQ-STATE-190`;
 * `DQ-DEC-012` (gaps P-05 and P-12).
 *
 * The bar is decorative for assistive technology: the lesson's counter text beside it
 * ("Pregunta 1 de 3", with its own accessibility label) carries the same meaning, so
 * the bar is hidden from the accessibility tree rather than announced twice
 * (`DQ-STATE-186`). Its meaning is its length, never its colour alone.
 *
 * Polish Pass 01: 16 pt tall (`lessonSize.progressHeight`), with a highlight along the
 * top of the fill so it reads as a solid object. While missed questions are being
 * asked again (`reviewing`), the part still to be earned is drawn as a review segment
 * in `color.review.*` — so returning to "Pregunta 1 de 3" after "3 de 3" reads as
 * intended rather than as a reset (`DQ-STATE-198`).
 *
 * The fill animates to a new value over `motion.progressFill` only when motion is
 * allowed; under reduced motion it is set directly. Nothing waits on the animation.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { lessonSize, motion, radius } from '@/theme/tokens';

type ProgressBarProps = {
  /** Share complete, 0 to 1. Values outside that range are clamped. */
  value: number;
  /** Missed questions are being asked again: show what remains as a review segment. */
  reviewing?: boolean;
  testID?: string;
};

export function ProgressBar({ value, reviewing = false, testID }: ProgressBarProps): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, value));
  const fill = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    if (reduceMotion) {
      fill.setValue(clamped);
      return;
    }
    const animation = Animated.timing(fill, { toValue: clamped, duration: motion.progressFill, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [clamped, fill, reduceMotion]);

  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.track,
        {
          backgroundColor: reviewing ? colors.reviewSurface : colors.surfaceSubtle,
          borderColor: reviewing ? colors.reviewAccent : 'transparent',
        },
      ]}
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
      >
        <View style={[styles.highlight, { backgroundColor: colors.surfaceRaised }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: lessonSize.progressHeight,
    borderRadius: radius.pill,
    borderWidth: 2,
    overflow: 'hidden',
    flexGrow: 1,
  },
  fill: { height: '100%', borderRadius: radius.pill, overflow: 'hidden' },
  highlight: { height: 3, marginTop: 3, marginHorizontal: 6, borderRadius: radius.pill, opacity: 0.35 },
});
