/**
 * The lesson-completion celebration — PROVISIONAL PLACEHOLDER (`DQ-DEC-021` D5).
 *
 * Authority: `DQ-DEC-021` D5 ("a restrained shape-based completion celebration ... as a
 * temporary placeholder"); `09_DESIGN_SYSTEM.md` section 3 ("Restrained celebration,
 * semantic confirmation, and immediate next-step clarity. Motion never gates
 * navigation"), section 5.1 (`motion.celebrate`), section 6 (placeholder art);
 * `DQ-STATE-190`. Asset Registry: `DQ-ASSET-009`.
 *
 * WHAT IT IS. A ring of small coins and diamonds, drawn in code from brand tokens, that
 * spreads out from behind the completion mark and comes to rest around it. No character,
 * no mascot, and nothing taken from another product's expressive assets. It is
 * decorative — the title says the lesson is complete — so it is hidden from assistive
 * technology.
 *
 * REPLACEABLE. It is one self-contained component that the completion screen places
 * behind the mark; when the mascot system arrives, it is swapped here and nowhere else.
 *
 * MOTION. One spread over `motion.celebrate`. The shapes end at rest, not faded away, so
 * under Reduce Motion the same resting arrangement is simply shown, with no timing at all.
 * Nothing on the screen waits for it.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion } from '@/theme/tokens';

type Shape = { angle: number; distance: number; size: number; kind: 'coin' | 'diamond'; tone: 'primary' | 'energy' | 'review' };

/** The resting arrangement: angles in degrees, distances as a share of the radius. */
const SHAPES: readonly Shape[] = [
  { angle: -90, distance: 1, size: 12, kind: 'coin', tone: 'energy' },
  { angle: -50, distance: 0.86, size: 10, kind: 'diamond', tone: 'primary' },
  { angle: -15, distance: 1, size: 9, kind: 'coin', tone: 'review' },
  { angle: 20, distance: 0.9, size: 12, kind: 'diamond', tone: 'energy' },
  { angle: 55, distance: 1, size: 10, kind: 'coin', tone: 'primary' },
  { angle: 125, distance: 1, size: 10, kind: 'coin', tone: 'energy' },
  { angle: 160, distance: 0.9, size: 12, kind: 'diamond', tone: 'review' },
  { angle: 195, distance: 1, size: 9, kind: 'coin', tone: 'primary' },
  { angle: 230, distance: 0.86, size: 10, kind: 'diamond', tone: 'energy' },
];

export function CompletionCelebration({ size, testID }: { size: number; testID?: string }): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const spread = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      spread.setValue(1);
      return;
    }
    spread.setValue(0);
    const animation = Animated.timing(spread, { toValue: 1, duration: motion.celebrate, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, spread]);

  const radius = size / 2;
  const fill = { primary: colors.actionPrimary, energy: colors.energyAccent, review: colors.reviewAccent };

  return (
    <View
      testID={testID}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.layer, { width: size, height: size }]}
    >
      {SHAPES.map((shape, index) => {
        const radians = (shape.angle * Math.PI) / 180;
        const x = Math.cos(radians) * radius * shape.distance;
        const y = Math.sin(radians) * radius * shape.distance;
        return (
          <Animated.View
            key={index}
            style={[
              styles.shape,
              {
                width: shape.size,
                height: shape.size,
                marginLeft: -shape.size / 2,
                marginTop: -shape.size / 2,
                borderRadius: shape.kind === 'coin' ? shape.size / 2 : 2,
                backgroundColor: fill[shape.tone],
                opacity: spread.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
                transform: [
                  { translateX: spread.interpolate({ inputRange: [0, 1], outputRange: [x * 0.4, x] }) },
                  { translateY: spread.interpolate({ inputRange: [0, 1], outputRange: [y * 0.4, y] }) },
                  { rotate: shape.kind === 'diamond' ? '45deg' : '0deg' },
                  { scale: spread.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/** For tests: the resting arrangement's shape count. */
export const CELEBRATION_SHAPES = SHAPES.length;

const styles = StyleSheet.create({
  layer: { position: 'absolute' },
  shape: { position: 'absolute', left: '50%', top: '50%' },
});
