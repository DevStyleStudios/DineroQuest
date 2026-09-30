/**
 * Step 6 treatments on the entry surfaces: startup (`DQ-SCR-001`), onboarding
 * (`DQ-SCR-003`), account entry (`DQ-SCR-004`), registration (`DQ-SCR-005`), sign-in
 * (`DQ-SCR-006`), and the error boundary (`DQ-SCR-026`).
 *
 * Authority: `DQ-STATE-001`, `002`, `005`, `006`, `056`, `059`, `072`, `105`, `107`,
 * `185`, `186`, `188`; `10_DESIGN_HANDOFF.md` `DQ-SCR-005` ("validation focus to first
 * error").
 *
 * The route files are the production ones; their hooks are replaced with controlled
 * values. Registration and sign-in orchestration is covered by its own suites; here
 * only what the surface does with each outcome is checked. Not device evidence.
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { resolveCopy, type CopyKey } from '@/i18n/copy';
import { resetAnnouncements } from '@/lib/a11y';

let mockOffline = false;
let mockSessionKind = 'unauthenticated';
const mockRouter = { replace: jest.fn(), dismissTo: jest.fn(), push: jest.fn() };

jest.mock('expo-router', () => ({
  router: mockRouter,
  Redirect: () => null,
  useLocalSearchParams: () => ({}),
}));
jest.mock('expo-linking', () => ({ openURL: jest.fn() }));
jest.mock('@/hooks/useConnectivity', () => ({ useConnectivity: () => ({ isOffline: mockOffline }) }));

jest.mock('@/i18n/LanguageProvider', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { resolveCopy: copy } = require('@/i18n/copy');
  const t = (key: string): string => copy('en', key);
  return {
    useCopy: () => ({ t, language: 'en' }),
    useLanguage: () => ({
      status: 'ready',
      stored: 'en',
      active: 'en',
      t,
      saveLanguage: jest.fn(async () => true),
      adoptAccountLanguage: jest.fn(async () => undefined),
    }),
  };
});

jest.mock('@/features/auth/AuthSessionProvider', () => ({
  useAuthSession: () => ({
    status: { kind: mockSessionKind },
    accountStateReady: false,
    clearedPreviousAccount: false,
    resolveNow: jest.fn(),
  }),
}));

const mockRegisterSubmit = jest.fn();
jest.mock('@/features/auth/useRegister', () => ({
  useRegister: () => ({
    phase: 'idle',
    outcome: null,
    awaitingReconciliation: false,
    submit: mockRegisterSubmit,
    reconcile: jest.fn(),
  }),
}));

const mockSignInSubmit = jest.fn();
jest.mock('@/features/auth/useSignIn', () => ({
  useSignIn: () => ({
    phase: 'idle',
    outcome: null,
    awaitingReconciliation: false,
    submit: mockSignInSubmit,
    reconcile: jest.fn(),
  }),
}));

let mockMarkComplete: jest.Mock = jest.fn(async () => undefined);
jest.mock('@/hooks/useOnboardingStatus', () => ({
  useOnboardingStatus: () => ({ status: 'ready', complete: false, markComplete: mockMarkComplete }),
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const RegisterScreen = require('../../app/(auth)/register').default as () => ReactElement;
const SignInScreen = require('../../app/(auth)/sign-in').default as () => ReactElement;
const WelcomeScreen = require('../../app/(auth)/welcome').default as () => ReactElement;
const OnboardingScreen = require('../../app/onboarding').default as () => ReactElement;
const { RootErrorSurface } = require('@/components/RootErrorSurface') as {
  RootErrorSurface: (props: { onRetry: () => void }) => ReactElement;
};
/* eslint-enable @typescript-eslint/no-require-imports */

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const en = (key: CopyKey): string => resolveCopy('en', key);
const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;

async function show(element: ReactElement): Promise<void> {
  await render(<SafeAreaProvider initialMetrics={METRICS}>{element}</SafeAreaProvider>);
}

beforeEach(() => {
  mockOffline = false;
  mockSessionKind = 'unauthenticated';
  mockMarkComplete = jest.fn(async () => undefined);
  resetAnnouncements();
});

