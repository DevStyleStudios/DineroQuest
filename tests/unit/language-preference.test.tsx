/**
 * `useLanguagePreference` (`DQ-FLOW-016`): the profile row is authoritative, so a language
 * change is saved there first and applied locally only after the save succeeds.
 */
import { act, renderHook } from '@testing-library/react-native';

import { errorFor, fail, ok } from '@/lib/errors';

const mockUpdate = jest.fn();
jest.mock('@/services/profile', () => ({ updateOwnLanguage: (...a: unknown[]) => mockUpdate(...a) }));

const mockAdopt = jest.fn(async () => undefined);
jest.mock('@/i18n/LanguageProvider', () => ({ useLanguage: () => ({ active: 'en', adoptAccountLanguage: mockAdopt }) }));

jest.mock('@/features/auth/AuthSessionProvider', () => ({
  useAuthSession: () => ({ status: { kind: 'authenticated', userId: 'user-a' } }),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { useLanguagePreference } = require('@/features/account/useLanguagePreference') as typeof import('@/features/account/useLanguagePreference');

beforeEach(() => {
  mockUpdate.mockReset();
  mockAdopt.mockClear();
});

it('saves to the profile, then applies the language locally', async () => {
  mockUpdate.mockResolvedValue(ok(null));
  const { result } = await renderHook(() => useLanguagePreference());
  await act(async () => result.current.choose('es'));
  expect(mockUpdate).toHaveBeenCalledWith('user-a', 'es');
  expect(mockAdopt).toHaveBeenCalledWith('es');
  expect(result.current.error).toBeNull();
});

it('changes nothing locally when the save fails, and reports why', async () => {
  mockUpdate.mockResolvedValue(fail(errorFor('NETWORK_UNAVAILABLE')));
  const { result } = await renderHook(() => useLanguagePreference());
  await act(async () => result.current.choose('es'));
  expect(mockAdopt).not.toHaveBeenCalled();
  expect(result.current.error).toBe('NETWORK_UNAVAILABLE');
});

it('does nothing for the language already active', async () => {
  const { result } = await renderHook(() => useLanguagePreference());
  await act(async () => result.current.choose('en'));
  expect(mockUpdate).not.toHaveBeenCalled();
});
