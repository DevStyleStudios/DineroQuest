/**
 * `DQ-SCR-002` — language selection.
 *
 * Authority: `DQ-FLOW-002`; `DQ-CAP-001`; `04_SCREEN_STATE_MATRIX.md`
 * `DQ-SCR-002`; `09_DESIGN_SYSTEM.md` section 4 (content scroll, action outside).
 *
 * The four acceptance criteria of `DQ-CAP-001` map to specific decisions here:
 *   1. routed to before any account or learning surface — enforced by `app/index`,
 *      not here;
 *   2. Spanish is the default selection on first launch — `FIRST_LAUNCH_DEFAULT_LANGUAGE`;
 *   3. selecting does not advance the flow — `ChoiceRow` only reports a selection,
 *      and a separate Continue action persists and navigates;
 *   4. the preference survives relaunch — it is persisted before navigating, and a
 *      failed write does not navigate.
 *
 * `DQ-FLOW-002` step 4 is why `selected` is local component state rather than the
 * provider's value: "Changing the selection before continuing updates the current
 * selection without saving an authoritative preference yet."
 *
 * PRESENTATION LANGUAGE. The screen renders in the currently active language and
 * switches live as the selection changes, so a learner choosing English sees the
 * Continue control in English before committing. That is `DQ-STATE-007` (language
 * refresh in progress) resolving immediately, and it is why `t` is not used for the
 * two option labels: `Español` and `English` are endonyms and appear in their own
 * language in both bundles.
 *
 * `DQ-STATE-072` (outcome unknown) is not reachable on this surface in Slice 01. The
 * only write is a device-local one, which either completes or throws — there is no
 * uncertain outcome to represent. The uncertain case belongs to the account-level
 * language save on `DQ-SCR-018`, which is outside the slice boundary.
 */

import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceRow } from '@/components/ChoiceRow';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLanguage } from '@/i18n/LanguageProvider';
import { resolveCopy } from '@/i18n/copy';
import { FIRST_LAUNCH_DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, type Language } from '@/lib/language';
import { space } from '@/theme/tokens';

export default function LanguageScreen(): ReactNode {
  const { stored, saveLanguage } = useLanguage();

  // The pending selection. Seeded from a saved preference when one exists (this
  // surface is also reachable from a re-entry) and otherwise from the first-launch
  // default, which `DQ-FLOW-002` step 2 fixes as Spanish.
  const [selected, setSelected] = useState<Language>(stored ?? FIRST_LAUNCH_DEFAULT_LANGUAGE);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // `DQ-STATE-006`: two taps in one frame both see `saving === false`; this ref is
  // checked synchronously, so only one save and one navigation can result.
  const inFlight = useRef(false);

  // Copy resolves in the PENDING selection so the learner reads the surface in the
  // language they are about to choose.
  const t = (key: Parameters<typeof resolveCopy>[1]): string => resolveCopy(selected, key);

  const onContinue = async (): Promise<void> => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setSaveFailed(false);

    const written = await saveLanguage(selected);
    setSaving(false);
    inFlight.current = false;

    if (!written) {
      // `DQ-FLOW-002` failure path "Persistence definitely failed: Keep the learner
      // on the language step and preserve the selected option for retry." The
      // selection is untouched and no navigation happens — presenting this as
      // success would be the `DQ-STATE-070` prohibition ("claiming effects the
      // system did not confirm").
      setSaveFailed(true);
      return;
    }

    // `DQ-FLOW-002` step 9: on first launch the learner continues to DQ-FLOW-003.
    router.replace('/onboarding');
  };

  return (
    <Screen
      variant="content"
      accessibilityLabel={t('scr002.title')}
      footer={
        <Button
          label={t('shared.continue')}
          loadingLabel={t('state.005.submitting')}
          loading={saving}
          onPress={() => void onContinue()}
          variant="primary"
          testID="language-continue"
        />
      }
    >
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.sm }}>
        {t('scr002.title')}
      </AppText>
      <AppText variant="body" tone="secondary" style={{ marginBottom: space.xl }}>
        {t('scr002.helper')}
      </AppText>

      {saveFailed ? (
        <StatusMessage
          message={t('state.094.genericError')}
          tone="error"
          testID="language-save-failed"
        />
      ) : null}

      {/* `accessibilityRole="radiogroup"` groups the options so a screen reader
          announces "1 of 2" rather than two unrelated controls. */}
      <View accessibilityRole="radiogroup" accessibilityLabel={t('a11y.languageControl')}>
        {SUPPORTED_LANGUAGES.map((language) => (
          <ChoiceRow
            key={language}
            role="radio"
            // Endonyms: each option names itself in its own language in both
            // bundles, so a learner who reads only one can still find it.
            label={resolveCopy(language, language === 'es' ? 'scr002.option.es' : 'scr002.option.en')}
            selected={selected === language}
            onPress={() => setSelected(language)}
            testID={`language-option-${language}`}
          />
        ))}
      </View>
    </Screen>
  );
}
