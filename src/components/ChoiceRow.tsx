/**
 * A single-select option row: answer options in the lesson, language selection, and
 * the consent acknowledgement.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Answer choice, Buttons) and v0.7
 * sections 2.1.1, 2.3, 5.1 (`DQ-DEC-018`); `DQ-STATE-057`, `DQ-STATE-185`, `DQ-STATE-191`.
 *
 * Section 3, Answer choice: "Single selection never auto-submits. Selected state
 * has border/fill/icon, not color alone." Both halves matter here.
 * `DQ-CAP-001` acceptance criterion 3 restates the first for language selection:
 * "Selecting a language does not itself advance the flow; a separate deliberate
 * action continues." So this component reports a selection and nothing else — it
 * has no navigation and no submission.
 *
 * The selected state is carried by a border-width change, a surface change, and a
 * text mark, so removing colour leaves the selection legible (`DQ-STATE-191`).
 *
 * LESSON SIZE (Polish Pass 01). Answer options use `size="lesson"`: 56 pt minimum,
 * `radius.lg`, a depth edge that a press travels into, and five states that differ by
 * fill, border weight, and a filled disc — not by border colour alone: idle, selected,
 * locked (flat and dimmed, still legible), correct (success surface, white ✓ on green),
 * and incorrect (error surface, white ✗ on red, and a short nudge). The mark stays a
 * text glyph inside the disc and is hidden from assistive technology, as before.
 *
 * CORRECT, BEYOND COLOUR (Polish Pass 03, `DQ-DEC-021` D3). With the "Respuesta
 * correcta: …" line gone from the feedback, the correct option alone shows the answer on
 * screen, so it carries two non-colour cues besides its ✓: a heavier border and a check
 * tick at its trailing edge. Its spoken name still ends with "Respuesta correcta".
 * Language and consent rows keep the default size.
 *
 * `role` chooses the accessibility semantics. Language options are radios — one of
 * a set, exactly one selected. The consent acknowledgement is a checkbox, because
 * it is an independent yes/no and `DQ-STATE-057` requires it to start unchecked.
 */

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { depth, lessonSize, MIN_TOUCH_TARGET, motion, radius, space } from '@/theme/tokens';

/** The correct option's border: heavier than a chosen or wrong one (3), so it reads without colour. */
export const CORRECT_BORDER = 4;

type ChoiceRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  role: 'radio' | 'checkbox';
  /** Supporting text rendered under the label. */
  detail?: string;
  accessibilityHint?: string;
  /** The row's host element, for moving screen-reader focus to it. */
  targetRef?: RefObject<View | null>;
  /**
   * The answer has been checked: the row can no longer be changed (`DQ-FLOW-010`: an
   * accepted answer is not withdrawn). Announced as disabled.
   */
  locked?: boolean;
  /**
   * On the chosen row after checking, the server's result, drawn as a ✓ or ✗ mark and
   * a success or error treatment (`DQ-DEC-012`, gap P-06). The same result is already
   * stated in text by the feedback sheet and announced, so the mark is hidden from
   * assistive technology and never the only signal.
   */
  result?: 'correct' | 'incorrect';
  /**
   * Spoken after the label when the mark carries meaning a screen reader would
   * otherwise miss — for example "Respuesta correcta" on the option the server
   * revealed as correct (`DQ-DEC-013`).
   */
  resultLabel?: string;
  /** `lesson` is the answer-option treatment described above. */
  size?: 'default' | 'lesson';
  testID?: string;
};

