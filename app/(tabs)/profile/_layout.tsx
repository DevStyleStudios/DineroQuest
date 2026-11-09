/**
 * The Profile tab's stack (beta WP4; `DQ-DEC-023`/`024`): Profile (`DQ-SCR-017`), Edit
 * profile (`018`), Settings (`019`), and Privacy and terms (`020`).
 *
 * A stack inside the tab, so each account screen has a real back step to the one that
 * opened it (on-screen and the Android back control) instead of jumping to the first tab.
 * The protected `(tabs)` layout's guard already wraps this group, so no screen here can
 * render without a session (`06` section 6.2 rule 1); sign-out from Settings is handled
 * by that guard's redirect, which removes this whole stack.
 */
import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { useStackScreenOptions } from '@/hooks/useStackScreenOptions';

export default function ProfileStackLayout(): ReactNode {
  const screenOptions = useStackScreenOptions();
  return <Stack screenOptions={screenOptions} />;
}
