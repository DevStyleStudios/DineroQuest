/**
 * `DQ-SCR-026` — the root error surface.
 *
 * Authority: `06_ARCHITECTURE.md` section 10.3 rule 8; `DQ-SCR-026` in
 * `04_SCREEN_STATE_MATRIX.md`; Copy Deck `DQ-SCR-026.title`.
 *
 * WHY THIS DOES NOT USE `LanguageProvider`. This surface renders when something
 * in the tree threw, and the provider is part of that tree — it may be the thing
 * that failed, or it may never have mounted. So copy is resolved directly from the
 * stored preference, read here, falling back to the first-launch default until the
 * read returns. That is the one place in the product where copy is resolved outside
 * the provider, and it is deliberate: `06` section 10.3 rule 1 still holds, and the
 * learner still gets a localized message rather than a raw error.
 *
 * `06` section 10.3 rule 1 also forbids showing the error itself. The `Error` is
 * not rendered, not logged here, and not passed in.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from './Button';
import { AppText } from './Text';
import { resolveCopy } from '@/i18n/copy';
import { FIRST_LAUNCH_DEFAULT_LANGUAGE, type Language } from '@/lib/language';
import { readStoredLanguage } from '@/lib/localStore';
import { useAppTheme } from '@/theme/useAppTheme';
import { OUTER_GUTTER, space } from '@/theme/tokens';

export function RootErrorSurface({ onRetry }: { onRetry: () => void }): ReactNode {
  const { colors } = useAppTheme();
  const [language, setLanguage] = useState<Language>(FIRST_LAUNCH_DEFAULT_LANGUAGE);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const stored = await readStoredLanguage();
      if (!cancelled && stored !== null) setLanguage(stored);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.surfaceCanvas }]}>
      <View style={styles.body}>
        <AppText variant="h1" style={styles.title}>
          {resolveCopy(language, 'scr026.title')}
        </AppText>
        <AppText variant="body" tone="secondary" style={styles.message}>
          {resolveCopy(language, 'state.094.genericError')}
        </AppText>
        <Button
          label={resolveCopy(language, 'shared.retry')}
          onPress={onRetry}
          variant="primary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: OUTER_GUTTER },
  title: { marginBottom: space.md },
  message: { marginBottom: space.xl },
});
