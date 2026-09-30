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
 * `content` for onboarding, language, and the lesson surfaces (content scroll,
 * action fixed outside), `form` for the auth screens (keyboard-aware scroll),
 * `static` for the non-interactive resolution surface, which section 8.2 gives no
 * scroll owner, and `list` for the learning path, where "a single virtualized list
 * owns vertical scrolling" — the child list is the scroll owner and this component
 * adds none, so scrolling is never nested.
 *
 * `header` is rendered above the scroll region and does not scroll: `09` section 3
 * requires the lesson UI's progress context to stay fixed.
 *
 * No component here sets a fixed height, and none passes `numberOfLines`, so at a
 * large system font scale content grows and the screen scrolls instead of
 * clipping (`DQ-STATE-187`, `DQ-STATE-188`).
 *
 * LARGEST TEXT (Step 6). Fixed chrome grows with the text too, and at the largest
 * accessibility sizes it could leave the scroll region between it too little room —
 * or none, with the keyboard open. When the header and footer together would take
 * more than half the available height, they are placed inside the scroll content
 * (header first, footer last) so nothing is squeezed out of view. See
 * `screenChrome.ts`; at ordinary sizes the fixed layout above is unchanged.
 */

import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { chromePlacement } from './screenChrome';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, OUTER_GUTTER, space } from '@/theme/tokens';

type ScreenProps = {
  children: ReactNode;
  /** Rendered outside the scroll region, pinned above the bottom inset. */
  footer?: ReactNode;
  /** Rendered outside the scroll region, pinned below the top inset. */
  header?: ReactNode;
  variant?: 'content' | 'form' | 'static' | 'list';
  /** Announced region label for the surface as a whole. */
  accessibilityLabel?: string;
};

/** Vertical padding the fixed header adds around its content (`styles.header`). */
const HEADER_PADDING = space.md * 2 + 1;

function heightOf(event: LayoutChangeEvent): number {
  return event.nativeEvent.layout.height;
}

export function Screen({
  children,
  footer,
  header,
  variant = 'content',
  accessibilityLabel,
}: ScreenProps): ReactNode {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  // `09` section 4: max(bottom inset, 16).
  const bottomPadding = Math.max(insets.bottom, space.lg);

  const [available, setAvailable] = useState(0);
  const [headerContent, setHeaderContent] = useState(0);
  const [footerContent, setFooterContent] = useState(0);

  const scrolls = variant === 'content' || variant === 'form';
  const placement = scrolls
    ? chromePlacement({
        headerContent: header === undefined ? 0 : headerContent,
        footerContent: footer === undefined ? 0 : footerContent,
        headerPadding: HEADER_PADDING,
        footerPadding: space.lg + bottomPadding + 1,
        available,
      })
    : 'fixed';
  const inline = placement === 'inline';

  // The content views are measured in either placement; they have the same width in
  // both, so the decision does not depend on where they currently are.
  const headerBody =
    header === undefined ? null : (
      <View onLayout={(event) => setHeaderContent(heightOf(event))} testID="screen-header-content">
        {header}
      </View>
    );
  const footerBody =
    footer === undefined ? null : (
      <View onLayout={(event) => setFooterContent(heightOf(event))} testID="screen-footer-content">
        {footer}
      </View>
    );

  const body = (
    <View style={styles.centeringRow}>
      <View style={styles.contentColumn}>
        {inline && headerBody !== null ? <View style={styles.inlineHeader}>{headerBody}</View> : null}
        {children}
        {inline && footerBody !== null ? <View style={styles.inlineFooter}>{footerBody}</View> : null}
      </View>
    </View>
  );

  return (
    <View
      style={[styles.root, { backgroundColor: colors.surfaceCanvas, paddingTop: insets.top }]}
      accessibilityLabel={accessibilityLabel}
      testID={inline ? 'screen-chrome-inline' : 'screen-chrome-fixed'}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        // On iOS the keyboard overlays; on Android the window resizes, so
        // 'height' double-counts. `09` section 4 requires the focused field, its
        // error, and the primary action to stay in view (`DQ-STATE-060`).
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Measured inside the keyboard-avoiding view, so the keyboard's height is
            already excluded from what counts as available. */}
        <View style={styles.flex} onLayout={(event) => setAvailable(heightOf(event))} testID="screen-available-region">
          {headerBody === null || inline ? null : (
            <View
              style={[
                styles.header,
                { backgroundColor: colors.surfaceCanvas, borderBottomColor: colors.borderDefault },
              ]}
            >
              <View style={styles.centeringRow}>
                <View style={styles.contentColumn}>{headerBody}</View>
              </View>
            </View>
          )}

          {variant === 'static' ? (
            <View style={[styles.flex, styles.staticBody]}>{body}</View>
          ) : variant === 'list' ? (
            <View style={styles.flex}>{children}</View>
          ) : (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[
                styles.scrollContent,
                inline ? { paddingBottom: bottomPadding + space.lg } : null,
              ]}
              keyboardShouldPersistTaps="handled"
              // Lets a learner dismiss the keyboard to reach content behind it
              // without losing the field contents.
              keyboardDismissMode={variant === 'form' ? 'on-drag' : 'none'}
              alwaysBounceVertical={false}
            >
              {body}
            </ScrollView>
          )}

          {footerBody === null || inline ? null : (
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
                <View style={styles.contentColumn}>{footerBody}</View>
              </View>
            </View>
          )}
        </View>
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
  header: {
    paddingVertical: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  inlineHeader: { marginBottom: space.lg },
  inlineFooter: { marginTop: space.xl },
});
