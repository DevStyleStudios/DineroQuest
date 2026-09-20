/**
 * Resolves the active palette from the system appearance.
 *
 * `09_DESIGN_SYSTEM.md` section 5 requires dark-mode support on every active
 * surface, and `DQ-STATE-192` requires that no state distinction be lost in
 * dark. There is no in-product appearance toggle: `app.config.ts` sets
 * `userInterfaceStyle: 'automatic'`, so the system preference is the only input,
 * and no screen or state in `04_SCREEN_STATE_MATRIX.md` offers an override.
 */

import { useColorScheme } from 'react-native';

import { palettes, type ColorScheme, type Palette } from './tokens';

export function useAppTheme(): { scheme: ColorScheme; colors: Palette } {
  // `useColorScheme` returns null when the system preference is unavailable.
  // Light is the documented default appearance in `09` section 2.1, where the
  // light value is listed first for every token.
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: palettes[scheme] };
}
