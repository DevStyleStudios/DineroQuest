/**
 * `DQ-SCR-001` — session resolution and startup.
 *
 * Authority: `DQ-FLOW-001`; `06_ARCHITECTURE.md` section 7.2 (startup sequence)
 * and section 6.2 rule 10; `DQ-STATE-001`, `002`, `020`, `021`, `090`, `094`,
 * `095`, `105`, `125`, `126`, `127`, `128`, `132`.
 *
 * `06` section 6.2 rule 10: "No business logic lives inside a redirect component.
 * A redirect reads resolved state and routes; it does not compute anything." Every
 * fact this file routes on is resolved elsewhere — the session by
 * `AuthSessionProvider`, the language by `LanguageProvider`, the onboarding marker
 * by `useOnboardingStatus`. This file is the ordering from section 7.2 and nothing
 * else.
 *
 * The order is the specification's, not an arbitrary one:
 *   1. Nothing is decided while any input is still resolving — `DQ-STATE-002`
 *      prohibits navigating into protected surfaces before identity is confirmed,
 *      and routing on a not-yet-read preference would send a returning learner
 *      back through language selection on every launch.
 *   2. Language, then onboarding (section 7.2 steps 4 and 5). Both precede account
 *      access so that account access itself is already localized.
 *   3. `unauthenticated` / `expired` / `corrupted` → account access (step 6).
 *   4. `authenticated` → the learning path, but ONLY once `accountStateReady` is
 *      true (step 7). This is the `DQ-STATE-128` guarantee: a protected surface is
 *      not entered while a previous account's state might still be in memory.
 *   5. `unavailable` is NOT a redirect. It is a rendered state with retry, because
 *      section 7.1 forbids treating "cannot validate" as "signed out".
 *
 * The neutral startup surface contains no account-bound content of any kind
 * (`DQ-STATE-001`).
 */

import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { LoadingStatus } from '@/components/LoadingStatus';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useCopy } from '@/i18n/LanguageProvider';
import { useLanguage } from '@/i18n/LanguageProvider';
import { useOnboardingStatus } from '@/hooks/useOnboardingStatus';

export default function SessionResolutionScreen(): ReactNode {
  const { t } = useCopy();
  const language = useLanguage();
  const onboarding = useOnboardingStatus();
  const session = useAuthSession();

  const stillResolving =
    language.status === 'reading' ||
    onboarding.status === 'reading' ||
    session.status.kind === 'resolving';

  if (stillResolving) return <NeutralStartup label={t('shared.a11y.loading')} title={t('scr001.title')} />;

  // Section 7.2 step 4.
  if (language.stored === null) return <Redirect href="/language" />;

  // Section 7.2 step 5.
  if (!onboarding.complete) return <Redirect href="/onboarding" />;

  // Section 7.2 step 6. The three session kinds route to the same place, but they
  // are different facts: `/(auth)/welcome` reads `session.status` to decide whether
  // to explain an expiry (`DQ-STATE-126`) or a discarded corrupt session
  // (`DQ-STATE-127`), rather than silently presenting a bare sign-in form.
  if (
    session.status.kind === 'unauthenticated' ||
    session.status.kind === 'expired' ||
    session.status.kind === 'corrupted'
  ) {
    return <Redirect href="/(auth)/welcome" />;
  }

  // Section 7.1: "cannot validate" is its own state, never "signed out".
  // `DQ-STATE-090` with retry (`DQ-STATE-095`); no protected surface is entered.
  if (session.status.kind === 'unavailable') {
    return (
      <Screen variant="static" accessibilityLabel={t('scr001.title')}>
        <AppText variant="h1" accessibilityRole="header">
          {t('scr001.title')}
        </AppText>
        <StatusMessage
          message={t('state.090.serverUnavailable')}
          tone="error"
          action={{ label: t('shared.retry'), onPress: session.resolveNow }}
          testID="session-unavailable"
        />
      </Screen>
    );
  }

  // Authenticated. Section 7.2 step 7: hold at the neutral surface until
  // account-bound state is known to belong to this account. `DQ-STATE-128`
  // prohibits rendering the prior account's data "even briefly", so this gate is
  // the difference between a correct implementation and a privacy defect.
  if (!session.accountStateReady) {
    return <NeutralStartup label={t('shared.a11y.loading')} title={t('scr001.title')} />;
  }

  return <Redirect href="/(tabs)/learn" />;
}

/**
 * `DQ-STATE-001` / `DQ-STATE-002`.
 *
 * Neutral product identity only. No progress, no display name, nothing account
 * bound — there is nothing here that could be account bound, which is the point.
 * `DQ-STATE-185` requires no focus trap: this is static text with no controls. The
 * loading line is announced once (`LoadingStatus`), and the title is a header so a
 * screen reader identifies the surface.
 */
function NeutralStartup({ label, title }: { label: string; title: string }): ReactNode {
  return (
    <Screen variant="static" accessibilityLabel={label}>
      <AppText variant="h1" accessibilityRole="header">
        {title}
      </AppText>
      <LoadingStatus message={label} accessibilityLabel={label} testID="startup-loading" />
    </Screen>
  );
}
