/**
 * One lesson on the learning path.
 *
 * Authority: `DQ-SCR-009`; `DQ-CAP-015` criterion 3 ("Progress meaning is conveyed by
 * text as well as color or shape"); `DQ-FLOW-008` step 7; `09_DESIGN_SYSTEM.md`
 * section 3 (Cards: "All interactive cards have a single accessible action");
 * `DQ-STATE-027`, `140`, `142`, `185`, `187`, `191`.
 *
 * The status is always written out as text next to a glyph; colour only reinforces
 * it. The whole row is one control whose accessible name is the title followed by the
 * status, so a screen-reader user hears both in one stop. An unavailable lesson is
 * rendered but not actionable, and says why (`DQ-STATE-140` prohibits presenting it
 * as "merely locked without explanation").
 */

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, radius, space } from '@/theme/tokens';

export type PathRowStatus = 'completed' | 'recommended' | 'available' | 'unavailable';

const GLYPHS: Record<PathRowStatus, string> = {
  completed: '✓',
  recommended: '→',
  available: '○',
  unavailable: '—',
};

type PathLessonRowProps = {
  title: string;
  /** Localized status text. Always rendered. */
  statusLabel: string;
  status: PathRowStatus;
  /** Supporting line, e.g. the estimated duration. */
  detail?: string;
  openHint: string;
  onPress: () => void;
  testID?: string;
};

export function PathLessonRow({
  title,
  statusLabel,
  status,
  detail,
  openHint,
  onPress,
  testID,
}: PathLessonRowProps): ReactNode {
  const { colors } = useAppTheme();
  const actionable = status !== 'unavailable';
  const emphasised = status === 'recommended';

  return (
    <Pressable
      testID={testID}
      onPress={actionable ? onPress : undefined}
      disabled={!actionable}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${statusLabel}`}
      accessibilityHint={actionable ? openHint : undefined}
      accessibilityState={{ disabled: !actionable }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: emphasised ? colors.surfaceSubtle : colors.surfaceRaised,
          borderColor: pressed
            ? colors.focusRing
            : emphasised
              ? colors.actionPrimary
              : colors.borderDefault,
          borderWidth: emphasised ? 2 : 1,
        },
      ]}
    >
      <View style={styles.glyphColumn}>
        <AppText
          variant="h3"
          tone={status === 'unavailable' ? 'muted' : 'primary'}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          {GLYPHS[status]}
        </AppText>
      </View>
      <View style={styles.textColumn}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="label" tone={status === 'unavailable' ? 'muted' : 'secondary'} style={styles.status}>
          {statusLabel}
        </AppText>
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
  glyphColumn: { width: space.xxl },
  textColumn: { flex: 1 },
  status: { marginTop: space.xs },
  detail: { marginTop: space.xs },
});
