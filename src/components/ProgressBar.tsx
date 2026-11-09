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
 *
 * HEIGHT (Polish Pass 03, T1-1). The track is exactly `lessonSize.progressHeight`. It
 * used to grow (`flexGrow`) along its parent's main axis, which is vertical: in Polish
 * Pass 01 that made it about 24 dp, and inside the 48 dp `AppBar` row of Polish Pass 02
 * it filled the row and measured 48 dp in the emulator tour. It now takes the width of
 * its slot and no extra height.
 *
 * SWEEP (Polish Pass 03, `motion.progressSweep`). When the fill grows — a question earned —
 * a soft highlight travels along it once. During review it is drawn in the review
 * colour, so a recovered question fills its share as Review, with no count shown
 * (`DQ-DEC-021` D2). Under reduced motion there is no sweep.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  const sweep = useRef(new Animated.Value(0)).current;
  const previous = useRef(clamped);
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    const grew = clamped > previous.current;
    previous.current = clamped;
    if (reduceMotion) {
      fill.setValue(clamped);
      sweep.setValue(0);
      return;
    }
    const steps = [Animated.timing(fill, { toValue: clamped, duration: motion.progressFill, useNativeDriver: false })];
    if (grew) {
      sweep.setValue(0);
      steps.push(Animated.timing(sweep, { toValue: 1, duration: motion.progressSweep, useNativeDriver: true }));
    }
    const animation = Animated.parallel(steps);
    animation.start();
    return () => animation.stop();
  }, [clamped, fill, reduceMotion, sweep]);

  const band = Math.max(24, trackWidth * 0.25);

  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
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
        <Animated.View
          pointerEvents="none"
          testID={testID === undefined ? undefined : `${testID}-sweep`}
          style={[
            styles.sweep,
            {
              width: band,
              backgroundColor: reviewing ? colors.reviewAccent : colors.surfaceRaised,
              opacity: sweep.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.55, 0.55, 0] }),
              transform: [{ translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-band, trackWidth * clamped] }) }],
            },
          ]}
        />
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
    alignSelf: 'stretch',
  },
  fill: { height: '100%', borderRadius: radius.pill, overflow: 'hidden' },
  highlight: { height: 3, marginTop: 3, marginHorizontal: 6, borderRadius: radius.pill, opacity: 0.35 },
  sweep: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.pill },
});
