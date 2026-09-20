/**
 * Screen scaffolding: safe areas, gutters, scroll ownership, keyboard handling.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 4; `04_SCREEN_STATE_MATRIX.md`
 * section 8.2 (scroll ownership per screen); `DQ-STATE-060`, `DQ-STATE-187`–`189`,
 * `DQ-STATE-193`.
 *
 * Section 4 rules implemented here:
 *  - "Every full-screen route explicitly owns its safe area."
 *  - "Fixed CTAs use bottom padding max(bottom inset, 16) and never sit beneath
 *    the home indicator, gesture bar, keyboard, or tab bar."
 *  - "Each screen has one primary vertical scroll owner. Do not nest vertical
 *    scrolling."
 *  - "On narrow screens retain 16pt outer gutters; on wide phones cap readable
 *    content at 640pt and center it."
 *
 * `variant` selects the scroll ownership `04` section 8.2 assigns to the screen:
 * `content` for onboarding and language (content scroll, action fixed outside),
 * `form` for the auth screens (keyboard-aware scroll), `static` for the
 * non-interactive resolution surface, which section 8.2 gives no scroll owner.
 *
 * No component here sets a fixed height, and none passes `numberOfLines`, so at a
 * large system font scale content grows and the screen scrolls instead of
 * clipping (`DQ-STATE-187`, `DQ-STATE-188`).
 */

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, OUTER_GUTTER, space } from '@/theme/tokens';

type ScreenProps = {
  children: ReactNode;
  /** Rendered outside the scroll region, pinned above the bottom inset. */
  footer?: ReactNode;
  variant?: 'content' | 'form' | 'static';
  /** Announced region label for the surface as a whole. */
  accessibilityLabel?: string;
};

export function Screen({
  children,
  footer,
  variant = 'content',
  accessibilityLabel,
}: ScreenProps): ReactNode {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  // `09` section 4: max(bottom inset, 16).
  const bottomPadding = Math.max(insets.bottom, space.lg);

  const body = (
    <View style={styles.centeringRow}>
      <View style={styles.contentColumn}>{children}</View>
    </View>
  );

  return (
    <View
      style={[styles.root, { backgroundColor: colors.surfaceCanvas, paddingTop: insets.top }]}
      accessibilityLabel={accessibilityLabel}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        // On iOS the keyboard overlays; on Android the window resizes, so
        // 'height' double-counts. `09` section 4 requires the focused field, its
        // error, and the primary action to stay in view (`DQ-STATE-060`).
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {variant === 'static' ? (
          <View style={[styles.flex, styles.staticBody]}>{body}</View>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            // Lets a learner dismiss the keyboard to reach content behind it
            // without losing the field contents.
            keyboardDismissMode={variant === 'form' ? 'on-drag' : 'none'}
            alwaysBounceVertical={false}
          >
            {body}
          </ScrollView>
        )}

        {footer === undefined ? null : (
          <View
            style={[
              styles.footer,
              {
                paddingBottom: bottomPadding,
                backgroundColor: colors.surfaceCanvas,
                borderTopColor: colors.borderDefault,
              },
            ]}
          >
            <View style={styles.centeringRow}>
              <View style={styles.contentColumn}>{footer}</View>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  staticBody: { justifyContent: 'center' },
  scrollContent: { flexGrow: 1, paddingVertical: space.xl },
  centeringRow: { flexDirection: 'row', justifyContent: 'center' },
  contentColumn: {
    flex: 1,
    maxWidth: MAX_CONTENT_WIDTH,
    paddingHorizontal: OUTER_GUTTER,
  },
  footer: {
    paddingTop: space.lg,
    paddingHorizontal: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
