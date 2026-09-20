/**
 * A labelled form field with an adjacent validation message.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Forms); `DQ-STATE-042`,
 * `DQ-STATE-055`, `DQ-STATE-056`, `DQ-STATE-060`, `DQ-STATE-191`.
 *
 * Section 3 requirements implemented here: "Persistent label; visible validation
 * message adjacent to field; keyboard next/done actions follow reading order;
 * password visibility control is labeled."
 *
 * `DQ-STATE-056` prohibits communicating the error by colour alone. The error
 * treatment is therefore three things at once: the localized message text next to
 * the field, a non-colour "!" marker before it, and a thicker border. Remove the
 * colour entirely and the error is still legible, which is the test that rule sets.
 *
 * `DQ-STATE-042` prohibits showing validation errors before the learner has
 * attempted entry or submission. This component does not decide that; it renders
 * the `error` it is given, and the surface passes one only after a submit attempt.
 *
 * The label is a real `<Text>` rather than a placeholder. A placeholder disappears
 * on focus, which leaves a screen-reader user and a learner at a large text scale
 * with an unlabelled box.
 */

import { useState, type ReactNode, type RefObject } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type TextInput as TextInputInstance,
} from 'react-native';

import { AppText } from './Text';
import { useAppTheme } from '@/theme/useAppTheme';
import { MIN_TOUCH_TARGET, radius, space } from '@/theme/tokens';

export type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  /** Localized message, or null. Rendered adjacent to the field. */
  error?: string | null;
  /** Localized supporting text shown when there is no error. */
  hint?: string | null;
  secure?: boolean;
  /** Localized labels for the visibility control; required when `secure`. */
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  keyboardType?: KeyboardTypeOptions;
  autoComplete?: 'name' | 'email' | 'password' | 'new-password' | 'off';
  textContentType?: 'name' | 'emailAddress' | 'password' | 'newPassword' | 'none';
  autoCapitalize?: 'none' | 'words' | 'sentences';
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  inputRef?: RefObject<TextInputInstance | null>;
  testID?: string;
};

export function TextField({
  label,
  value,
  onChangeText,
  error = null,
  hint = null,
  secure = false,
  showPasswordLabel,
  hidePasswordLabel,
  keyboardType,
  autoComplete = 'off',
  textContentType = 'none',
  autoCapitalize = 'sentences',
  returnKeyType,
  onSubmitEditing,
  inputRef,
  testID,
}: TextFieldProps): ReactNode {
  const { colors } = useAppTheme();
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);

  const hasError = error !== null && error.length > 0;
  const visibilityLabel = revealed ? hidePasswordLabel : showPasswordLabel;

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" tone="secondary" style={styles.label} nativeID={`${label}-label`}>
        {label}
      </AppText>

      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surfaceRaised,
            borderColor: hasError
              ? colors.feedbackError
              : focused
                ? colors.focusRing
                : colors.borderDefault,
            // A thicker border carries the error without relying on hue.
            borderWidth: hasError || focused ? 2 : 1,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          testID={testID}
          style={[styles.input, { color: colors.textPrimary }]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={secure && !revealed}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          // Ties the message to the field for assistive technology, which
          // `DQ-FLOW-004` requires ("Error text must be programmatically
          // associated with fields").
          accessibilityLabelledBy={`${label}-label`}
          aria-invalid={hasError}
          aria-errormessage={hasError ? `${label}-error` : undefined}
        />

        {secure && visibilityLabel !== undefined ? (
          <Pressable
            onPress={() => setRevealed((previous) => !previous)}
            accessibilityRole="button"
            accessibilityLabel={visibilityLabel}
            accessibilityState={{ expanded: revealed }}
            style={styles.visibilityControl}
            hitSlop={space.sm}
          >
            {/* Text rather than an icon: an icon here would need an asset, and
                every asset requires an Asset Registry record before
                implementation use (`09` section 6). */}
            <AppText variant="label" tone="secondary">
              {visibilityLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <View style={styles.messageRow} nativeID={`${label}-error`} accessibilityRole="alert">
          {/* Non-colour marker, per `DQ-STATE-191`. Hidden from assistive
              technology because the message itself already carries the meaning
              and an announced "!" is noise. */}
          <AppText variant="bodyStrong" tone="error" accessibilityElementsHidden importantForAccessibility="no">
            {'! '}
          </AppText>
          <AppText variant="body" tone="error" style={styles.messageText}>
            {error}
          </AppText>
        </View>
      ) : hint !== null && hint.length > 0 ? (
        <AppText variant="caption" tone="secondary" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: space.lg },
  label: { marginBottom: space.xs },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    minHeight: MIN_TOUCH_TARGET,
  },
  input: {
    flex: 1,
    paddingVertical: space.md,
    fontSize: 16,
    lineHeight: 24,
  },
  visibilityControl: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingLeft: space.md,
  },
  messageRow: { flexDirection: 'row', marginTop: space.xs },
  messageText: { flex: 1 },
  hint: { marginTop: space.xs },
});
