/**
 * The protected route group.
 *
 * Authority: `06_ARCHITECTURE.md` section 6.1 ("Protected tabs — Authenticated
 * only"), section 6.2 rules 1 and 10, section 7.2 step 7; `DQ-DEC-006` ("Navigation
 * is one Learn experience with the tab bar hidden"); `DQ-CAP-032`; `DQ-STATE-128`.
 *
 * THIS FILE IS THE PRIVACY-SAFE PROTECTED-ROUTE CLEARING GUARANTEE. Two rules meet
 * here, and both are satisfied by returning a redirect or a neutral surface INSTEAD
 * of the navigator, never by rendering the navigator and correcting afterwards:
 *
 *   Section 6.2 rule 1: "An unauthenticated learner cannot reach a protected route
 *   by deep link, back navigation, or state restoration. The redirect happens before
 *   the protected surface mounts, not after."
 *
 *   Section 7.2 step 7 and `DQ-STATE-128`: a previous account's state is cleared
 *   "before any protected surface mounts", and the prior account's data must not
 *   render "even briefly".
 *
 * The decision itself is in `resolveProtectedAccess`, because section 6.2 rule 10
 * requires a redirect to route rather than compute, and because the `DQ-STATE-128`
 * gate is worth testing exhaustively. See `tests/unit/route-guards.test.ts`.
 *
 * Because this layout wraps the whole group, the guard covers deep links, the Android
 * hardware back control, and state restoration without any per-screen code.
 *
 * WHY A `Tabs` NAVIGATOR WITH NO VISIBLE BAR. `06` section 5 names this group
 * `(tabs)` and section 6.1 gives the MVP two tabs, Learn and Profile. `DQ-DEC-006`
 * narrows Slice 01 to one Learn experience with the bar hidden and excludes any
 * profile surface. `09_DESIGN_SYSTEM.md` section 3 forbids a deferred feature
 * appearing as an empty tab, so the bar is hidden rather than rendered with one item,
 * and no `profile.tsx` exists.
 */

import { Redirect, Tabs } from 'expo-router';
import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { LoadingSurface } from '@/components/LoadingSurface';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { resolveProtectedAccess } from '@/features/auth/routeGuards';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';

/**
 * BETA (`DQ-DEC-022`/`023`, WP4): the bar is now shown with the two tabs `06` section 6.1
 * specifies, Learn and Profile. Profile is a stack (`profile/_layout.tsx`) holding Edit
 * profile, Settings, and Privacy and terms, so this layout's guard covers them too. Lessons
 * are outside the group, so no tab bar appears inside a lesson. Tab labels are approved working copy (`DQ-DEC-024`).
 */
export default function ProtectedLayout(): ReactNode {
  const { status, accountStateReady } = useAuthSession();

  switch (resolveProtectedAccess(status, accountStateReady)) {
    case 'hold':
      return <LoadingSurface />;
    case 'toResolution':
      return <Redirect href="/" />;
    case 'toAccountAccess':
      return <Redirect href="/(auth)/welcome" />;
    case 'render':
      return <ProtectedTabs />;
  }
}

/** The label's size before the learner's text scaling. */
const TAB_LABEL_SIZE = 12;

/**
 * The bar's height for the current text size (`DQ-AI-027`). The navigator's default height
 * is fixed, so at the largest text sizes the scaled label ran into the Android gesture bar
 * (emulator matrix, `dark-largest-es`). Padding + icon + one scaled label line + the bottom
 * inset; never shorter than the default.
 */
export function tabBarHeight(fontScale: number, bottomInset: number): number {
  const label = Math.ceil(TAB_LABEL_SIZE * Math.max(1, fontScale) * 1.3);
  return Math.max(49, 6 + 24 + 2 + label + 6) + bottomInset;
}

function ProtectedTabs(): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.actionPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surfaceRaised,
          borderTopColor: colors.borderDivider,
          height: tabBarHeight(fontScale, insets.bottom),
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabelStyle: { fontSize: TAB_LABEL_SIZE, fontWeight: '700' },
        tabBarAllowFontScaling: true,
      }}
    >
      <Tabs.Screen
        name="learn"
        options={{
          title: t('tabs.learn'),
          tabBarButtonTestID: 'tab-learn',
          tabBarIcon: ({ color }) => <Icon name="learn" size={24} color={asString(color, colors.textSecondary)} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarButtonTestID: 'tab-profile',
          tabBarIcon: ({ color }) => <Icon name="profile" size={24} color={asString(color, colors.textSecondary)} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}

/** The navigator passes the tint it was given (a hex token here); keep the fallback typed. */
function asString(color: unknown, fallback: string): string {
  return typeof color === 'string' ? color : fallback;
}
