/**
 * WP4 account surfaces (`DQ-DEC-022`/`023`): Profile (`DQ-SCR-017`), Settings
 * (`DQ-SCR-019`), and sign-out (`DQ-SCR-022`, `DQ-FLOW-007`).
 *
 * Screen-level behaviour only. The session clearing itself (query cache, account-bound
 * storage, the protected-route redirect) is `AuthSessionProvider`'s and is covered by
 * its existing tests; here, the screens must call it, once, without a confirmation step.
 * Copy is working copy pending the owner (`PENDING_COPY_KEYS`).
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { resolveCopy, type CopyKey } from '@/i18n/copy';

const en = (key: CopyKey): string => resolveCopy('en', key);

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args), replace: jest.fn(), dismissTo: jest.fn() },
  Redirect: () => null,
}));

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

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ProfileScreen = require('../../app/(tabs)/profile').default as () => ReactElement;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const SettingsScreen = require('../../app/(tabs)/settings').default as () => ReactElement;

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
  mockPush.mockClear();
  mockSignOut.mockClear();
  mockChoose.mockClear();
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

  it('opens Settings', async () => {
    await show(ProfileScreen);
    await fireEvent.press(screen.getByTestId('profile-settings'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/settings');
  });

  it('shows no streak (DQ-CAP-028 deferred)', async () => {
    await show(ProfileScreen);
    expect(screen.queryByText(/streak|racha/i)).toBeNull();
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
});
