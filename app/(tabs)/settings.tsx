/**
 * `DQ-SCR-019` Settings and `DQ-SCR-022` Sign-out (beta, WP4; `DQ-DEC-022`/`023`).
 *
 * Authority: `03_USER_FLOWS.md` `DQ-FLOW-007` (sign-out) and `DQ-FLOW-016` (language);
 * `04` (`DQ-SCR-019` ScrollView; `DQ-SCR-022` no scroll owner); `06` section 6.2 rule 4
 * ("Sign-out resets the navigation tree to the unauthenticated root") and section 7.2
 * (sign-out clears the query cache and account-bound storage);
 * `BETA_WP4_CHECKPOINT.md` section L.
 *
 * SIGN-OUT. No confirmation (`DQ-FLOW-007`). `AuthSessionProvider.signOut` clears the
 * query cache and account-bound storage and ends the session; local sign-out completes
 * even when the network is unavailable. The protected layout then redirects to the
 * welcome screen before any protected surface can render, which is the navigation reset.
 *
 * LANGUAGE. Saved to the profile first (the authoritative preference), then applied
 * locally. If the save fails, nothing changes and the learner is told.
 *
 * Privacy, terms, and support rows, Edit profile, and Delete account join in later WP4/WP7
 * passes. COPY: working copy pending the owner (`PENDING_COPY_KEYS`).
 */
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLanguagePreference } from '@/features/account/useLanguagePreference';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useCopy } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode } from '@/i18n/errorCopy';
import type { Language } from '@/lib/language';
import { useAppTheme } from '@/theme/useAppTheme';
import { space } from '@/theme/tokens';

const LANGUAGES: readonly Language[] = ['es', 'en'];

export default function SettingsScreen(): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const { signOut } = useAuthSession();
  const { active, saving: savingLanguage, error: languageError, choose: chooseLanguage } = useLanguagePreference();
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut(): Promise<void> {
    if (signingOut) return;
    setSigningOut(true);
    await signOut();
    // The protected layout redirects once the session is gone; nothing to do here.
  }

  return (
    <Screen variant="content" accessibilityLabel={t('settings.title')}>
      <View accessible accessibilityRole="header" style={{ marginTop: space.lg, marginBottom: space.lg }} testID="settings-title">
        <AppText variant="display">{t('settings.title')}</AppText>
      </View>

      <View accessible accessibilityRole="header" style={{ marginBottom: space.sm }}>
        <AppText variant="bodyStrong">{t('settings.language')}</AppText>
      </View>
      <View style={{ gap: space.sm, marginBottom: space.md }}>
        {LANGUAGES.map((language) => (
          <Button
            key={language}
            label={t(language === 'es' ? 'scr002.option.es' : 'scr002.option.en')}
            variant={language === active ? 'primary' : 'secondary'}
            loading={savingLanguage === language}
            onPress={() => void chooseLanguage(language)}
            testID={`settings-language-${language}`}
          />
        ))}
      </View>
      {languageError !== null ? (
        <StatusMessage message={t(copyKeyForErrorCode(languageError))} tone="error" testID="settings-language-error" />
      ) : null}

      {/* The account action, set apart from the preferences (`10` DQ-SCR-019). */}
      <View style={{ marginTop: space.xl, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: colors.borderDivider }}>
        <Button
          label={t('settings.signOut')}
          variant="secondary"
          loading={signingOut}
          loadingLabel={t('settings.signingOut')}
          onPress={() => void onSignOut()}
          testID="settings-sign-out"
        />
      </View>
    </Screen>
  );
}
