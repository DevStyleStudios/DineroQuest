/**
 * `DQ-SCR-017` — Profile (beta, WP4; `DQ-DEC-022`/`023`).
 *
 * Authority: `03_USER_FLOWS.md` `DQ-FLOW-016`; `04` (`DQ-SCR-017`, ScrollView);
 * `10_DESIGN_HANDOFF.md` `DQ-SCR-017`; `BETA_WP4_CHECKPOINT.md` section L;
 * `BETA_XP_SPEC.md` section 2.
 *
 * Shows the display name, the server's XP total with the line that XP has no money value
 * (`DQ-CAP-024` criterion 4), and the way to Settings. The total is read on its own: if it
 * is not available, no figure is shown rather than 0 (criterion 5). No streak (deferred,
 * `DQ-DEC-023`). Editing the name (`DQ-SCR-018`) comes in a later WP4 pass.
 *
 * COPY: every string here is working copy pending the owner (`PENDING_COPY_KEYS`).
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

      <Button
        label={t('profile.settings')}
        variant="secondary"
        onPress={() => router.push('/(tabs)/settings')}
        testID="profile-settings"
      />
    </Screen>
  );
}
