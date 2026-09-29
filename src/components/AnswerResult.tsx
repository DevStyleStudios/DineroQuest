/**
 * The server's evaluation of a submitted answer, with its explanation.
 *
 * Authority: `DQ-SCR-012`; `DQ-CAP-018` criteria 1–5; `DQ-FLOW-011` ("Screen-reader
 * focus must move to the result and explanation before the continue action");
 * `DQ-STATE-155`, `156`, `185`, `186`, `190`, `191`; `09_DESIGN_SYSTEM.md` section 3
 * (Lesson UI: "feedback is explicit, respectful, and bilingual").
 *
 * This component renders what it is given. `correct` comes from `submit_answer`, and
 * nothing in the client can produce it any other way.
 *
 * Non-colour meaning (`DQ-STATE-191`): the result is carried by its text heading and
 * by a glyph, as well as by the border colour. The glyph is hidden from assistive
 * technology because the heading already says it.
 *
 * Announcement and focus: the result and its explanation are announced once, in the
 * learner's language, and focus is moved to the result heading so that the continue
 * action is reached after them. No motion is involved.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, findNodeHandle, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { announce } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius, space } from '@/theme/tokens';

type AnswerResultProps = {
  correct: boolean;
  heading: string;
  explanation: string;
  /** The full localized announcement, e.g. "Correct. <explanation>". */
  announcement: string;
  /** Shown when the result came back from reconciliation (`DQ-STATE-073`). */
  note?: string;
  testID?: string;
};

export function AnswerResult({
  correct,
  heading,
  explanation,
  announcement,
  note,
  testID,
}: AnswerResultProps): ReactNode {
  const { colors } = useAppTheme();
  const headingRef = useRef<View | null>(null);

  useEffect(() => {
    announce(announcement);
    const node = headingRef.current === null ? null : findNodeHandle(headingRef.current);
    if (node !== null) AccessibilityInfo.setAccessibilityFocus(node);
  }, [announcement]);

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceRaised,
          borderColor: correct ? colors.feedbackSuccess : colors.feedbackError,
        },
      ]}
    >
      <View style={styles.headingRow}>
        <AppText
          variant="h2"
          tone={correct ? 'primary' : 'error'}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={styles.glyph}
        >
          {correct ? '✓' : '✗'}
        </AppText>
        <View ref={headingRef} accessible accessibilityRole="header" style={styles.heading}>
          <AppText variant="h2">{heading}</AppText>
        </View>
      </View>
      {note === undefined ? null : (
        <AppText variant="body" tone="secondary" style={styles.note}>
          {note}
        </AppText>
      )}
      <AppText variant="body" style={styles.explanation}>
        {explanation}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 2, borderRadius: radius.md, padding: space.lg, marginTop: space.lg },
  headingRow: { flexDirection: 'row', alignItems: 'flex-start' },
  glyph: { width: space.xxl },
  heading: { flex: 1 },
  note: { marginTop: space.sm },
  explanation: { marginTop: space.md },
});
