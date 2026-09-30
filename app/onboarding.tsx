/**
 * `DQ-SCR-003` — product onboarding.
 *
 * Authority: `DQ-FLOW-003`; `DQ-CAP-001`, `002`, `003`, `010`, `033`, `038`;
 * `DQ-STATE-022`, `143`, `185`–`193`.
 *
 * `DQ-FLOW-003` step 2 fixes what onboarding must say, and each line below is one
 * of those four points:
 *   - teaches practical U.S. financial concepts        → `scr003.title`, `scr003.body`
 *   - educational information, not individualized advice → `scr003.boundary`
 *   - supports Spanish and English                     → `scr003.bilingual`
 *   - does not require bank-account access             → `scr003.privacy`
 *
 * `scr003.boundary` is the `DQ-STATE-143` obligation (qualified financial
 * explanation), whose prohibition is "Stating a single outcome as universal, or
 * giving individualized financial, tax, legal, or credit advice". It is not
 * decoration and must not be trimmed for layout.
 *
 * DELIBERATELY ABSENT. Step 8 of the flow: "No excessive tutorial, gamification
 * explanation, social setup, financial-data request, or institutional onboarding is
 * introduced." There is one informational screen, not a carousel. `DQ-STATE-168`
 * (time-zone confirmation) is NOT implemented: `DQ-CAP-045` is deferred and its
 * prohibition is "collecting a time zone when no retained rule requires it".
 * `DQ-STATE-144`/`145` (external policy resources) are not implemented here either
 * — policy links are required at the point of consent, which is `DQ-SCR-005`, and
 * `DQ-FLOW-003` recovery rules state that a required policy acceptance "must not be
 * inferred from onboarding completion".
 *
 * `DQ-FLOW-003` allows returning to language selection before completion, so a Back
 * control to `DQ-SCR-002` is offered.
 */

import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { AppText } from '@/components/Text';
import { useCopy } from '@/i18n/LanguageProvider';
import { useOnboardingStatus } from '@/hooks/useOnboardingStatus';
import { space } from '@/theme/tokens';

export default function OnboardingScreen(): ReactNode {
  const { t } = useCopy();
  const { markComplete } = useOnboardingStatus();
  // `DQ-STATE-005`/`006`: one continuation per intent. The ref holds against two
  // taps in the same frame; the state shows the pending write on the control.
  const inFlight = useRef(false);
  const [continuing, setContinuing] = useState(false);

  const onContinue = async (): Promise<void> => {
    if (inFlight.current) return;
    inFlight.current = true;
    setContinuing(true);
    // `DQ-FLOW-003` failure path "Onboarding-completion persistence failed: Allow
    // the learner to continue to account access, but retry persistence". The marker
    // carries nothing protected and no consent, so a failed write must not block
    // the learner — it only risks showing this screen again. See
    // `useOnboardingStatus` for why that trade is the right way round.
    await markComplete();
    router.replace('/(auth)/welcome');
  };

  return (
    <Screen
      variant="content"
      accessibilityLabel={t('scr003.title')}
      footer={
        <View>
          <Button
            label={t('shared.continue')}
            loadingLabel={t('state.005.submitting')}
            loading={continuing}
            onPress={() => void onContinue()}
            variant="primary"
            testID="onboarding-continue"
          />
          <View style={{ height: space.sm }} />
          <Button
            label={t('shared.back')}
            onPress={() => router.replace('/language')}
            variant="tertiary"
            accessibilityHint={t('a11y.languageControl')}
            testID="onboarding-back"
          />
        </View>
      }
    >
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('scr003.title')}
      </AppText>

      <AppText variant="body" tone="secondary" style={{ marginBottom: space.lg }}>
        {t('scr003.body')}
      </AppText>

      {/* DQ-STATE-143. The educational boundary. */}
      <AppText variant="bodyStrong" style={{ marginBottom: space.lg }}>
        {t('scr003.boundary')}
      </AppText>

      <AppText variant="body" tone="secondary" style={{ marginBottom: space.lg }}>
        {t('scr003.bilingual')}
      </AppText>

      {/* DQ-CAP-033. The privacy posture, stated before any account exists. */}
      <AppText variant="body" tone="secondary">
        {t('scr003.privacy')}
      </AppText>
    </Screen>
  );
}
