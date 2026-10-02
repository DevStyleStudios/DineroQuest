/**
 * Buttons.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3; `DQ-STATE-005`, `DQ-STATE-006`,
 * `DQ-STATE-059`, `DQ-STATE-185`, `DQ-STATE-190`, `DQ-STATE-191`.
 *
 * Section 3 requirements implemented here:
 *  - "Minimum effective target: 48×48 pt" — as `minHeight`, so the control grows
 *    with the font scale rather than clipping.
 *  - "Disabled is legible, not merely faded" — the disabled treatment changes the
 *    surface and border and keeps text at a readable token colour. It does not
 *    reduce opacity, which is how a disabled control becomes unreadable at
 *    high contrast settings.
 *  - "Primary, secondary, tertiary … each expose default/pressed/focus/disabled/
 *    loading states."
 *
 * `disabledReason` is required whenever `disabled` is true. `DQ-STATE-059`
 * prohibits "presenting a disabled control with no legible reason", so the reason
 * is not optional: it is always the accessibility hint, and it must also be visible.
 * Where the surface already shows the same reason in a status message (offline, a
 * changed lesson, a result still being checked), that message is the visible reason.
 * Where it does not (no answer selected, required fields missing), the caller passes
 * `showReason` and the reason is written under the control (Step 6: before, it was
 * only in the hint, which a sighted learner never sees).
 *
 * Loading uses no spinner animation. `DQ-STATE-190` requires meaning to survive
 * reduced motion, and `09` section 5 forbids animation-only feedback, so the
 * in-flight state is carried by the label text and by `accessibilityState.busy`.
 * That also means there is no animation to suppress under reduced motion.
 *
 * DEPTH (Polish Pass 01, `09` v0.7 section 2.3, `DQ-DEC-018`). Raised variants sit on a
 * darker edge `depth.press` tall; pressing moves the face down into it, so a press is
 * felt as travel, not only a colour change. Under Reduce Motion the face does not move
 * and only the colour changes (`motion.press`). Disabled and tertiary controls are flat:
 * disabled differs from enabled by shape as well as colour. `error` is the filled
 * **Continuar** after a missed answer (`color.feedback.errorStrong`).
 */

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAppTheme } from '@/theme/useAppTheme';
import { depth, MIN_TOUCH_TARGET, radius, space } from '@/theme/tokens';

/**
 * `destructive` is the section 3 destructive variant, first needed by `DQ-SCR-013`,
 * whose `DQ-STATE-176` requires "an unambiguous destructive treatment". It is carried
 * by a heavier error-role border and by the label itself, which names the
 * consequence — never by colour alone. The label is primary text: the error token as
 * 16pt text measures 3.59:1 on a raised surface in light appearance, under the 4.5:1
 * that `09` section 2.1 requires (Step 6 contrast check).
 */
type Variant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'error';

type ButtonProps =
  | {
      label: string;
      onPress: () => void;
      variant?: Variant;
      loading?: boolean;
      loadingLabel?: string;
      disabled?: false;
      disabledReason?: never;
      accessibilityHint?: string;
      testID?: string;
    }
  | {
      label: string;
      onPress: () => void;
      variant?: Variant;
      loading?: boolean;
      loadingLabel?: string;
      /** When true, `disabledReason` must say why, in the learner's language. */
      disabled: true;
      disabledReason: string;
      /** Write the reason under the control; see the note above. */
      showReason?: boolean;
      accessibilityHint?: string;
      testID?: string;
    };

