/**
 * The shared bottom sheet (Polish Pass 02, `DQ-DEC-020` C2): the energy explainer and
 * the answer explanation.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Modal/sheet/dialog: focus on the title,
 * background blocked for assistive technology, one clear dismissal); section 5.1
 * (`motion.sheetEnter`); `DQ-STATE-190` (nothing waits for motion).
 *
 * WHY NOT `Modal animationType="slide"`. That slides the whole modal, so a scrim drawn
 * inside it travelled up with the sheet and showed a hard edge where the dimmed area
 * began (Polish Pass 01 iPhone QA, step 9.2). Here the modal itself does not animate:
 * the scrim covers the whole screen and only fades, and the sheet alone rises. Leaving,
 * the two run in reverse and the modal closes when they finish. Under Reduce Motion the
 * sheet does not travel and the scrim appears and goes at once.
 *
 * The sheet is its own surface with one scroll owner, so long text at large sizes
 * scrolls inside it and the close action stays in view.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from './Button';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { moveAccessibilityFocus } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, motion, radius, space } from '@/theme/tokens';

/** The scrim's opacity when the sheet is fully open. */
export const SCRIM_OPACITY = 0.35;

type BottomSheetProps = {
  visible: boolean;
  title: string;
  /** Decorative, beside the title; hidden from assistive technology by the caller. */
  icon?: ReactNode;
  closeLabel: string;
  onClose: () => void;
  /** Called once the sheet has fully left the screen. */
  onDismissed?: () => void;
  children: ReactNode;
  testID?: string;
  closeTestID?: string;
};

export function BottomSheet({
  visible,
  title,
  icon,
  closeLabel,
  onClose,
  onDismissed,
  children,
  testID,
  closeTestID,
}: BottomSheetProps): ReactNode {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<View | null>(null);

  // The modal stays mounted until the leaving motion has finished.
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;
  const [sheetHeight, setSheetHeight] = useState(window.height);
  const dismissed = useRef(onDismissed);
  dismissed.current = onDismissed;

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;
    if (visible) moveAccessibilityFocus(titleRef.current);
    const finish = (): void => {
      if (visible) return;
      setMounted(false);
      dismissed.current?.();
    };
    if (reduceMotion) {
      progress.setValue(visible ? 1 : 0);
      finish();
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: motion.sheetEnter,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) finish();
    });
    return () => animation.stop();
  }, [mounted, progress, reduceMotion, visible]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      testID={testID === undefined ? undefined : `${testID}-modal`}
    >
      <View style={styles.root}>
        {/* The scrim fades in place over the whole screen; it never moves. */}
        <Animated.View
          pointerEvents="none"
          testID={testID === undefined ? undefined : `${testID}-scrim`}
          style={[StyleSheet.absoluteFill, styles.scrim, { opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0, SCRIM_OPACITY] }) }]}
        />
        {/* Tapping outside closes it, as the button does; hidden from assistive technology,
            and labelled anyway so no tool ever finds an unnamed control. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel={closeLabel}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <Animated.View
          testID={testID}
          accessibilityViewIsModal
          onLayout={(event) => setSheetHeight(event.nativeEvent.layout.height)}
          style={[
            styles.sheet,
            {
              maxHeight: window.height - insets.top - space.xl,
              backgroundColor: colors.surfaceRaised,
              borderColor: colors.borderDivider,
              paddingBottom: Math.max(insets.bottom, space.lg),
              transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [sheetHeight, 0] }) }],
            },
          ]}
        >
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} alwaysBounceVertical={false}>
            <View style={styles.titleRow}>
              {icon}
              <View ref={titleRef} accessible accessibilityRole="header" style={styles.title}>
                <AppText variant="h2">{title}</AppText>
              </View>
            </View>
            {children}
          </ScrollView>
          <View style={styles.close}>
            <Button label={closeLabel} onPress={onClose} testID={closeTestID} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: '#000000' },
  sheet: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
  },
  scroll: { flexGrow: 0 },
  scrollContent: { paddingBottom: space.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', columnGap: space.md, marginBottom: space.md },
  title: { flex: 1 },
  close: { marginTop: space.lg },
});
