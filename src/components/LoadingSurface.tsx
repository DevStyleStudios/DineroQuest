/**
 * A neutral loading surface with no account-bound content.
 *
 * Authority: `DQ-STATE-002` (session validation loading, "Neutral validation
 * progress with no stale private content"); `DQ-STATE-003`; `09_DESIGN_SYSTEM.md`
 * section 3 (Loading: "never show a skeleton as empty content").
 *
 * Used by the protected route group while the session or the account-state gate is
 * still closed. It shows a text status rather than a skeleton, because a skeleton of
 * a protected surface would outline content the learner is not yet entitled to see.
 *
 * `DQ-STATE-185` requires no focus trap; there are no controls here.
 */

import type { ReactNode } from 'react';

import { Screen } from './Screen';
import { AppText } from './Text';
import { useCopy } from '@/i18n/LanguageProvider';

export function LoadingSurface(): ReactNode {
  const { t } = useCopy();
  const label = t('shared.a11y.loading');

  return (
    <Screen variant="static" accessibilityLabel={label}>
      <AppText variant="body" tone="secondary" accessibilityLabel={label} testID="loading-surface">
        {t('shared.loading')}
      </AppText>
    </Screen>
  );
}
