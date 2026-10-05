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
 * CONTRAST (Step 6). The message text is set in `color.text.primary`, not in
 * `color.feedback.error`: in light appearance the error token measures 3.36:1 on
 * the canvas and 3.59:1 on a raised surface, under the 4.5:1 that `09` section 2.1
 * requires for body text. The error token stays on the marker and the border, where
 * the 3:1 non-text threshold applies and is met. No token was changed.
 *
 * The error is also the field's accessibility hint, so a screen reader that lands on
 * the field hears what is wrong with it without exploring further (`DQ-STATE-185`).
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
          accessibilityHint={hasError ? (error ?? undefined) : (hint ?? undefined)}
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
        <FieldError message={error ?? ''} nativeID={`${label}-error`} />
      ) : hint !== null && hint.length > 0 ? (
        <AppText variant="caption" tone="secondary" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

/**
 * A validation message: a non-colour "!" marker in the error colour, and the message
 * in primary text. Shared by `TextField` and by controls that are not text fields,
 * such as the consent checkbox, so every field error looks and reads the same.
 */
export function FieldError({ message, nativeID, testID }: { message: string; nativeID?: string; testID?: string }): ReactNode {
  return (
    <View style={styles.messageRow} nativeID={nativeID} accessibilityRole="alert" testID={testID}>
      {/* Non-colour marker, per `DQ-STATE-191`. Hidden from assistive technology
          because the message itself already carries the meaning and an announced
          "!" is noise. */}
      <AppText variant="bodyStrong" tone="error" accessibilityElementsHidden importantForAccessibility="no">
        {'! '}
      </AppText>
      <AppText variant="body" style={styles.messageText}>
        {message}
      </AppText>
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
  // The input itself is the touch target, not the row around it: the row's border
  // made the input 46 dp tall on Android (found by the emulator E2E run,
  // `DQ-AI-013`). The floor is on the input, so the row grows past 48 instead.
  //
  // NO `lineHeight` (Polish Pass 03, T1-4): on iOS a single-line `TextInput` with a line
  // height clipped the descenders of q, j, g, p in the email field (Part 10 iPhone QA,
  // Drive `QA/IMG_4507.PNG`). The font's own line metrics are used instead; the padding
  // and the 48 dp floor keep the field's size.
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: space.md,
    fontSize: 16,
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
