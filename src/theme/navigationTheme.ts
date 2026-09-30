/**
 * The navigation container's theme, built from the design tokens.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 2.1 and section 7 (no one-off colours);
 * `DQ-STATE-192` (dark mode on every active surface).
 *
 * Every screen paints its own canvas, but the navigator draws the background behind
 * a screen during a transition and before a screen's first frame. Left at the
 * library's defaults that background is a light grey even in dark appearance, which
 * shows as a flash between two dark screens. Mapping the navigator's colour roles to
 * the same tokens removes it. No colour here is new: each role takes an existing token.
 */

import { DarkTheme, DefaultTheme } from 'expo-router';

import type { ColorScheme, Palette } from './tokens';

export type NavigationTheme = typeof DefaultTheme;

export function navigationTheme(scheme: ColorScheme, colors: Palette): NavigationTheme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: scheme === 'dark',
    colors: {
      ...base.colors,
      primary: colors.actionPrimary,
      background: colors.surfaceCanvas,
      card: colors.surfaceCanvas,
      text: colors.textPrimary,
      border: colors.borderDefault,
      notification: colors.feedbackError,
    },
  };
}
