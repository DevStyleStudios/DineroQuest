/**
 * The answer feedback sheet (`DQ-SCR-012`; `DQ-STATE-155`, `156`).
 *
 * Authority: `DQ-FLOW-011`; `DQ-CAP-018` (criteria 2 and 5 as amended by `DQ-DEC-020`);
 * `DQ-DEC-013` (the correct option after a miss); `DQ-DEC-018` (D5); `DQ-DEC-019`;
 * `DQ-DEC-020`; `09_DESIGN_SYSTEM.md` sections 2.1.1 and 5.1; `10_DESIGN_HANDOFF.md`
 * `DQ-SCR-012`.
 *
 * CONCISE BY DEFAULT (Polish Pass 02). A tinted, full-width surface with an icon disc and
 * a short heading (rotating praise, or the incorrect line); after a miss, the correct
 * answer at once; a "¿Por qué?" details control; and **Continuar** in the result's tone.
 * No energy cost is drawn (`DQ-DEC-019` (1)), and the explanation is not shown.
 *
 * THE EXPLANATION, ON REQUEST (`DQ-DEC-020`). The details control opens the explanation in
 * the shared bottom sheet, titled with the control's own label. It is a button with a
 * clear label, a hint, and an expanded state while the sheet is open. The explanation is
 * not announced when the result arrives; opening the sheet moves screen-reader focus to
 * its title, then the explanation, then its close action, and closing it returns focus
 * to the control. It opens over the lesson rather than growing this sheet, so the fixed
 * header and footer keep their size and the top bar never joins the scroll content
 * because the learner asked for detail (`DQ-DEC-010`).
 *
 * POLISH PASS 03 (`DQ-DEC-021`). The "¿Por qué?" control sits at the trailing end of the
 * heading row (T1-2); when the heading and the control do not fit on one line, as at large
 * text, the control wraps below and stays at the trailing edge. The visible "Respuesta
 * correcta: …" line is gone at every text size (D3): the revealed option carries the
 * correct answer on screen (its ✓, check tick, and heavier border), and the screen's
 * announcement still says it. A correct answer to a returning question shows the review
 * mark beside the result (`review`), so a recovered question reads as Review.
 *
 * Meaning is carried by the heading text and the ✓ / ✕ icon as well as the colour
 * (`DQ-STATE-191`). Focus moves to the heading when the sheet appears; the screen
 * announces the result once. The sheet rises over `motion.sheetEnter` and the icon disc
 * pops over `motion.resultPop`; under Reduce Motion both are simply shown, and every
 * control works from the first frame either way (`DQ-STATE-190`).
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { moveAccessibilityFocus } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, motion, radius, space } from '@/theme/tokens';

type FeedbackSheetProps = {
  correct: boolean;
  heading: string;
  /** A returning question answered correctly: the review mark joins the result. */
  review?: boolean;
  /** Shown when the result came back from reconciliation (`DQ-STATE-073`). */
  note?: string;
  /** The server's explanation for this question; shown only on request. */
  explanation: string;
  detailsLabel: string;
  detailsHint: string;
  detailsCloseLabel: string;
  continueLabel: string;
  continueLoadingLabel: string;
  continueLoading: boolean;
  onContinue: () => void;
  /** Re-runs the entrance, and closes the explanation, when it changes (one per result). */
  entranceKey: string;
  testID?: string;
  resultTestID?: string;
  continueTestID?: string;
  detailsTestID?: string;
};

export function FeedbackSheet({
  correct,
  heading,
  review = false,
  note,
  explanation,
  detailsLabel,
  detailsHint,
  detailsCloseLabel,
  continueLabel,
  continueLoadingLabel,
  continueLoading,
  onContinue,
  entranceKey,
  testID,
  resultTestID,
  continueTestID,
  detailsTestID,
}: FeedbackSheetProps): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const rise = useRef(new Animated.Value(1)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const headingRef = useRef<View | null>(null);
  const detailsRef = useRef<View | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    setDetailsOpen(false);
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
        <View style={styles.result}>
          <Animated.View style={[styles.disc, { backgroundColor: ink, transform: [{ scale: pop }] }]}>
            <Icon name={correct ? 'check' : 'cross'} size={26} color={colors.surfaceRaised} strokeWidth={3.5} />
          </Animated.View>
          {review && correct ? (
            // Decorative: the heading ("¡Ahora sí!") says the same thing.
            <Animated.View
              testID="feedback-review-mark"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.reviewDisc, { backgroundColor: colors.reviewAccent, borderColor: colors.successSurface, transform: [{ scale: pop }] }]}
            >
              <Icon name="review" size={14} color={colors.surfaceRaised} strokeWidth={3} />
            </Animated.View>
          ) : null}
          <View ref={headingRef} accessible accessibilityRole="header" style={styles.heading}>
            <AppText variant="h2" style={{ color: text }}>
              {heading}
            </AppText>
          </View>
        </View>
        <Pressable
          ref={detailsRef}
          testID={detailsTestID}
          onPress={() => setDetailsOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={detailsLabel}
          accessibilityHint={detailsHint}
          accessibilityState={{ expanded: detailsOpen }}
          style={({ pressed }) => [styles.details, pressed ? styles.detailsPressed : null]}
        >
          <Icon name="info" size={20} color={text} strokeWidth={2.5} />
          <AppText variant="bodyStrong" style={{ color: text }}>
            {detailsLabel}
          </AppText>
        </Pressable>
      </View>
      {note !== undefined ? (
        <AppText variant="body" tone="secondary" style={styles.line}>
          {note}
        </AppText>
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
      <BottomSheet
        visible={detailsOpen}
        title={detailsLabel}
        closeLabel={detailsCloseLabel}
        onClose={() => setDetailsOpen(false)}
        onDismissed={() => moveAccessibilityFocus(detailsRef.current)}
        testID={detailsTestID === undefined ? undefined : `${detailsTestID}-sheet`}
        closeTestID={detailsTestID === undefined ? undefined : `${detailsTestID}-close`}
      >
        <AppText variant="body" testID={detailsTestID === undefined ? undefined : `${detailsTestID}-explanation`}>
          {explanation}
        </AppText>
      </BottomSheet>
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
  // The result grows and shrinks; the control keeps its size and, when the two do not
  // fit on one line, wraps under the result at the trailing edge.
  headingRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', columnGap: space.md },
  result: { flexDirection: 'row', alignItems: 'center', columnGap: space.md, flexGrow: 1, flexShrink: 1, flexBasis: 180 },
  disc: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  // Overlaps the result disc's lower trailing edge, like a seal on it.
  reviewDisc: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -space.xl,
    marginTop: space.xl,
  },
  heading: { flex: 1 },
  line: { marginTop: space.sm },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.xs,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: space.sm,
  },
  detailsPressed: { opacity: 0.6 },
  continue: { marginTop: space.md },
});
