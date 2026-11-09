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
 *
 * REVEALING NEW CONTENT (Step 7). `scrollToEndKey`: each time it changes to a new
 * non-null value, the scroll body is scrolled to its end once, so content appended
 * below the fold — a result's explanation — is brought into view. Immediate under
 * reduced motion (`DQ-STATE-190`); it never blocks a control.
 *
 * KEEPING A TARGET IN VIEW (Polish Pass 03, `DQ-DEC-021` D3). With `revealRefs`, the
 * reveal scrolls toward the end but never past the topmost of those views: it stops where
 * that view's top is just inside the scroll region. After a miss these are the option the
 * learner chose and the option the server revealed as correct, so the correct answer is
 * on screen with as much of the result below it as fits. The rule is the same at every
 * text size; at ordinary sizes it usually comes to the same place as the end.
 */

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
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
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, OUTER_GUTTER, radius, space } from '@/theme/tokens';

type ScreenProps = {
  children: ReactNode;
  /** Rendered outside the scroll region, pinned above the bottom inset. */
  footer?: ReactNode;
  /** Rendered outside the scroll region, pinned below the top inset. */
  header?: ReactNode;
  variant?: 'content' | 'form' | 'static' | 'list';
  /** Announced region label for the surface as a whole. */
  accessibilityLabel?: string;
  /** When this changes to a new non-null value, scroll the body to its end once. */
  scrollToEndKey?: string | null;
  /** Views the reveal must not scroll past: the topmost stays in view. */
  revealRefs?: RefObject<View | null>[];
  /** The header's surface when it marks a mode (Review); the canvas otherwise. */
  headerSurface?: string;
};

/** Room left above a kept-in-view target. */
const REVEAL_MARGIN = space.lg;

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
  scrollToEndKey = null,
  revealRefs,
  headerSurface,
}: ScreenProps): ReactNode {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();

  // The new content may not be laid out on the first frame, so the scroll is also
  // repeated when the content size next changes, until one has happened.
  const scrollRef = useRef<ScrollView | null>(null);
  const bodyRef = useRef<View | null>(null);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  const pendingReveal = useRef(false);
  const targets = useRef(revealRefs);
  targets.current = revealRefs;

  const reveal = (): void => {
    const animated = !reduceMotion;
    const container = bodyRef.current;
    const views = (targets.current ?? []).map((ref) => ref.current).filter((view): view is View => view !== null);
    if (container === null || views.length === 0) {
      scrollRef.current?.scrollToEnd({ animated });
      return;
    }
    const tops: number[] = [];
    const settle = (): void => {
      if (tops.length < views.length) return;
      const end = Math.max(0, contentHeight.current - viewportHeight.current);
      // The body starts after the scroll content's top padding.
      const top = Math.min(...tops) + styles.scrollContent.paddingVertical - REVEAL_MARGIN;
      scrollRef.current?.scrollTo({ y: Math.max(0, Math.min(end, top)), animated });
    };
    for (const view of views) {
      view.measureLayout(
        container,
        (_x, y) => {
          tops.push(y);
          settle();
        },
        () => {
          tops.push(Number.POSITIVE_INFINITY);
          settle();
        },
      );
    }
  };

  useEffect(() => {
    if (scrollToEndKey === null) return;
    pendingReveal.current = true;
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
    // `reveal` reads only refs and the motion preference, so these are its inputs.
  }, [scrollToEndKey, reduceMotion]);
  const revealIfPending = (_width: number, height: number): void => {
    contentHeight.current = height;
    if (!pendingReveal.current) return;
    pendingReveal.current = false;
    reveal();
  };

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
    <View ref={bodyRef} style={styles.centeringRow}>
      <View style={styles.contentColumn}>
        {inline && headerBody !== null ? (
          <View
            style={[
              styles.inlineHeader,
              headerSurface === undefined ? null : [styles.inlineHeaderSurface, { backgroundColor: headerSurface }],
            ]}
          >
            {headerBody}
          </View>
        ) : null}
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
              testID="screen-header"
              style={[
                styles.header,
                { backgroundColor: headerSurface ?? colors.surfaceCanvas, borderBottomColor: colors.borderDivider },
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
              ref={scrollRef}
              testID="screen-scroll"
              onContentSizeChange={revealIfPending}
              onLayout={(event) => {
                viewportHeight.current = heightOf(event);
              }}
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
                  borderTopColor: colors.borderDivider,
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
  inlineHeaderSurface: { borderRadius: radius.lg, padding: space.sm },
  inlineFooter: { marginTop: space.xl },
});
