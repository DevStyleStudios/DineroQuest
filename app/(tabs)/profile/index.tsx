/**
 * `DQ-SCR-017` — Profile (beta, WP4; `DQ-DEC-022`/`023`/`024`).
 *
 * Authority: `03_USER_FLOWS.md` `DQ-FLOW-016`; `04` (`DQ-SCR-017`, ScrollView);
 * `10_DESIGN_HANDOFF.md` `DQ-SCR-017`; `BETA_WP4_CHECKPOINT.md` section L;
 * `BETA_XP_SPEC.md` section 2.
 *
 * Shows the display name, the server's XP total with the line that XP has no money value,
 * and the ways to Edit profile and Settings. The total is read on its own: if it is not
 * available, no figure is shown rather than 0 (`DQ-CAP-024` criterion 5). No streak
 * (deferred, `DQ-DEC-023`).
 *
 * WHY THE "NO MONEY VALUE" LINE IS HERE (`DQ-DEC-024`). `03` `DQ-FLOW-013` requires that
 * "XP must be identified as nonredeemable and must not imply financial value where
 * clarification is needed"; `05` `DQ-CAP-024` criterion 4 and `04` `DQ-STATE-162` require
 * it be presented as a nonredeemable progress signal. In a money-education app a bare
 * number beside the learner's name is where that clarification is needed, so the line
 * stays on Profile, and only here: Learn's compact total and the completion screen do not
 * repeat it.
 *
 * COPY: approved as working copy (`DQ-DEC-024`, `WORKING_COPY_KEYS`).
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { AppText } from '@/components/Text';
import { useXpTotal } from '@/features/account/useXpTotal';
import { useOwnProfile } from '@/features/auth/useOwnProfile';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { space } from '@/theme/tokens';

export default function ProfileScreen(): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const { data: profile } = useOwnProfile();

  const xpTotal = useXpTotal();

  return (
    <Screen variant="content" accessibilityLabel={t('profile.title')}>
      <View accessible accessibilityRole="header" style={{ marginTop: space.lg, marginBottom: space.sm }} testID="profile-title">
        <AppText variant="display">{profile?.displayName ?? t('profile.title')}</AppText>
      </View>

      {xpTotal !== null ? (
        <View
          accessible
          accessibilityLabel={`${fillCopy(t('profile.xpTotalA11y'), { xp: xpTotal })}. ${t('profile.xpNote')}`}
          style={{ marginBottom: space.lg }}
          testID="profile-xp"
        >
          <AppText variant="bodyStrong">{fillCopy(t('profile.xpTotal'), { xp: xpTotal })}</AppText>
          <AppText variant="body" style={{ color: colors.textSecondary }}>
            {t('profile.xpNote')}
          </AppText>
        </View>
      ) : null}

      <View style={{ gap: space.sm }}>
        <Button
          label={t('profile.edit')}
          variant="secondary"
          onPress={() => router.push('/(tabs)/profile/edit')}
          testID="profile-edit"
        />
        <Button
          label={t('profile.settings')}
          variant="secondary"
          onPress={() => router.push('/(tabs)/profile/settings')}
          testID="profile-settings"
        />
      </View>
    </Screen>
  );
}
