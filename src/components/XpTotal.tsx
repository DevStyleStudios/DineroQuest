/**
 * The compact XP total for the learning path's top bar (`DQ-CAP-024`, `DQ-DEC-024`).
 *
 * Authority: `04` section 7 ("XP total — embedded component of `DQ-SCR-009`, `DQ-SCR-014`,
 * and `DQ-SCR-017`"); `03` `DQ-FLOW-008` step 9 (no levels, hearts, streaks, badges,
 * rankings, or social progress, and XP is not among them); `09` section 5 Progress
 * ("never imply financial value"); `BETA_XP_SPEC.md` section 2.
 *
 * Deliberately plain: the figure and the unit in a quiet pill, with no coin, gem, or
 * currency-like glyph and no colour that reads as money, so the number cannot be taken for
 * a balance. It is not a control. Screen readers hear one phrase ("You have 20 XP"). The
 * longer "no money value" line is on Profile, where `03`'s "where clarification is needed"
 * is met once, instead of crowding the top bar.
 *
 * Only the server's confirmed total is shown; while it is not available nothing is shown
 * (criterion 5), never a 0 or a guess.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, radius, space } from '@/theme/tokens';

export function XpTotal({ xp, testID }: { xp: number; testID?: string }): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={fillCopy(t('profile.xpTotalA11y'), { xp })}
      style={styles.target}
      testID={testID}
    >
      <View style={[styles.pill, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderDivider }]}>
        <AppText variant="bodyStrong" accessibilityElementsHidden importantForAccessibility="no">
          {fillCopy(t('profile.xpTotal'), { xp })}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignItems: 'flex-start' },
  pill: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
