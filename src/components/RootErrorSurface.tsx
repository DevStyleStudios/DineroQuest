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
 *
 * Step 6: the interruption is announced (`DQ-STATE-186`), its title is a header, the
 * column is capped and centred like every other surface (`09` section 4), and it
 * scrolls, so at the largest text size the retry control is never pushed off screen
 * (`DQ-STATE-188`).
 */

import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from './Button';
import { AppText } from './Text';
import { resolveCopy } from '@/i18n/copy';
import { announce } from '@/lib/a11y';
import { FIRST_LAUNCH_DEFAULT_LANGUAGE, type Language } from '@/lib/language';
import { readStoredLanguage } from '@/lib/localStore';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, OUTER_GUTTER, space } from '@/theme/tokens';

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

  const title = resolveCopy(language, 'scr026.title');
  const message = resolveCopy(language, 'state.094.genericError');

  useEffect(() => {
    announce(`${title}. ${message}`);
  }, [title, message]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.surfaceCanvas }]}>
      <ScrollView contentContainerStyle={styles.scroll} alwaysBounceVertical={false}>
        <View style={styles.body} testID="root-error-surface">
          <AppText variant="h1" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
          <AppText variant="body" tone="secondary" style={styles.message}>
            {message}
          </AppText>
          <Button label={resolveCopy(language, 'shared.retry')} onPress={onRetry} variant="primary" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.xl },
  body: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: OUTER_GUTTER,
  },
  title: { marginBottom: space.md },
  message: { marginBottom: space.xl },
});
