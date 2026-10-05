/**
 * Polish Pass 03 motion under Reduce Motion turned on mid-session, with the real
 * preference hook (`DQ-DEC-021`; `POLISH_PASS_03_PROPOSAL.md` criterion 4).
 *
 * The pattern of `energy-explainer-reduce-motion.test.tsx` (`cda0331`, Part 10 10.13):
 * the platform answers with the current setting and no change event is ever delivered.
 * The app is open with motion allowed; the learner leaves, turns Reduce Motion on in
 * Settings, and comes back. Every new motion must then request no timing at all — those
 * that move as they appear (the banner, the review introduction, the celebration) and
 * those that move on a change (the progress sweep, the option settling).
 *
 * NOT DEVICE EVIDENCE: this proves which motion is requested, not how it looks.
 */

import { act, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, AppState, type AppStateStatus } from 'react-native';

import { ChoiceRow } from '@/components/ChoiceRow';
import { CompletionCelebration } from '@/components/CompletionCelebration';
import { EnergyRefillBanner } from '@/components/EnergyStates';
import { ProgressBar } from '@/components/ProgressBar';
import { ReviewCard } from '@/components/ReviewCard';
import { resetReducedMotionForTests } from '@/hooks/useReducedMotion';

jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

const isEnabled = AccessibilityInfo.isReduceMotionEnabled as jest.Mock;
let systemReduceMotion = false;
let appStateListeners: ((next: AppStateStatus) => void)[] = [];
let appStateSpy: jest.SpyInstance;

beforeEach(() => {
  resetReducedMotionForTests();
  systemReduceMotion = false;
  appStateListeners = [];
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

async function changeInSettings(value: boolean): Promise<void> {
  systemReduceMotion = value;
  await act(async () => {
    for (const listener of appStateListeners) listener('background');
    for (const listener of appStateListeners) listener('active');
  });
}

/** The app is open with motion allowed: something on screen has asked the platform. */
async function appOpen(node: ReactElement): Promise<{ rerender: (next: ReactElement) => Promise<void> }> {
  const view = await render(node);
  await waitFor(() => expect(isEnabled).toHaveBeenCalled());
  return { rerender: async (next) => view.rerender(next) };
}

function spyOnMotion(): { timing: jest.SpyInstance; spring: jest.SpyInstance } {
  return { timing: jest.spyOn(Animated, 'timing'), spring: jest.spyOn(Animated, 'spring') };
}

describe('Reduce Motion turned on mid-session: no new motion is timed', () => {
  it.each([
    ['energy back', () => <EnergyRefillBanner testID="x" />],
    ['entering Review', () => <ReviewCard testID="x" />],
    ['completion', () => <CompletionCelebration size={184} testID="x" />],
  ])('%s, appearing after the change', async (_label, make) => {
    const app = await appOpen(<ProgressBar value={0} testID="bar" />);
    await changeInSettings(true);
    const { timing, spring } = spyOnMotion();
    await app.rerender(
      <>
        <ProgressBar value={0} testID="bar" />
        {make()}
      </>,
    );
    expect(timing).not.toHaveBeenCalled();
    expect(spring).not.toHaveBeenCalled();
  });

  it('the progress sweep, on a bar mounted before the change', async () => {
    const app = await appOpen(<ProgressBar value={1 / 3} testID="bar" />);
    await changeInSettings(true);
    const { timing } = spyOnMotion();
    await app.rerender(<ProgressBar value={2 / 3} testID="bar" />);
    expect(timing).not.toHaveBeenCalled();
  });

  it('the chosen option settling, on a row mounted before the change', async () => {
    const row = (result?: 'correct'): ReactElement => (
      <ChoiceRow role="radio" size="lesson" label="A" selected locked={result !== undefined} result={result} onPress={jest.fn()} />
    );
    const app = await appOpen(row());
    await changeInSettings(true);
    const { timing } = spyOnMotion();
    await app.rerender(row('correct'));
    expect(timing).not.toHaveBeenCalled();
  });

  it('and with motion allowed again, they move as before', async () => {
    systemReduceMotion = true;
    const app = await appOpen(<ProgressBar value={1 / 3} testID="bar" />);
    await changeInSettings(false);
    const { timing } = spyOnMotion();
    await app.rerender(
      <>
        <ProgressBar value={2 / 3} testID="bar" />
        <CompletionCelebration size={184} testID="x" />
      </>,
    );
    expect(timing).toHaveBeenCalled();
  });
});
