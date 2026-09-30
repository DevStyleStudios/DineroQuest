/**
 * Accessibility, non-colour, and appearance treatments of the shared components.
 *
 * Authority: `09_DESIGN_SYSTEM.md` sections 2.1, 3 and 5; `DQ-STATE-056`, `059`, `176`,
 * `185`, `186`, `188`, `191`, `192`.
 *
 * WHAT THIS PROVES: the roles, labels, states, hints, announcements, focus moves, and
 * token colours each component hands to React Native, in both appearances. WHAT IT
 * DOES NOT: what VoiceOver or TalkBack actually speak, where focus actually lands on a
 * device, or how anything looks. Those need the device and accessibility QA scripts
 * (`DEVICE_QA_CHECKLIST.md`), run by a named human (`11_TEST_STRATEGY.md` section 2.1).
 */

import { render, screen, fireEvent } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useRef } from 'react';

import { AnswerResult } from '@/components/AnswerResult';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatusMessage } from '@/components/StatusMessage';
import { FieldError, TextField } from '@/components/TextField';
import { useAccessibilityFocus } from '@/hooks/useAccessibilityFocus';
import { fieldErrorAnnouncement, reportFieldErrors, resetAnnouncements } from '@/lib/a11y';
import { palettes } from '@/theme/tokens';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const colorScheme = require('react-native/Libraries/Utilities/useColorScheme') as { default: jest.Mock };

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

async function renderUi(element: ReactElement): Promise<void> {
  await render(<SafeAreaProvider initialMetrics={METRICS}>{element}</SafeAreaProvider>);
}

function colorOf(text: string): string | undefined {
  const flattened = StyleSheet.flatten(screen.getByText(text, { includeHiddenElements: true }).props.style) as { color?: string } | undefined;
  return flattened?.color;
}

const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;

beforeEach(() => {
  resetAnnouncements();
  colorScheme.default.mockReturnValue('light');
});

