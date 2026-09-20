/**
 * The protected landing surface.
 *
 * ============================================================================
 * STEP 3 PLACEHOLDER — NOT `DQ-SCR-009`.
 *
 * The learning path (`DQ-SCR-009`, `DQ-CAP-012`–`DQ-CAP-015`) is built in Step 5 of
 * the required implementation sequence in the vertical-slice handoff. Step 3 is
 * authorized for language, onboarding, registration, sign-in/session resolution, and
 * privacy-safe protected-route clearing — and that last item needs a protected route
 * to be protected, and registration and sign-in need somewhere to arrive.
 *
 * So this file exists to make the guard in `(tabs)/_layout.tsx` real and testable,
 * and it is deliberately the smallest thing that can be: it reads the learner's own
 * profile and shows their display name. That is not decoration. It is the only
 * account-bound value rendered anywhere in Step 3, which makes it the thing that
 * would visibly break if `DQ-STATE-128` (wrong-account protection) were violated —
 * the previous account's name would appear here. A placeholder with no account data
 * would prove nothing about the privacy guarantee this step is responsible for.
 *
 * It renders NO unit, lesson, progress, or attempt data, offers no lesson entry
 * point, and does not use the `DQ-SCR-009` copy keys. Replace it wholesale in Step 5;
 * do not grow it. The two `dev.pathPlaceholder.*` strings in the Copy Deck are marked
 * development-only and are to be removed, not translated, at that point.
 * ============================================================================
 *
 * Authority for what it does do: `08_DATA_FRESHNESS_CONTRACT.md` section 4
 * (`['profile', userId]` — the account-scoped key that makes a previous account's
 * entry unreachable rather than merely cleared); `06_ARCHITECTURE.md` section 4
 * rule 2 (a hook owns the cache key, not a screen).
 */

import type { ReactNode } from 'react';

import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useCopy } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useOwnProfile } from '@/features/auth/useOwnProfile';
import { space } from '@/theme/tokens';

export default function LearnPlaceholderScreen(): ReactNode {
  const { t } = useCopy();
  const profile = useOwnProfile();

  return (
    <Screen variant="content" accessibilityLabel={t('dev.pathPlaceholder.title')}>
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('dev.pathPlaceholder.title')}
      </AppText>

      {profile.error !== null ? (
        <StatusMessage
          message={t(copyKeyForErrorCode(profile.error.code))}
          tone={statusToneForErrorCode(profile.error.code)}
          testID="learn-profile-error"
        />
      ) : null}

      {profile.data === null ? (
        <AppText variant="body" tone="secondary">
          {t('shared.loading')}
        </AppText>
      ) : (
        // The learner's own display name. Never translated (`06` section 11 rule 6:
        // learner-entered text is never translated).
        <AppText variant="body" testID="learn-display-name">
          {profile.data.displayName}
        </AppText>
      )}

      <AppText variant="body" tone="secondary" style={{ marginTop: space.lg }}>
        {t('dev.pathPlaceholder.body')}
      </AppText>
    </Screen>
  );
}
