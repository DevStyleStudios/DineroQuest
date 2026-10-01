/**
 * A single-select option row, used by language selection and by the consent
 * acknowledgement.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Answer choice, Buttons);
 * `DQ-STATE-057`, `DQ-STATE-185`, `DQ-STATE-191`.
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
 * The mark is a text glyph rather than an image because every asset requires an
 * Asset Registry record before implementation use (`09` section 6), and no such
 * record exists.
 *
 * `role` chooses the accessibility semantics. Language options are radios — one of
 * a set, exactly one selected. The consent acknowledgement is a checkbox, because
 * it is an independent yes/no and `DQ-STATE-057` requires it to start unchecked.
 */

import type { ReactNode, RefObject } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, radius, space } from '@/theme/tokens';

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
   * a success or error border (`DQ-DEC-012`, gap P-06). The same result is already
   * stated in text by the feedback panel and announced, so the mark is hidden from
   * assistive technology and never the only signal.
   */
  result?: 'correct' | 'incorrect';
  /**
   * Spoken after the label when the mark carries meaning a screen reader would
   * otherwise miss — for example "Respuesta correcta" on the option the server
   * revealed as correct (`DQ-DEC-013`).
   */
  resultLabel?: string;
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
  testID,
}: ChoiceRowProps): ReactNode {
  const { colors } = useAppTheme();
  const resultColor =
    result === 'correct' ? colors.feedbackSuccess : result === 'incorrect' ? colors.feedbackError : null;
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

  return (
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
        {
          backgroundColor: selected ? colors.surfaceSubtle : colors.surfaceRaised,
          borderColor:
            resultColor ??
            (pressed ? colors.focusRing : selected ? colors.actionPrimary : colors.borderDefault),
          borderWidth: selected ? 2 : 1,
        },
      ]}
    >
      <View style={styles.markColumn}>
        <AppText
          variant="bodyStrong"
          tone={result === 'incorrect' ? 'error' : selected ? 'primary' : 'muted'}
          accessibilityElementsHidden
          importantForAccessibility="no"
          testID={testID === undefined ? undefined : `${testID}-mark`}
        >
          {mark}
        </AppText>
      </View>
      <View style={styles.textColumn}>
        <AppText variant="bodyStrong">{label}</AppText>
        {detail === undefined ? null : (
          <AppText variant="caption" tone="secondary" style={styles.detail}>
            {detail}
          </AppText>
        )}
      </View>
    </Pressable>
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
  markColumn: { width: space.xxl },
  textColumn: { flex: 1 },
  detail: { marginTop: space.xs },
});
