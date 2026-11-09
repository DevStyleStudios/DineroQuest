/**
 * WP4 account surfaces (`DQ-DEC-022`/`023`/`024`): Profile (`DQ-SCR-017`), Edit profile
 * (`018`), Settings (`019`), Privacy and terms (`020`), and sign-out (`DQ-SCR-022`,
 * `DQ-FLOW-007`).
 *
 * Screen-level behaviour only. The session clearing itself (query cache, account-bound
 * storage, the protected-route redirect) is `AuthSessionProvider`'s and is covered by
 * its existing tests; here, the screens must call it, once, without a confirmation step.
 * Copy is approved working copy (`WORKING_COPY_KEYS`).
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { resolveCopy, type CopyKey } from '@/i18n/copy';

const en = (key: CopyKey): string => resolveCopy('en', key);

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    back: (...args: unknown[]) => mockBack(...args),
    replace: jest.fn(),
    dismissTo: jest.fn(),
  },
  Redirect: () => null,
}));

const mockOpenURL = jest.fn(async (_url: string) => true);
jest.mock('expo-linking', () => ({ openURL: (url: string) => mockOpenURL(url) }));

let mockPolicyEnv: { privacyPolicyUrl: string | null; termsUrl: string | null; supportEmail: string | null } = {
  privacyPolicyUrl: null,
  termsUrl: null,
  supportEmail: null,
};
jest.mock('@/lib/env', () => ({ resolvePolicyResourceEnv: () => mockPolicyEnv }));

jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

const mockSignOut = jest.fn(async () => undefined);
jest.mock('@/features/auth/AuthSessionProvider', () => ({
  useAuthSession: () => ({
    status: { kind: 'authenticated', userId: 'user-a' },
    accountStateReady: true,
    signOut: mockSignOut,
  }),
}));

jest.mock('@/features/auth/useOwnProfile', () => ({
  useOwnProfile: () => ({ data: { userId: 'user-a', displayName: 'Ana', language: 'en' }, error: null }),
}));

let mockXp: number | null = 20;
jest.mock('@/features/account/useXpTotal', () => ({ useXpTotal: () => mockXp }));

const mockChoose = jest.fn(async () => undefined);
let mockLanguage: { active: 'es' | 'en'; saving: 'es' | 'en' | null; error: string | null } = {
  active: 'en',
  saving: null,
  error: null,
};
jest.mock('@/features/account/useLanguagePreference', () => ({
  useLanguagePreference: () => ({ ...mockLanguage, choose: mockChoose }),
}));

const mockSave = jest.fn(async (_name: string) => undefined);
const mockReset = jest.fn();
let mockEdit: { saving: boolean; saved: boolean; fieldError: CopyKey | null; error: string | null } = {
  saving: false,
  saved: false,
  fieldError: null,
  error: null,
};
jest.mock('@/features/account/useEditDisplayName', () => ({
  useEditDisplayName: () => ({ ...mockEdit, save: mockSave, reset: mockReset }),
}));

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

/* eslint-disable @typescript-eslint/no-require-imports */
const ProfileScreen = require('../../app/(tabs)/profile/index').default as () => ReactElement;
const SettingsScreen = require('../../app/(tabs)/profile/settings').default as () => ReactElement;
const EditProfileScreen = require('../../app/(tabs)/profile/edit').default as () => ReactElement;
const ResourcesScreen = require('../../app/(tabs)/profile/resources').default as () => ReactElement;
/* eslint-enable @typescript-eslint/no-require-imports */

async function show(Screen: () => ReactElement): Promise<void> {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <Screen />
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  mockXp = 20;
  mockLanguage = { active: 'en', saving: null, error: null };
  mockEdit = { saving: false, saved: false, fieldError: null, error: null };
  mockPolicyEnv = { privacyPolicyUrl: null, termsUrl: null, supportEmail: null };
  mockPush.mockClear();
  mockBack.mockClear();
  mockSignOut.mockClear();
  mockChoose.mockClear();
  mockSave.mockClear();
  mockReset.mockClear();
  mockOpenURL.mockClear();
});

describe('Profile (DQ-SCR-017)', () => {
  it('shows the name as the heading and the server XP total with its no-money-value line', async () => {
    await show(ProfileScreen);
    expect(screen.getByText('Ana')).toBeTruthy();
    expect(screen.getByText('20 XP')).toBeTruthy();
    expect(screen.getByText(en('profile.xpNote'))).toBeTruthy();
    expect(screen.getByTestId('profile-xp').props.accessibilityLabel).toBe(`You have 20 XP. ${en('profile.xpNote')}`);
  });

  it('shows no XP figure when the total is not available (DQ-CAP-024 criterion 5)', async () => {
    mockXp = null;
    await show(ProfileScreen);
    expect(screen.queryByTestId('profile-xp')).toBeNull();
    expect(screen.queryByText(/XP/)).toBeNull();
  });

  it('opens Edit profile and Settings inside the Profile stack', async () => {
    await show(ProfileScreen);
    await fireEvent.press(screen.getByTestId('profile-edit'));
    await fireEvent.press(screen.getByTestId('profile-settings'));
    expect(mockPush).toHaveBeenNthCalledWith(1, '/(tabs)/profile/edit');
    expect(mockPush).toHaveBeenNthCalledWith(2, '/(tabs)/profile/settings');
  });

  it('shows no streak (DQ-CAP-028 deferred)', async () => {
    await show(ProfileScreen);
    expect(screen.queryByText(/streak|racha/i)).toBeNull();
  });
});

