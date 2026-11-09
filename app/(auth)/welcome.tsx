/**
 * `DQ-SCR-004` — account access entry.
 *
 * Authority: `DQ-FLOW-001`, `DQ-FLOW-004`, `DQ-FLOW-005`; `DQ-CAP-004`, `005`, `010`;
 * `DQ-STATE-020`, `105`, `125`, `126`, `127`, `132`.
 *
 * This surface is where the three different reasons for being unauthenticated are
 * told apart. `app/index` routes `unauthenticated`, `expired` and `corrupted` all to
 * here, and this screen explains which one happened:
 *
 *   `unauthenticated` / `DQ-STATE-125` — nothing to explain; a first visit or a
 *       deliberate departure. No message.
 *   `expired` / `DQ-STATE-126` — the session ended. Saying so is the difference
 *       between a product that looks broken and one that is honest.
 *   `corrupted` / `DQ-STATE-127` — the stored session was unusable and has been
 *       discarded. The message states that the account and progress are untouched,
 *       because the obvious fear here is that data was lost.
 *
 * `DQ-STATE-020` prohibits displaying any account-bound progress or profile
 * information. Nothing on this surface is account bound, and by the time it renders
 * the provider has already cleared the query cache for a `none` session.
 *
 * `DQ-STATE-105` (offline unauthenticated) prohibits "presenting sign-in or lesson
 * start as available" while offline. Both actions are therefore disabled with a
 * legible reason rather than left to fail on the next surface.
 *
 * DELIBERATELY ABSENT: no password-recovery entry point. `DQ-SCR-007` and the
 * Copy Deck's `DQ-SCR-006.forgot` exist, but the Slice 01 handoff section 3 excludes
 * password recovery, and `06` section 6.1 lists no route for it in this slice. An
 * inert link to an unbuilt surface would be worse than its absence.
 */

import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useConnectivity } from '@/hooks/useConnectivity';
import { useCopy } from '@/i18n/LanguageProvider';
import { space } from '@/theme/tokens';

export default function WelcomeScreen(): ReactNode {
  const { t } = useCopy();
  const { status, clearedPreviousAccount } = useAuthSession();
  const { isOffline } = useConnectivity();

  const sessionNotice =
    status.kind === 'expired'
      ? t('state.126.sessionExpired')
      : status.kind === 'corrupted'
        ? t('state.127.sessionCorrupted')
        : null;

  return (
    <Screen
      variant="content"
      accessibilityLabel={t('scr004.title')}
      footer={
        <View>
          {isOffline ? (
            <>
              <Button
                label={t('scr004.register')}
                onPress={() => {}}
                variant="primary"
                disabled
                disabledReason={t('state.105.offlineUnauthenticated')}
                testID="welcome-register"
              />
              <View style={{ height: space.sm }} />
              <Button
                label={t('scr004.signin')}
                onPress={() => {}}
                variant="secondary"
                disabled
                disabledReason={t('state.105.offlineUnauthenticated')}
                testID="welcome-signin"
              />
            </>
          ) : (
            <>
              <Button
                label={t('scr004.register')}
                onPress={() => router.push('/(auth)/register')}
                variant="primary"
                testID="welcome-register"
              />
              <View style={{ height: space.sm }} />
              <Button
                label={t('scr004.signin')}
                onPress={() => router.push('/(auth)/sign-in')}
                variant="secondary"
                testID="welcome-signin"
              />
            </>
          )}
        </View>
      }
    >
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('scr004.title')}
      </AppText>

      {sessionNotice === null ? null : (
        <StatusMessage
          message={sessionNotice}
          tone={status.kind === 'expired' ? 'info' : 'error'}
          testID="welcome-session-notice"
        />
      )}

      {/* `DQ-STATE-132`. An account transition is a material change, so it is
          stated rather than performed silently. The provider has already done the
          clearing by the time this renders. */}
      {clearedPreviousAccount ? (
        <StatusMessage
          message={t('state.132.privateStateCleared')}
          tone="info"
          testID="welcome-cleared-notice"
        />
      ) : null}

      {isOffline ? (
        <StatusMessage
          message={t('state.105.offlineUnauthenticated')}
          tone="offline"
          testID="welcome-offline"
        />
      ) : null}

      <AppText variant="body" tone="secondary">
        {t('scr003.boundary')}
      </AppText>
    </Screen>
  );
}
