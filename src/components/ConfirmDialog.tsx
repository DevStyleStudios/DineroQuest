/**
 * A modal confirmation: staying is the primary action, the destructive action is
 * secondary to it.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Modal/sheet/dialog: "receives focus on
 * title or destructive warning; blocks background accessibility; one clear dismissal
 * route; destructive confirmation names the consequence"); `DQ-SCR-013`;
 * `DQ-STATE-176`, `185`, `190`.
 *
 * No animation is used at all (`animationType="none"`), so there is nothing to
 * suppress under reduced motion and navigation is never gated on a transition
 * (`DQ-STATE-190`). The Android back control and the iOS accessibility escape gesture
 * both dismiss through `onRequestClose`, which is the cancel path, never the
 * destructive one.
 *
 * Order and emphasis (Step 7): `10_DESIGN_HANDOFF.md` `DQ-SCR-013` requires the
 * "destructive-ish leave action secondary to continue", and Duolingo's quit dialog
 * leads with "keep learning" (`DQ-DEC-012`, gap P-16). So the cancel action comes
 * first as the primary button, and the destructive action follows in its outlined
 * destructive treatment, still naming the consequence in its label.
 *
 * Step 6: focus is moved to the title each time the dialog opens, rather than relying
 * on it being the first element, and the card scrolls inside the safe area, so at the
 * largest text size the consequence and both actions stay reachable instead of being
 * cut off by the screen edge (`DQ-STATE-188` prohibits truncating a destructive
 * warning).
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from './Button';
import { AppText } from './Text';
import { moveAccessibilityFocus } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, OUTER_GUTTER, radius, space } from '@/theme/tokens';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
};

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  testID,
}: ConfirmDialogProps): ReactNode {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const titleRef = useRef<View | null>(null);

  useEffect(() => {
    if (visible) moveAccessibilityFocus(titleRef.current);
  }, [visible]);

  return (
    // Opaque, on the canvas token: `09` defines no scrim colour, and section 7 forbids
    // shipping a one-off treatment, so the dialog covers the surface rather than
    // dimming it. That also keeps the lesson behind it out of view and out of the
    // accessibility tree.
    <Modal visible={visible} animationType="none" onRequestClose={onCancel}>
      <ScrollView
        style={{ backgroundColor: colors.surfaceCanvas }}
        contentContainerStyle={[
          styles.scrim,
          {
            paddingTop: Math.max(insets.top, OUTER_GUTTER),
            paddingBottom: Math.max(insets.bottom, OUTER_GUTTER),
          },
        ]}
        alwaysBounceVertical={false}
      >
        <View
          testID={testID}
          accessibilityViewIsModal
          style={[
            styles.card,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.borderDivider },
          ]}
        >
          {/* The title is the first element, and focus is moved to it on open. */}
          <View ref={titleRef} accessible accessibilityRole="header">
            <AppText variant="h2">{title}</AppText>
          </View>
          <AppText variant="body" style={styles.body}>
            {body}
          </AppText>
          <Button label={cancelLabel} onPress={onCancel} variant="primary" testID={testID ? `${testID}-cancel` : undefined} />
          <View style={styles.gap} />
          <Button label={confirmLabel} onPress={onConfirm} variant="destructive" testID={testID ? `${testID}-confirm` : undefined} />
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: OUTER_GUTTER },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: space.xl,
  },
  body: { marginTop: space.md, marginBottom: space.xl },
  gap: { height: space.sm },
});