export function Button(props: ButtonProps): ReactNode {
  const {
    label,
    onPress,
    variant = 'primary',
    loading = false,
    loadingLabel,
    accessibilityHint,
    testID,
  } = props;
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();

  const disabled = props.disabled === true;
  const inert = disabled || loading;
  const shownLabel = loading && loadingLabel !== undefined ? loadingLabel : label;

  const visibleReason = props.disabled === true && props.showReason === true ? props.disabledReason : null;

  return (
    <View>
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={inert}
        accessibilityRole="button"
        // `DQ-STATE-185`: every control is labelled. The busy and disabled states
        // are exposed to assistive technology rather than implied visually.
        accessibilityLabel={shownLabel}
        accessibilityState={{ disabled: inert, busy: loading }}
        accessibilityHint={disabled ? props.disabledReason : accessibilityHint}
        style={({ pressed }) => [
          styles.base,
          variantSurface(variant, colors, { pressed, disabled }),
          raisedEdge(variant, colors, { pressed: pressed && !reduceMotion, flat: disabled || variant === 'tertiary' }),
        ]}
      >
        <View style={styles.labelRow}>
          <AppText
            variant="bodyStrong"
            tone={
              disabled
                ? 'muted'
                : variant === 'primary' || variant === 'error'
                  ? 'onAction'
                  : 'primary'
            }
            style={styles.label}
          >
            {shownLabel}
          </AppText>
        </View>
      </Pressable>
      {visibleReason === null ? null : (
        // Hidden from assistive technology: the same text is already the hint, and
        // hearing it twice is noise (`DQ-STATE-186`).
        <AppText
          variant="caption"
          tone="secondary"
          style={styles.reason}
          accessibilityElementsHidden
          importantForAccessibility="no"
          testID={testID === undefined ? undefined : `${testID}-reason`}
        >
          {visibleReason}
        </AppText>
      )}
    </View>
  );
}

function variantSurface(
  variant: Variant,
  colors: ReturnType<typeof useAppTheme>['colors'],
  state: { pressed: boolean; disabled: boolean },
): { backgroundColor: string; borderColor: string; borderWidth: number } {
  if (state.disabled) {
    // Legible rather than faded: a real surface, a real border, muted text.
    return {
      backgroundColor: colors.surfaceSubtle,
      borderColor: colors.borderDefault,
      borderWidth: 1,
    };
  }
  if (variant === 'primary') {
    return {
      backgroundColor: state.pressed ? colors.actionPrimaryPressed : colors.actionPrimary,
      borderColor: state.pressed ? colors.actionPrimaryPressed : colors.actionPrimary,
      borderWidth: 1,
    };
  }
  if (variant === 'error') {
    return {
      backgroundColor: state.pressed ? colors.errorStrongPressed : colors.errorStrong,
      borderColor: state.pressed ? colors.errorStrongPressed : colors.errorStrong,
      borderWidth: 1,
    };
  }
  if (variant === 'destructive') {
    return {
      backgroundColor: state.pressed ? colors.surfaceSubtle : colors.surfaceRaised,
      borderColor: colors.feedbackError,
      borderWidth: 2,
    };
  }
  if (variant === 'secondary') {
    return {
      backgroundColor: state.pressed ? colors.surfaceSubtle : colors.surfaceRaised,
      borderColor: state.pressed ? colors.focusRing : colors.actionPrimary,
      borderWidth: 1,
    };
  }
  return {
    backgroundColor: 'transparent',
    borderColor: state.pressed ? colors.focusRing : 'transparent',
    borderWidth: 1,
  };
}

/**
 * The depth edge: a bottom border `depth.press` tall in a darker shade. Pressed, the
 * edge collapses and the face moves down by the same amount, so the layout below never
 * shifts. Flat controls keep the same outer height with a margin instead of an edge.
 */
function raisedEdge(
  variant: Variant,
  colors: ReturnType<typeof useAppTheme>['colors'],
  state: { pressed: boolean; flat: boolean },
): { borderBottomWidth: number; borderBottomColor?: string; marginTop: number } {
  if (state.flat) return { borderBottomWidth: 1, marginTop: depth.press };
  const edge =
    variant === 'primary'
      ? colors.actionPrimaryPressed
      : variant === 'error'
        ? colors.errorStrongPressed
        : colors.controlEdge;
  return state.pressed
    ? { borderBottomWidth: 1, borderBottomColor: edge, marginTop: depth.press }
    : { borderBottomWidth: depth.press + 1, borderBottomColor: edge, marginTop: 0 };
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    justifyContent: 'center',
  },
  labelRow: { flexDirection: 'row', justifyContent: 'center' },
  // `09` section 2.2: Spanish labels often need 20–35% more width than English,
  // and a button wraps rather than truncating.
  label: { textAlign: 'center' },
  reason: { textAlign: 'center', marginTop: space.xs },
});