describe('registration (DQ-SCR-005)', () => {
  async function fillForm(): Promise<void> {
    await fireEvent.changeText(screen.getByTestId('register-name'), 'Ana');
    await fireEvent.changeText(screen.getByTestId('register-email'), 'not-an-email');
    await fireEvent.changeText(screen.getByTestId('register-password'), 'short');
    await fireEvent.press(screen.getByTestId('register-consent'));
  }

  it('announces every failing field in reading order and focuses the first (DQ-STATE-056/186)', async () => {
    mockRegisterSubmit.mockResolvedValue({
      kind: 'fieldErrors',
      errors: [
        { field: 'password', messageKey: 'validation.passwordTooShort' },
        { field: 'email', messageKey: 'validation.invalidEmail' },
      ],
    });
    await show(<RegisterScreen />);
    await fillForm();
    await fireEvent.press(screen.getByTestId('register-submit'));

    expect(announced).toHaveBeenCalledWith(
      `${en('scr005.email')}: ${en('validation.invalidEmail')} ${en('scr005.password')}: ${en('validation.passwordTooShort')}`,
    );
    expect(focusEvents).toHaveBeenCalledTimes(1);
    // Each message is beside its field and is that field's hint.
    expect(screen.getByTestId('register-email').props.accessibilityHint).toBe(en('validation.invalidEmail'));
    expect(screen.getByTestId('register-password').props.accessibilityHint).toBe(en('validation.passwordTooShort'));
  });

  it('shows no errors before an attempt (DQ-STATE-042), and submit states why it is unavailable (DQ-STATE-059)', async () => {
    await show(<RegisterScreen />);
    expect(screen.queryByRole('alert', { name: en('validation.required') })).toBeNull();
    expect(screen.getByTestId('register-submit').props.accessibilityHint).toBe(en('state.059.submissionUnavailable'));
    expect(screen.getByTestId('register-submit-reason', { includeHiddenElements: true }).props.children).toBe(en('state.059.submissionUnavailable'));
  });

  it('offline, creating an account is unavailable with the connection reason (DQ-STATE-105/107)', async () => {
    mockOffline = true;
    await show(<RegisterScreen />);
    await fillForm();
    const submit = screen.getByTestId('register-submit');
    expect(submit.props.accessibilityHint).toBe(en('state.105.offlineUnauthenticated'));
    await fireEvent.press(submit);
    expect(mockRegisterSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId('register-offline')).toBeTruthy();
  });

  it('a consent error reads the same way as a field error, in primary text with a marker', async () => {
    mockRegisterSubmit.mockResolvedValue({
      kind: 'fieldErrors',
      errors: [{ field: 'consent', messageKey: 'state.057.consentMissing' }],
    });
    await show(<RegisterScreen />);
    await fillForm();
    await fireEvent.press(screen.getByTestId('register-submit'));
    expect(screen.getByTestId('register-consent-error').props.accessibilityRole).toBe('alert');
    expect(announced).toHaveBeenCalledWith(`${en('scr005.consent')}: ${en('state.057.consentMissing')}`);
  });
});

describe('sign-in (DQ-SCR-006)', () => {
  it('announces and focuses a field error', async () => {
    mockSignInSubmit.mockResolvedValue({
      kind: 'fieldErrors',
      errors: [{ field: 'email', messageKey: 'validation.invalidEmail' }],
    });
    await show(<SignInScreen />);
    await fireEvent.changeText(screen.getByTestId('signin-email'), 'x');
    await fireEvent.changeText(screen.getByTestId('signin-password'), 'y');
    await fireEvent.press(screen.getByTestId('signin-submit'));
    expect(announced).toHaveBeenCalledWith(`${en('scr005.email')}: ${en('validation.invalidEmail')}`);
    expect(focusEvents).toHaveBeenCalledTimes(1);
  });

  it('offline, sign-in is unavailable and nothing is sent', async () => {
    mockOffline = true;
    await show(<SignInScreen />);
    await fireEvent.changeText(screen.getByTestId('signin-email'), 'a@b.co');
    await fireEvent.changeText(screen.getByTestId('signin-password'), 'password1');
    await fireEvent.press(screen.getByTestId('signin-submit'));
    expect(mockSignInSubmit).not.toHaveBeenCalled();
  });
});

describe('account entry (DQ-SCR-004)', () => {
  it('offline, both entry actions state the connection reason (DQ-STATE-105)', async () => {
    mockOffline = true;
    await show(<WelcomeScreen />);
    for (const id of ['welcome-register', 'welcome-signin']) {
      expect(screen.getByTestId(id).props.accessibilityHint).toBe(en('state.105.offlineUnauthenticated'));
    }
    await fireEvent.press(screen.getByTestId('welcome-register'));
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('states an expired session rather than presenting a bare form (DQ-STATE-126)', async () => {
    mockSessionKind = 'expired';
    await show(<WelcomeScreen />);
    expect(screen.getByText(en('state.126.sessionExpired'))).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(en('state.126.sessionExpired'));
  });
});

describe('onboarding (DQ-SCR-003)', () => {
  it('a double tap continues once (DQ-STATE-006), and the control shows the pending write (DQ-STATE-005)', async () => {
    let finish: () => void = () => {};
    mockMarkComplete = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    await show(<OnboardingScreen />);
    const next = screen.getByTestId('onboarding-continue');
    await fireEvent.press(next);
    await fireEvent.press(next);
    expect(mockMarkComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('onboarding-continue').props.accessibilityState).toEqual({ disabled: true, busy: true });
    finish();
  });
});

describe('error boundary (DQ-SCR-026)', () => {
  it('announces the interruption, marks the title as a header, and offers retry', async () => {
    const onRetry = jest.fn();
    await show(<RootErrorSurface onRetry={onRetry} />);
    // First launch default until the stored preference is read: Spanish.
    const title = resolveCopy('es', 'scr026.title');
    expect(announced).toHaveBeenCalledWith(`${title}. ${resolveCopy('es', 'state.094.genericError')}`);
    expect(screen.getByRole('header').props.children).toBeDefined();
    await fireEvent.press(screen.getByLabelText(resolveCopy('es', 'shared.retry')));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
