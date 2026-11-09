/**
 * A control shown as a single glyph, labelled for assistive technology.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Buttons: "Minimum effective target:
 * 48×48 pt") and section 5 ("Every icon control has a localized label");
 * `DQ-STATE-185`; `DQ-DEC-012` (the lesson's exit becomes a ✕ at the top left, gap
 * P-05 in `DUOLINGO_PARITY_GAP_ANALYSIS.md`).
 *
 * The glyph is hidden from the accessibility tree; the control is announced by its
 * `label`, which must be a Copy Deck string in the learner's language. The target is
 * a 48×48 floor that grows with the system text size rather than clipping the glyph.
 */

import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, radius } from '@/theme/tokens';

type IconButtonProps = {
  glyph: string;
  /** A vector icon drawn instead of the glyph (Polish Pass 01); still hidden from assistive technology. */
  icon?: IconName;
  label: string;
  onPress: () => void;
  accessibilityHint?: string;
  testID?: string;
};

export function IconButton({ glyph, icon, label, onPress, accessibilityHint, testID }: IconButtonProps): ReactNode {
  const { colors } = useAppTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
      ]}
    >
      {icon !== undefined ? (
        <Icon name={icon} size={24} color={colors.textSecondary} strokeWidth={3} />
      ) : (
        <AppText variant="h3" tone="secondary" accessibilityElementsHidden importantForAccessibility="no">
          {glyph}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