describe('Edit profile (DQ-SCR-018)', () => {
  it('starts with the saved name and saves what the learner typed', async () => {
    await show(EditProfileScreen);
    const field = screen.getByTestId('profile-edit-name');
    expect(field.props.value).toBe('Ana');
    await fireEvent.changeText(field, 'Ana María');
    await fireEvent.press(screen.getByTestId('profile-edit-save'));
    expect(mockSave).toHaveBeenCalledWith('Ana María');
  });

  it('shows a validation message beside the field', async () => {
    mockEdit = { ...mockEdit, fieldError: 'validation.displayNameTooLong' };
    await show(EditProfileScreen);
    expect(screen.getByText(en('validation.displayNameTooLong'))).toBeTruthy();
  });

  it('confirms a saved change only when the save succeeded', async () => {
    await show(EditProfileScreen);
    expect(screen.queryByTestId('profile-edit-saved')).toBeNull();
    mockEdit = { ...mockEdit, saved: true };
    await show(EditProfileScreen);
    expect(screen.getByText(en('profileEdit.saved'))).toBeTruthy();
  });

  it('reports a failed save with the existing error copy', async () => {
    mockEdit = { ...mockEdit, error: 'NETWORK_UNAVAILABLE' };
    await show(EditProfileScreen);
    expect(screen.getByTestId('profile-edit-error')).toBeTruthy();
    expect(screen.queryByTestId('profile-edit-saved')).toBeNull();
  });

  it('goes back', async () => {
    await show(EditProfileScreen);
    await fireEvent.press(screen.getByTestId('profile-edit-back'));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});

describe('Settings (DQ-SCR-019) and sign-out (DQ-SCR-022)', () => {
  it('signs out at once, with no confirmation, and only once however often it is pressed', async () => {
    await show(SettingsScreen);
    const button = screen.getByTestId('settings-sign-out');
    await fireEvent.press(button);
    await fireEvent.press(button);
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('offers both languages, marks the active one, and saves a change through the profile', async () => {
    await show(SettingsScreen);
    expect(screen.getByText(en('scr002.option.es'))).toBeTruthy();
    expect(screen.getByText(en('scr002.option.en'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('settings-language-es'));
    expect(mockChoose).toHaveBeenCalledWith('es');
  });

  it('reports a failed language save and changes nothing', async () => {
    mockLanguage = { active: 'en', saving: null, error: 'NETWORK_UNAVAILABLE' };
    await show(SettingsScreen);
    expect(screen.getByTestId('settings-language-error')).toBeTruthy();
  });

  it('opens Privacy and terms, labelled with the short navigation label', async () => {
    await show(SettingsScreen);
    expect(screen.getByText('Privacy and terms')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('settings-policies'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/profile/resources');
  });

  it('does not yet offer Help and feedback or Delete account (WP9, WP7)', async () => {
    await show(SettingsScreen);
    expect(screen.queryByText(/feedback|delete/i)).toBeNull();
  });
});

describe('Privacy and terms (DQ-SCR-020)', () => {
  it('says each document is not published yet, and links nothing, while no URL is configured (DQ-STATE-145)', async () => {
    await show(ResourcesScreen);
    expect(screen.getByText('Privacy Policy')).toBeTruthy();
    expect(screen.getByText('Terms of Use')).toBeTruthy();
    expect(screen.getByTestId('resource-privacy-unavailable')).toBeTruthy();
    expect(screen.getByTestId('resource-terms-unavailable')).toBeTruthy();
    expect(screen.getAllByText(en('state.145.policyResourceUnavailable'))).toHaveLength(2);
    expect(screen.queryByTestId('resource-privacy')).toBeNull();
    expect(screen.queryByText('Support')).toBeNull();
  });

  it('opens a configured document outside the app and says so to screen readers (DQ-STATE-144)', async () => {
    mockPolicyEnv = { privacyPolicyUrl: 'https://example.org/privacy', termsUrl: 'https://example.org/terms', supportEmail: null };
    await show(ResourcesScreen);
    const privacy = screen.getByTestId('resource-privacy');
    expect(privacy.props.accessibilityHint).toBe('Opens outside the app');
    await fireEvent.press(privacy);
    await fireEvent.press(screen.getByTestId('resource-terms'));
    expect(mockOpenURL).toHaveBeenNthCalledWith(1, 'https://example.org/privacy');
    expect(mockOpenURL).toHaveBeenNthCalledWith(2, 'https://example.org/terms');
  });

  it('offers Support only once an address is configured, as an email link', async () => {
    mockPolicyEnv = { privacyPolicyUrl: null, termsUrl: null, supportEmail: 'help@example.org' };
    await show(ResourcesScreen);
    await fireEvent.press(screen.getByTestId('resource-support'));
    expect(mockOpenURL).toHaveBeenCalledWith('mailto:help@example.org');
  });

  it('reports a link the device could not open', async () => {
    mockPolicyEnv = { privacyPolicyUrl: 'https://example.org/privacy', termsUrl: null, supportEmail: null };
    mockOpenURL.mockRejectedValueOnce(new Error('no handler'));
    await show(ResourcesScreen);
    await fireEvent.press(screen.getByTestId('resource-privacy'));
    expect(screen.getByTestId('resource-privacy-error')).toBeTruthy();
  });
});
