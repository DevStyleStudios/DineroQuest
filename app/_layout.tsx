/**
 * Root layout: providers, the navigation tree, and the root error boundary.
 *
 * Authority: `06_ARCHITECTURE.md` section 4 (system structure), section 6.1
 * (route groups), section 10.3 rule 8 (root error boundary → `DQ-SCR-026`);
 * `DQ-DEC-006` (one Learn experience with the tab bar hidden).
 *
 * This file contains routing and layout only. `06` section 5 rule 1: "A route
 * file that contains a business rule is a defect." The provider nesting order is
 * the one structural decision here, and it is forced:
 *
 *   SafeAreaProvider   — insets are needed by every surface
 *     QueryClientProvider — the session provider clears this cache, so it must
 *                           exist before the session provider mounts
 *       LanguageProvider  — copy must resolve before any surface renders, and it
 *                           depends on nothing else
 *         AuthSessionProvider — clears the query cache and reads local storage
 *
 * `06` section 7.3 keys the cache by user identifier and clears it on sign-out;
 * `AuthSessionProvider` does the clearing, which is why it sits inside the
 * `QueryClientProvider` rather than beside it.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootErrorSurface } from '@/components/RootErrorSurface';
import { AuthSessionProvider } from '@/features/auth/AuthSessionProvider';
import { useStackScreenOptions } from '@/hooks/useStackScreenOptions';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { navigationTheme } from '@/theme/navigationTheme';
import { useAppTheme } from '@/theme/useAppTheme';

/**
 * Expo Router renders this for an uncaught render error in the tree.
 *
 * `06` section 10.3 rule 8 requires a root error boundary mapping to
 * `DQ-SCR-026`. It deliberately does not use `LanguageProvider`: the provider may
 * be the thing that failed, so the surface resolves copy from the stored
 * preference itself and falls back to the first-launch default.
 */
export function ErrorBoundary({ retry }: { error: Error; retry: () => Promise<void> }): ReactNode {
  return <RootErrorSurface onRetry={() => void retry()} />;
}

export default function RootLayout(): ReactNode {
  /**
   * One client for the life of the application. Created in state rather than at
   * module scope so that a Fast Refresh does not leave two clients alive, each
   * holding a different account's entries.
   *
   * Defaults, from `08_DATA_FRESHNESS_CONTRACT.md`: `profile` tolerates 5 minutes
   * of staleness (section 6). Retries are left at zero because
   * `06_ARCHITECTURE.md` section 10.3 rule 4 allows a retry control only for a
   * retryable operation with a known outcome, and an automatic retry inside the
   * cache layer would bypass that judgement.
   */
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 5 * 60 * 1000, retry: 0, refetchOnWindowFocus: false },
          mutations: { retry: 0 },
        },
      }),
  );

  // Step 6: the navigator's own background follows the tokens (`DQ-STATE-192`), and
  // screen transitions follow the reduced-motion preference (`DQ-STATE-190`).
  const { scheme, colors } = useAppTheme();
  const screenOptions = useStackScreenOptions();

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthSessionProvider>
            <ThemeProvider value={navigationTheme(scheme, colors)}>
              {/* `userInterfaceStyle` is 'automatic' in app.config.ts, so the bar
                  follows the system appearance (`DQ-STATE-192`). */}
              <StatusBar style="auto" />
              <Stack screenOptions={screenOptions}>
                <Stack.Screen name="index" />
                <Stack.Screen name="language" />
                <Stack.Screen name="onboarding" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                {/* Swipe-back would leave a lesson without `DQ-SCR-013`; the lesson
                    surfaces own their exit (`06` section 6.2 rules 8 and 9). */}
                <Stack.Screen name="lesson" options={{ gestureEnabled: false }} />
              </Stack>
            </ThemeProvider>
          </AuthSessionProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
