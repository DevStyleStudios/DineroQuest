/**
 * The answer feedback sheet (`DQ-SCR-012`; `DQ-STATE-155`, `156`). Replaces the white
 * result card in the lesson footer (Polish Pass 01).
 *
 * Authority: `DQ-FLOW-011`; `DQ-DEC-013` (the correct option after a miss); `DQ-DEC-015`
 * (energy cost); `DQ-DEC-018` (D5, D8); `09_DESIGN_SYSTEM.md` v0.7 sections 2.1.1, 5.1;
 * `POLISH_PASS_01_PROPOSAL.md` section 4.3.
 *
 * A substantial, full-width surface tinted for the result — success or error — with a
 * strong edge, an icon disc that pops in, a heading (rotating praise on a correct answer;
 * the approved incorrect line on a miss), on a miss "Respuesta correcta: …", the
 * energy the answer cost as the server reported it, and **Continuar** in the matching
 * tone inside the sheet. Meaning is carried by the heading text and the ✓ / ✕ icon as
 * well as the colour (`DQ-STATE-191`).
 *
 * The explanation stays in the scrolling body (`DQ-DEC-018` D6; `DQ-DEC-010` at large
 * text). Focus moves to the heading when the sheet appears; the screen announces the
 * result once. The sheet rises over `motion.sheetEnter` and the icon disc pops over
 * `motion.resultPop`; under Reduce Motion both are simply shown, and **Continuar** works
 * from the first frame either way (`DQ-STATE-190`).
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { moveAccessibilityFocus } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion, radius, space } from '@/theme/tokens';

type FeedbackSheetProps = {
  correct: boolean;
  heading: string;
  /** "Respuesta correcta: …" after a miss, when the server revealed it. */
  correctAnswer?: string;
  /** "−2 energía", when the server's balance went down for this answer. */
  cost?: string;
  /** Shown when the result came back from reconciliation (`DQ-STATE-073`). */
  note?: string;
  continueLabel: string;
  continueLoadingLabel: string;
  continueLoading: boolean;
  onContinue: () => void;
  /** Re-runs the entrance when it changes (one per result). */
  entranceKey: string;
  testID?: string;
  resultTestID?: string;
  continueTestID?: string;
};

export function FeedbackSheet({
  correct,
  heading,
  correctAnswer,
  cost,
  note,
  continueLabel,
  continueLoadingLabel,
  continueLoading,
  onContinue,
  entranceKey,
  testID,
  resultTestID,
  continueTestID,
}: FeedbackSheetProps): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const rise = useRef(new Animated.Value(1)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const headingRef = useRef<View | null>(null);

  useEffect(() => {
    moveAccessibilityFocus(headingRef.current);
  }, [entranceKey]);

  useEffect(() => {
    if (reduceMotion) {
      rise.setValue(1);
      pop.setValue(1);
      return;
    }
    rise.setValue(0);
    pop.setValue(0.6);
    const animation = Animated.parallel([
      Animated.timing(rise, { toValue: 1, duration: motion.sheetEnter, useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, damping: 9, stiffness: 220, mass: 0.8, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [entranceKey, pop, reduceMotion, rise]);

  const ink = correct ? colors.feedbackSuccess : colors.errorStrong;
  const text = correct ? colors.successText : colors.errorText;

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.sheet,
        {
          backgroundColor: correct ? colors.successSurface : colors.errorSurface,
          borderColor: ink,
          opacity: rise,
          transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [motion.sheetOffset, 0] }) }],
        },
      ]}
    >
      <View testID={resultTestID} style={styles.headingRow}>
        <Animated.View style={[styles.disc, { backgroundColor: ink, transform: [{ scale: pop }] }]}>
          <Icon name={correct ? 'check' : 'cross'} size={26} color={colors.surfaceRaised} strokeWidth={3.5} />
        </Animated.View>
        <View ref={headingRef} accessible accessibilityRole="header" style={styles.heading}>
          <AppText variant="h2" style={{ color: text }}>
            {heading}
          </AppText>
        </View>
      </View>
      {correctAnswer !== undefined ? (
        <AppText variant="bodyStrong" style={[styles.line, { color: text }]} testID="feedback-correct-answer">
          {correctAnswer}
        </AppText>
      ) : null}
      {note !== undefined ? (
        <AppText variant="body" tone="secondary" style={styles.line}>
          {note}
        </AppText>
      ) : null}
      {cost !== undefined ? (
        <View style={styles.cost} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="feedback-energy-cost">
          <Icon name="bolt" size={16} color={colors.energyLow} />
          <AppText variant="label" style={{ color: colors.textSecondary }}>
            {cost}
          </AppText>
        </View>
      ) : null}
      <View style={styles.continue}>
        <Button
          label={continueLabel}
          loadingLabel={continueLoadingLabel}
          loading={continueLoading}
          onPress={onContinue}
          variant={correct ? 'primary' : 'error'}
          testID={continueTestID}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopWidth: 3,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: space.lg,
    paddingHorizontal: space.lg,
    marginHorizontal: -space.lg,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', columnGap: space.md },
  disc: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1 },
  line: { marginTop: space.sm },
  cost: { flexDirection: 'row', alignItems: 'center', columnGap: space.xs, marginTop: space.sm },
  continue: { marginTop: space.md },
});