describe.each(['light', 'dark'] as const)('StatusMessage in %s appearance', (scheme) => {
  beforeEach(() => colorScheme.default.mockReturnValue(scheme));

  it('is an alert, announced, with a hidden non-colour marker for every tone', async () => {
    for (const [tone, marker] of [
      ['error', '!'],
      ['uncertain', '?'],
      ['offline', '—'],
      ['info', 'i'],
    ] as const) {
      resetAnnouncements();
      announced.mockClear();
      await renderUi(<StatusMessage message={`${tone} message`} tone={tone} testID="status" />);
      expect(screen.getByTestId('status').props.accessibilityRole).toBe('alert');
      expect(announced).toHaveBeenCalledWith(`${tone} message`);
      // Hidden markers are excluded from default queries, which is the point of hiding them.
      expect(screen.queryByText(marker)).toBeNull();
      const glyph = screen.getByText(marker, { includeHiddenElements: true });
      expect(glyph.props.accessibilityElementsHidden).toBe(true);
      expect(glyph.props.importantForAccessibility).toBe('no');
    }
  });

  it('sets the message in primary text even for an error (contrast)', async () => {
    await renderUi(<StatusMessage message="Something failed" tone="error" />);
    expect(colorOf('Something failed')).toBe(palettes[scheme].textPrimary);
    // The error colour stays on the marker, where the 3:1 non-text threshold applies.
    expect(colorOf('!')).toBe(palettes[scheme].feedbackError);
  });

  it('offers only the action it is given; an uncertain message offers none by default', async () => {
    await renderUi(<StatusMessage message="We’re checking" tone="uncertain" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('TextField and FieldError (DQ-STATE-056, DQ-STATE-191)', () => {
  it('makes the error the field’s hint, so a screen reader hears it on the field', async () => {
    await renderUi(
      <TextField label="Email" value="x" onChangeText={() => {}} error="Enter a valid email address." testID="email" />,
    );
    expect(screen.getByTestId('email').props.accessibilityHint).toBe('Enter a valid email address.');
    expect(screen.getByTestId('email').props.accessibilityLabel).toBe('Email');
  });

  it('uses the supporting hint when there is no error', async () => {
    await renderUi(<TextField label="Password" value="" onChangeText={() => {}} hint="Use a strong password." testID="pw" />);
    expect(screen.getByTestId('pw').props.accessibilityHint).toBe('Use a strong password.');
  });

  it('shows no error before one is given (DQ-STATE-042)', async () => {
    await renderUi(<TextField label="Name" value="" onChangeText={() => {}} testID="name" />);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('carries an error by text and marker, with the message in primary text', async () => {
    await renderUi(<FieldError message="This field is required." testID="err" />);
    expect(screen.getByTestId('err').props.accessibilityRole).toBe('alert');
    expect(colorOf('This field is required.')).toBe(palettes.light.textPrimary);
    expect(colorOf('! ')).toBe(palettes.light.feedbackError);
  });

  it('labels the password visibility control and changes the label when toggled', async () => {
    await renderUi(
      <TextField
        label="Password"
        value="secret"
        onChangeText={() => {}}
        secure
        showPasswordLabel="Show password"
        hidePasswordLabel="Hide password"
      />,
    );
    await fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByLabelText('Hide password')).toBeTruthy();
  });
});

describe('Button (DQ-STATE-059, DQ-STATE-176)', () => {
  it('always states why it is disabled', async () => {
    await renderUi(
      <Button label="Check answer" onPress={() => {}} disabled disabledReason="Choose an answer to check it." testID="b" />,
    );
    const button = screen.getByTestId('b');
    expect(button.props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(button.props.accessibilityHint).toBe('Choose an answer to check it.');
  });

  it('writes the reason under the control when asked, hidden from the reader who hears it as the hint', async () => {
    await renderUi(
      <Button label="Check answer" onPress={() => {}} disabled disabledReason="Choose an answer to check it." showReason testID="b" />,
    );
    const reason = screen.getByTestId('b-reason', { includeHiddenElements: true });
    expect(reason.props.children).toBe('Choose an answer to check it.');
    expect(reason.props.accessibilityElementsHidden).toBe(true);
    expect(colorOf('Choose an answer to check it.')).toBe(palettes.light.textSecondary);
  });

  it('does not repeat the reason where the surface already shows it', async () => {
    await renderUi(<Button label="Sign in" onPress={() => {}} disabled disabledReason="You need a connection." testID="b" />);
    expect(screen.queryByTestId('b-reason', { includeHiddenElements: true })).toBeNull();
  });

  it('exposes the pending state and its label while loading', async () => {
    await renderUi(<Button label="Check answer" loadingLabel="Sending…" loading onPress={() => {}} testID="b" />);
    const button = screen.getByTestId('b');
    expect(button.props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(button.props.accessibilityLabel).toBe('Sending…');
  });

  it('meets the 48pt minimum target as a floor, not a fixed height', async () => {
    await renderUi(<Button label="Start lesson" onPress={() => {}} testID="b" />);
    const style = StyleSheet.flatten(screen.getByTestId('b').props.style) as { minHeight?: number; height?: number };
    expect(style.minHeight).toBe(48);
    expect(style.height).toBeUndefined();
  });

  it('sets the destructive label in primary text; the treatment is the border and the words', async () => {
    await renderUi(<Button label="Leave lesson" onPress={() => {}} variant="destructive" testID="b" />);
    expect(colorOf('Leave lesson')).toBe(palettes.light.textPrimary);
    const style = StyleSheet.flatten(screen.getByTestId('b').props.style) as { borderColor?: string; borderWidth?: number };
    expect(style.borderColor).toBe(palettes.light.feedbackError);
    expect(style.borderWidth).toBe(2);
  });
});

describe('ConfirmDialog (DQ-SCR-013, DQ-STATE-176, DQ-STATE-188)', () => {
  it('moves focus to the title when it opens, and names both choices', async () => {
    await renderUi(
      <ConfirmDialog
        visible
        title="Leave the lesson?"
        body="Answers you submitted will be saved."
        confirmLabel="Leave lesson"
        cancelLabel="Stay in the lesson"
        onConfirm={() => {}}
        onCancel={() => {}}
        testID="dialog"
      />,
    );
    expect(focusEvents).toHaveBeenCalledWith(expect.anything(), 'focus');
    expect(screen.getByRole('header')).toBeTruthy();
    expect(screen.getByLabelText('Leave lesson')).toBeTruthy();
    expect(screen.getByLabelText('Stay in the lesson')).toBeTruthy();
    expect(screen.getByTestId('dialog').props.accessibilityViewIsModal).toBe(true);
  });

  it('staying is the first, primary action; leaving follows as the destructive one (10 DQ-SCR-013)', async () => {
    await renderUi(
      <ConfirmDialog
        visible
        title="Leave the lesson?"
        body="b"
        confirmLabel="Leave lesson"
        cancelLabel="Stay in the lesson"
        onConfirm={() => {}}
        onCancel={() => {}}
        testID="dialog"
      />,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.props.accessibilityLabel)).toEqual(['Stay in the lesson', 'Leave lesson']);
    const stay = StyleSheet.flatten(screen.getByTestId('dialog-cancel').props.style);
    const leave = StyleSheet.flatten(screen.getByTestId('dialog-confirm').props.style);
    expect(stay.backgroundColor).toBe(palettes.light.actionPrimary);
    expect(leave.borderColor).toBe(palettes.light.feedbackError);
  });

  it('the cancel choice is the one that keeps the learner in the lesson', async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    await renderUi(
      <ConfirmDialog
        visible
        title="Leave the lesson?"
        body="b"
        confirmLabel="Leave lesson"
        cancelLabel="Stay in the lesson"
        onConfirm={onConfirm}
        onCancel={onCancel}
        testID="dialog"
      />,
    );
    await fireEvent.press(screen.getByTestId('dialog-cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe('AnswerResult (DQ-STATE-155, DQ-STATE-156, DQ-STATE-191)', () => {
  it.each([
    [true, '✓', 'That’s right!'],
    [false, '✗', 'That’s not the right answer.'],
  ])('correct=%s: focused, and carried by heading and glyph as well as colour', async (correct, glyph, heading) => {
    await renderUi(<AnswerResult correct={correct} heading={heading} explanation="Because." />);
    // Step 7: the question screen announces each result once; this component must not,
    // because a re-mount of the fixed footer would announce it again (DQ-DEC-010).
    expect(announced).not.toHaveBeenCalled();
    expect(focusEvents).toHaveBeenCalledWith(expect.anything(), 'focus');
    expect(screen.getByText(heading)).toBeTruthy();
    expect(screen.queryByText(glyph)).toBeNull();
    expect(screen.getByText(glyph, { includeHiddenElements: true }).props.accessibilityElementsHidden).toBe(true);
    expect(screen.getByRole('header')).toBeTruthy();
  });
});

describe('field-error reporting (DQ-STATE-056, DQ-STATE-186)', () => {
  it('builds one labelled announcement in reading order', () => {
    expect(
      fieldErrorAnnouncement([
        { label: 'Name', message: 'This field is required.' },
        { label: 'Email', message: 'Enter a valid email address.' },
      ]),
    ).toBe('Name: This field is required. Email: Enter a valid email address.');
  });

  it('announces only failing fields, in order, and focuses the first', () => {
    const email = {} as never;
    const password = {} as never;
    reportFieldErrors(
      ['displayName', 'email', 'password'] as const,
      { password: 'Use at least 8 characters.', email: 'Enter a valid email address.' },
      { displayName: 'Name', email: 'Email', password: 'Password' },
      { displayName: null, email, password },
    );
    expect(announced).toHaveBeenCalledWith('Email: Enter a valid email address. Password: Use at least 8 characters.');
    expect(focusEvents).toHaveBeenCalledWith(email, 'focus');
  });

  it('announces a repeated identical failure again, because the learner acted again', () => {
    const errors = { email: 'Enter a valid email address.' };
    reportFieldErrors(['email'] as const, errors, { email: 'Email' }, { email: null });
    reportFieldErrors(['email'] as const, errors, { email: 'Email' }, { email: null });
    expect(announced).toHaveBeenCalledTimes(2);
  });

  it('does nothing when no field failed', () => {
    reportFieldErrors(['email'] as const, {}, { email: 'Email' }, { email: null });
    expect(announced).not.toHaveBeenCalled();
    expect(focusEvents).not.toHaveBeenCalled();
  });
});

describe('useAccessibilityFocus (DQ-FLOW-011)', () => {
  function Probe({ focusKey }: { focusKey: string | null }): ReactElement {
    const ref = useRef<View | null>(null);
    useAccessibilityFocus(ref, focusKey);
    return (
      <View ref={ref} accessible>
        <Text>Prompt</Text>
      </View>
    );
  }

  it('moves focus once per new key, not on every render, and never for a null key', async () => {
    const { rerender } = await render(<Probe focusKey={null} />);
    expect(focusEvents).not.toHaveBeenCalled();

    await rerender(<Probe focusKey="question:1" />);
    expect(focusEvents).toHaveBeenCalledTimes(1);

    await rerender(<Probe focusKey="question:1" />);
    expect(focusEvents).toHaveBeenCalledTimes(1);

    await rerender(<Probe focusKey="question:2" />);
    expect(focusEvents).toHaveBeenCalledTimes(2);
  });
});

describe('TextField touch target (09 section 3; found by the emulator E2E run)', () => {
  it('puts the 48pt floor on the input itself, which is what the learner taps', async () => {
    await renderUi(<TextField label="Email" value="" onChangeText={() => {}} testID="email" />);
    const style = StyleSheet.flatten(screen.getByTestId('email').props.style) as { minHeight?: number; height?: number };
    expect(style.minHeight).toBe(48);
    expect(style.height).toBeUndefined();
  });
});
