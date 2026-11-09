/**
 * `useEditDisplayName` and `validateDisplayName` (`DQ-FLOW-016`, `DQ-SCR-018`): the
 * registration rules apply, nothing invalid reaches the server, and only a confirmed save
 * refreshes the profile and reports success.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { errorFor, fail, ok } from '@/lib/errors';
import { MAX_DISPLAY_NAME_LENGTH, validateDisplayName } from '@/validation/account';

const mockUpdate = jest.fn();
jest.mock('@/services/profile', () => ({ updateOwnDisplayName: (...a: unknown[]) => mockUpdate(...a) }));

jest.mock('@/features/auth/AuthSessionProvider', () => ({
  useAuthSession: () => ({ status: { kind: 'authenticated', userId: 'user-a' } }),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { useEditDisplayName } = require('@/features/account/useEditDisplayName') as typeof import('@/features/account/useEditDisplayName');

let queryClient: QueryClient;
function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  mockUpdate.mockReset();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

describe('validateDisplayName', () => {
  it('trims and accepts a name within the registration limits', () => {
    expect(validateDisplayName('  Ana  ')).toEqual({ valid: true, value: 'Ana' });
  });

  it('rejects an empty or spaces-only name as required', () => {
    expect(validateDisplayName('   ')).toEqual({ valid: false, errors: [{ field: 'displayName', messageKey: 'validation.required' }] });
  });

  it('rejects a name over the limit', () => {
    const result = validateDisplayName('a'.repeat(MAX_DISPLAY_NAME_LENGTH + 1));
    expect(result).toEqual({ valid: false, errors: [{ field: 'displayName', messageKey: 'validation.displayNameTooLong' }] });
  });
});

describe('useEditDisplayName', () => {
  it('saves the trimmed name, refreshes the profile, then reports success', async () => {
    mockUpdate.mockResolvedValue(ok(null));
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const { result } = await renderHook(() => useEditDisplayName(), { wrapper });
    await act(async () => result.current.save('  Ana María '));
    expect(mockUpdate).toHaveBeenCalledWith('user-a', 'Ana María');
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['profile', 'user-a'] });
    expect(result.current.saved).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('never sends an invalid name, and reports the field error', async () => {
    const { result } = await renderHook(() => useEditDisplayName(), { wrapper });
    await act(async () => result.current.save(''));
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(result.current.fieldError).toBe('validation.required');
    expect(result.current.saved).toBe(false);
  });

  it('reports a failed save and does not claim success or refresh', async () => {
    mockUpdate.mockResolvedValue(fail(errorFor('NETWORK_UNAVAILABLE')));
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const { result } = await renderHook(() => useEditDisplayName(), { wrapper });
    await act(async () => result.current.save('Ana'));
    expect(result.current.error).toBe('NETWORK_UNAVAILABLE');
    expect(result.current.saved).toBe(false);
    expect(invalidate).not.toHaveBeenCalled();
  });

  it('clears a previous outcome on reset', async () => {
    mockUpdate.mockResolvedValue(ok(null));
    const { result } = await renderHook(() => useEditDisplayName(), { wrapper });
    await act(async () => result.current.save('Ana'));
    await act(async () => result.current.reset());
    expect(result.current.saved).toBe(false);
  });
});
