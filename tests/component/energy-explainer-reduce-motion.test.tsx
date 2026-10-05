/**
 * The energy explainer under Reduce Motion (Part 10 iPhone QA, 10.13: FAIL at `721f76a`).
 *
 * Authority: `DQ-STATE-190`; `09_DESIGN_SYSTEM.md` section 5; `DEVICE_QA_CHECKLIST.md`
 * row 10.13 ("Both sheets appear and go without sliding; the dim appears at once").
 *
 * On the iPhone the "Why?" sheet obeyed Reduce Motion and the chip's explainer did not.
 * Both are the same `BottomSheet`; the difference is that the chip stays mounted for the
 * whole session and read the preference before it was turned on, while the "Why?" sheet
 * is mounted afresh. The other suites replace the preference hook with a constant, so
 * they could not see this; here the real hook runs against the platform's answers, and
 * no change event is ever delivered — the case the device showed.
 *
 * NOT DEVICE EVIDENCE: this proves which motion is requested, not how it looks. 10.13 is
 * rechecked on the iPhone.
 */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, AppState, StyleSheet, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SCRIM_OPACITY } from '@/components/BottomSheet';
import { EnergyChip } from '@/components/EnergyChip';
import { resolveCopy, type CopyKey } from '@/i18n/copy';
import { motion } from '@/theme/tokens';

jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

const en = (key: CopyKey): string => resolveCopy('en', key);
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const isEnabled = AccessibilityInfo.isReduceMotionEnabled as jest.Mock;

let systemReduceMotion = false;
let appStateListeners: ((next: AppStateStatus) => void)[] = [];

function chip(): ReactElement {
  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <EnergyChip balance={17} max={25} serverNow="t1" minutesToNext={12} testID="chip" />
    </SafeAreaProvider>
  );
}

/** The learner leaves the app, changes Reduce Motion in Settings, and comes back. */
async function changeInSettings(value: boolean): Promise<void> {
  systemReduceMotion = value;
  await act(async () => {
    for (const listener of appStateListeners) listener('background');
    for (const listener of appStateListeners) listener('active');
  });
}

async function openExplainer(): Promise<jest.SpyInstance> {
  const timing = jest.spyOn(Animated, 'timing');
  await fireEvent.press(screen.getByTestId('chip'));
  return timing;
}

function expectFullyOpenAtOnce(): void {
  const scrim = StyleSheet.flatten(screen.getByTestId('chip-info-scrim', { includeHiddenElements: true }).props.style);
  expect(scrim.opacity).toBe(SCRIM_OPACITY);
  const body = StyleSheet.flatten(screen.getByTestId('chip-info').props.style);
  expect(body.transform).toEqual([{ translateY: 0 }]);
}

function expectNoInformationLost(): void {
  expect(screen.getByText(en('energyInfo.title'))).toBeTruthy();
  for (const key of ['energyInfo.point1', 'energyInfo.point2', 'energyInfo.point3', 'energyInfo.point4'] as const) {
    expect(screen.getByText(en(key))).toBeTruthy();
  }
  expect(screen.getByTestId('chip-info-close')).toBeTruthy();
}

let appStateSpy: jest.SpyInstance;

beforeEach(() => {
  systemReduceMotion = false;
  appStateListeners = [];
  // The platform answers with the current setting; no change event is ever delivered.
  isEnabled.mockImplementation(async () => systemReduceMotion);
  appStateSpy = jest.spyOn(AppState, 'addEventListener').mockImplementation(((_event: string, listener: (next: AppStateStatus) => void) => {
    appStateListeners.push(listener);
    return {
      remove: () => {
        appStateListeners = appStateListeners.filter((l) => l !== listener);
      },
    };
  }) as never);
});

afterEach(() => {
  appStateSpy.mockRestore();
  isEnabled.mockReset();
  jest.restoreAllMocks();
});

describe('energy explainer: Reduce Motion turned on while the chip is mounted (10.13)', () => {
  it('opens with no slide and the scrim at once, and loses nothing', async () => {
    await render(chip());
    await waitFor(() => expect(isEnabled).toHaveBeenCalled());

    await changeInSettings(true);
    const timing = await openExplainer();

    expect(timing).not.toHaveBeenCalled();
    expectFullyOpenAtOnce();
    expectNoInformationLost();
  });

  it('closes without motion too', async () => {
    await render(chip());
    await changeInSettings(true);
    await openExplainer();

    const timing = jest.spyOn(Animated, 'timing');
    await fireEvent.press(screen.getByTestId('chip-info-close'));
    expect(timing).not.toHaveBeenCalled();
    expect(screen.queryByText(en('energyInfo.title'))).toBeNull();
  });
});

describe('energy explainer with motion allowed: unchanged', () => {
  it('slides in over motion.sheetEnter, as before', async () => {
    await render(chip());
    await waitFor(() => expect(isEnabled).toHaveBeenCalled());

    const timing = await openExplainer();
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: motion.sheetEnter }));
    expectNoInformationLost();
  });

  it('slides again once Reduce Motion is turned back off', async () => {
    systemReduceMotion = true;
    await render(chip());
    await waitFor(() => expect(isEnabled).toHaveBeenCalled());

    await changeInSettings(false);
    const timing = await openExplainer();
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: motion.sheetEnter }));
  });
});
