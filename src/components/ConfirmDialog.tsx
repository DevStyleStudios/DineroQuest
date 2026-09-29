/**
 * A modal confirmation with one destructive action and one subordinate cancel.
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
 */

import type { ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { AppText } from './Text';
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

  return (
    // Opaque, on the canvas token: `09` defines no scrim colour, and section 7 forbids
    // shipping a one-off treatment, so the dialog covers the surface rather than
    // dimming it. That also keeps the lesson behind it out of view and out of the
    // accessibility tree.
    <Modal visible={visible} animationType="none" onRequestClose={onCancel}>
      <View style={[styles.scrim, { backgroundColor: colors.surfaceCanvas }]}>
        <View
          testID={testID}
          accessibilityViewIsModal
          style={[
            styles.card,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.borderDefault },
          ]}
        >
          {/* The title is the first element, so a screen reader lands on it. */}
          <AppText variant="h2" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="body" style={styles.body}>
            {body}
          </AppText>
          <Button label={confirmLabel} onPress={onConfirm} variant="destructive" testID={testID ? `${testID}-confirm` : undefined} />
          <View style={styles.gap} />
          <Button label={cancelLabel} onPress={onCancel} variant="tertiary" testID={testID ? `${testID}-cancel` : undefined} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'center', padding: OUTER_GUTTER },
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