export function ChoiceRow({
  label,
  selected,
  onPress,
  role,
  detail,
  accessibilityHint,
  targetRef,
  locked = false,
  result,
  resultLabel,
  size = 'default',
  testID,
}: ChoiceRowProps): ReactNode {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const lesson = size === 'lesson';

  // `motion.result.nudge`: the chosen-wrong option shifts ±6 pt, once, when the result
  // arrives. Under Reduce Motion it does not move; the fill and the ✗ carry it.
  const nudge = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!lesson || result !== 'incorrect' || reduceMotion) return;
    const step = motion.resultNudge / 4;
    const distance = motion.nudgeDistance;
    const animation = Animated.sequence([
      Animated.timing(nudge, { toValue: distance, duration: step, useNativeDriver: true }),
      Animated.timing(nudge, { toValue: -distance, duration: step, useNativeDriver: true }),
      Animated.timing(nudge, { toValue: distance / 2, duration: step, useNativeDriver: true }),
      Animated.timing(nudge, { toValue: 0, duration: step, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [lesson, nudge, reduceMotion, result]);

  // `motion.optionSettle` (Polish Pass 03): the option the learner chose settles — a short
  // swell and back — when the server says it is correct. Under Reduce Motion it does not
  // move; the fill, the ✓, and the tick carry it.
  const settle = useRef(new Animated.Value(1)).current;
  const settles = lesson && selected && result === 'correct';
  useEffect(() => {
    if (!settles || reduceMotion) {
      settle.setValue(1);
      return;
    }
    const half = motion.optionSettle / 2;
    const animation = Animated.sequence([
      Animated.timing(settle, { toValue: 1.03, duration: half, useNativeDriver: true }),
      Animated.timing(settle, { toValue: 1, duration: half, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, settle, settles]);

  const resultColor =
    result === 'correct' ? colors.feedbackSuccess : result === 'incorrect' ? colors.errorStrong : null;
  const mark =
    result === 'correct'
      ? '✓'
      : result === 'incorrect'
        ? '✗'
        : selected
          ? role === 'radio'
            ? '◉'
            : '✓'
          : role === 'radio'
            ? '○'
            : '□';

  const fill = (pressed: boolean): string => {
    if (result === 'correct' && lesson) return colors.successSurface;
    if (result === 'incorrect' && lesson) return colors.errorSurface;
    if (selected || (lesson && pressed)) return colors.surfaceSubtle;
    return colors.surfaceRaised;
  };
  const border = (pressed: boolean): string =>
    resultColor ?? (pressed ? colors.focusRing : selected ? colors.actionPrimary : colors.borderDefault);
  const borderWidth = lesson ? (result === 'correct' ? CORRECT_BORDER : selected || result !== undefined ? 3 : 2) : selected ? 2 : 1;

  // Raised only while it can still be pressed; a locked row is flat. Pressed, the face
  // moves down into the edge (none under Reduce Motion), so nothing below shifts.
  const raised = lesson && !locked;
  const edgeStyle = (pressed: boolean) => {
    if (!lesson) return null;
    if (!raised || (pressed && !reduceMotion)) return { borderBottomWidth: borderWidth, marginTop: depth.press };
    return {
      borderBottomWidth: borderWidth + depth.press,
      borderBottomColor: selected ? colors.actionPrimaryPressed : colors.controlEdge,
      marginTop: 0,
    };
  };
  const dimmed = lesson && locked && result === undefined && !selected;

  return (
    <Animated.View style={lesson ? { transform: [{ translateX: nudge }, { scale: settle }] } : undefined}>
      <Pressable
        ref={targetRef}
        testID={testID}
        onPress={onPress}
        disabled={locked}
        accessibilityRole={role}
        accessibilityLabel={resultLabel === undefined ? label : `${label}. ${resultLabel}`}
        // `checked` is what a screen reader reads out. Without it the row announces
        // as an unlabelled control and the selection is invisible to the learner.
        accessibilityState={{ checked: selected, selected, disabled: locked }}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [
          styles.row,
          lesson ? styles.lessonRow : null,
          { backgroundColor: fill(pressed), borderColor: border(pressed), borderWidth },
          edgeStyle(pressed),
        ]}
      >
        <View style={[styles.markColumn, lesson ? styles.lessonMarkColumn : null]}>
          <View style={lesson ? [styles.disc, resultColor === null ? null : { backgroundColor: resultColor }] : undefined}>
            <AppText
              variant={lesson ? 'h3' : 'bodyStrong'}
              tone={
                lesson && resultColor !== null
                  ? 'onAction'
                  : result === 'incorrect'
                    ? 'error'
                    : selected
                      ? 'primary'
                      : 'muted'
              }
              accessibilityElementsHidden
              importantForAccessibility="no"
              testID={testID === undefined ? undefined : `${testID}-mark`}
            >
              {mark}
            </AppText>
          </View>
        </View>
        <View style={styles.textColumn}>
          <AppText variant="bodyStrong" tone={dimmed ? 'secondary' : 'primary'}>
            {label}
          </AppText>
          {detail === undefined ? null : (
            <AppText variant="caption" tone="secondary" style={styles.detail}>
              {detail}
            </AppText>
          )}
        </View>
        {lesson && result === 'correct' ? (
          <View
            testID={testID === undefined ? undefined : `${testID}-correct-tick`}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.tick, { borderColor: colors.feedbackSuccess, backgroundColor: colors.surfaceRaised }]}
          >
            <Icon name="check" size={18} color={colors.feedbackSuccess} strokeWidth={3.5} />
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    padding: space.lg,
    marginBottom: space.md,
  },
  lessonRow: {
    minHeight: lessonSize.optionMinHeight,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginBottom: space.sm,
  },
  markColumn: { width: space.xxl },
  lessonMarkColumn: { width: space.xxxl - space.xs },
  // An exact half-size radius: Android drew radius.pill (999) on this small view as a square.
  disc: { width: 32, height: 32, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  textColumn: { flex: 1 },
  tick: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: space.sm,
  },
  detail: { marginTop: space.xs },
});
