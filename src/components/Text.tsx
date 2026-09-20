/**
 * Typographic text.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 2.2; `DQ-STATE-187`, `DQ-STATE-188`,
 * `DQ-STATE-189`.
 *
 * Font scaling is deliberately left at the platform default (enabled). Section 2.2
 * forbids globally disabling font scaling and forbids reducing type below the base
 * token at large scales, so this component never passes `allowFontScaling={false}`
 * and never passes `numberOfLines`: essential text must wrap, not truncate.
 *
 * `role` selects a token from the `type` scale. There is no free-form size prop,
 * because section 7 forbids shipping a one-off treatment as a new rule.
 */

import type { ReactNode } from 'react';
import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';
import { typeScale, type Palette } from '@/theme/tokens';

/**
 * The token role. Named `variant` as a PROP rather than `role`, because
 * React Native's own `TextProps` already declares an ARIA `role`; intersecting the
 * two names collapses both to `never`.
 */
type TypeRole = keyof typeof typeScale;
type Tone = 'primary' | 'secondary' | 'muted' | 'error' | 'onAction';

const TONE_TO_COLOR: Record<Tone, keyof Palette | 'onAction'> = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  muted: 'textMuted',
  error: 'feedbackError',
  onAction: 'onAction',
};

export type AppTextProps = RNTextProps & {
  children: ReactNode;
  variant?: TypeRole;
  tone?: Tone;
};

export function AppText({
  children,
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: AppTextProps): ReactNode {
  const { colors, scheme } = useAppTheme();
  const token = typeScale[variant];

  const colorKey = TONE_TO_COLOR[tone];
  // Text sitting on `actionPrimary` needs a fixed high-contrast value rather than
  // a palette role, because `09` section 2.1 defines no on-action text token. In
  // light appearance the action is a dark emerald and in dark appearance it is a
  // light mint, so the readable choice inverts with the scheme.
  const color =
    colorKey === 'onAction'
      ? scheme === 'dark'
        ? colors.surfaceCanvas
        : colors.surfaceRaised
      : colors[colorKey];

  return (
    <RNText
      style={[
        styles.base,
        {
          fontSize: token.fontSize,
          lineHeight: token.lineHeight,
          fontWeight: token.fontWeight,
          color,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  // System fonts are required for the MVP (`09` section 2.2), so no family is set.
  base: {},
});
