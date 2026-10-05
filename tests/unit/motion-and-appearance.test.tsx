/**
 * Reduced motion and the navigator's appearance.
 *
 * Authority: `DQ-STATE-190` (reduced motion: "Static or minimal transitions with
 * equivalent semantic confirmation"; prohibited: "Blocking navigation behind an
 * animation"), `DQ-STATE-192` (dark mode); `09_DESIGN_SYSTEM.md` sections 2.1 and 5.
 *
 * Proves the options every stack navigator receives and the colours the navigator is
 * given. It is not device evidence of motion or appearance (`11_TEST_STRATEGY.md`
 * section 2.1).
 */

import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo, AppState } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { stackScreenOptions } from '@/hooks/useStackScreenOptions';
import { navigationTheme } from '@/theme/navigationTheme';
import { palettes } from '@/theme/tokens';

describe('reduced motion (DQ-STATE-190)', () => {
  it('turns every stack transition off when the system asks, and on otherwise', () => {
    expect(stackScreenOptions(true, '#171715').animation).toBe('none');
    expect(stackScreenOptions(false, '#171715').animation).toBe('default');
  });

  it('paints the scene background with the canvas token', () => {
    expect(stackScreenOptions(false, palettes.dark.surfaceCanvas).contentStyle).toEqual({
      backgroundColor: palettes.dark.surfaceCanvas,
    });
  });

  it('follows the system preference, including a change while running', async () => {
    const isEnabled = AccessibilityInfo.isReduceMotionEnabled as jest.Mock;
    isEnabled.mockResolvedValueOnce(true);
    let listener: ((value: boolean) => void) | null = null;
    const add = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((_event: string, handler: (value: boolean) => void) => {
      listener = handler;
      return { remove: jest.fn() };
    }) as never);

    const { result } = await renderHook(() => useReducedMotion());
    await waitFor(() => expect(result.current).toBe(true));

    await act(async () => listener?.(false));
    expect(result.current).toBe(false);
    add.mockRestore();
  });

  it('reads the preference again when the app becomes active, even if no change event arrived (10.13)', async () => {
    const isEnabled = AccessibilityInfo.isReduceMotionEnabled as jest.Mock;
    let system = false;
    isEnabled.mockImplementation(async () => system);
    let onAppState: ((next: string) => void) | null = null;
    const remove = jest.fn();
    // A change event that never arrives: the case the iPhone showed.
    const add = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((() => ({ remove: jest.fn() })) as never);
    const appState = jest.spyOn(AppState, 'addEventListener').mockImplementation(((_event: string, handler: (next: string) => void) => {
      onAppState = handler;
      return { remove };
    }) as never);

    const { result, unmount } = await renderHook(() => useReducedMotion());
    await waitFor(() => expect(isEnabled).toHaveBeenCalledTimes(1));
    expect(result.current).toBe(false);

    system = true;
    await act(async () => onAppState?.('background'));
    expect(result.current).toBe(false);
    await act(async () => onAppState?.('active'));
    expect(result.current).toBe(true);

    await unmount();
    expect(remove).toHaveBeenCalled();
    appState.mockRestore();
    add.mockRestore();
    isEnabled.mockReset();
  });
});

describe('navigator appearance (DQ-STATE-192)', () => {
  it.each(['light', 'dark'] as const)('%s: every navigator colour role is a design token', (scheme) => {
    const theme = navigationTheme(scheme, palettes[scheme]);
    const p = palettes[scheme];
    expect(theme.dark).toBe(scheme === 'dark');
    expect(theme.colors).toEqual(
      expect.objectContaining({
        primary: p.actionPrimary,
        background: p.surfaceCanvas,
        card: p.surfaceCanvas,
        text: p.textPrimary,
        border: p.borderDefault,
        notification: p.feedbackError,
      }),
    );
  });
});
