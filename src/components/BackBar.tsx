/**
 * The top bar of a screen pushed inside the Profile tab (beta WP4): a back control in the
 * leading slot, the shared `AppBar` geometry, and nothing else.
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { AppBar } from './AppBar';
import { IconButton } from './IconButton';
import { useCopy } from '@/i18n/LanguageProvider';

export function BackBar({ testID }: { testID: string }): ReactNode {
  const { t } = useCopy();
  return (
    <AppBar
      leading={
        <IconButton glyph="‹" icon="back" label={t('shared.a11y.back')} onPress={() => router.back()} testID={testID} />
      }
    />
  );
}
