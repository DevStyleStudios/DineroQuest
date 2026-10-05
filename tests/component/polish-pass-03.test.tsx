/**
 * Polish Pass 03 (`DQ-DEC-021`): the two defects, the correct option without the answer
 * line, the shorter zero-energy state, and one restrained motion per state change.
 *
 * Authority: `POLISH_PASS_03_PROPOSAL.md` sections C and D (criteria 2–7);
 * `POLISH_PASS_03_CHECKPOINTS.md` (approved copy); `DQ-STATE-190`, `DQ-STATE-191`,
 * `DQ-STATE-196`; `09_DESIGN_SYSTEM.md` section 5.1.
 *
 * The reduced-motion preference is replaced with a constant here so each motion can be
 * observed with motion allowed and with it reduced. The same motions with the real
 * preference hook, Reduce Motion turned on mid-session, are in
 * `polish-pass-03-reduce-motion.test.tsx`.
 *
 * NOT DEVICE EVIDENCE: these prove what is drawn and which motion is requested, not how
 * it looks or feels; that is the owner's checklist Part 11 (gates B and C).
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ChoiceRow, CORRECT_BORDER } from '@/components/ChoiceRow';
import { CELEBRATION_SHAPES, CompletionCelebration } from '@/components/CompletionCelebration';
import { EnergyInfoSheet } from '@/components/EnergyInfoSheet';
import { EnergyEmptyState, EnergyRefillBanner } from '@/components/EnergyStates';
import { ProgressBar } from '@/components/ProgressBar';
import { ReviewCard } from '@/components/ReviewCard';
import { TextField } from '@/components/TextField';
import { resolveCopy, type CopyKey } from '@/i18n/copy';
import { resetAnnouncements } from '@/lib/a11y';
import { lessonSize, motion } from '@/theme/tokens';
import { palettes } from '@/theme/tokens';

let mockReducedMotion = false;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReducedMotion }));
jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

const en = (key: CopyKey): string => resolveCopy('en', key);
const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (node: ReactElement): ReactElement => <SafeAreaProvider initialMetrics={METRICS}>{node}</SafeAreaProvider>;

let timing: jest.SpyInstance;
let spring: jest.SpyInstance;

beforeEach(() => {
  jest.useFakeTimers();
  mockReducedMotion = false;
  announced.mockClear();
  resetAnnouncements();
  timing = jest.spyOn(Animated, 'timing');
  spring = jest.spyOn(Animated, 'spring');
});
afterEach(() => {
  timing.mockRestore();
  spring.mockRestore();
  jest.useRealTimers();
});

const timedWith = (duration: number): boolean =>
  timing.mock.calls.some(([, config]) => (config as { duration?: number }).duration === duration);

describe('defects', () => {
  it('T1-1: the progress track is exactly the 16 dp token tall and never grows', async () => {
    await render(<ProgressBar value={0.5} testID="bar" />);
    const track = StyleSheet.flatten(screen.getByTestId('bar', { includeHiddenElements: true }).props.style);
    expect(lessonSize.progressHeight).toBe(16);
    expect(track.height).toBe(lessonSize.progressHeight);
    expect(track.flexGrow).toBeUndefined();
    expect(track.flex).toBeUndefined();
  });

  it('T1-4: the text input sets no line height, which clipped descenders on iOS', async () => {
    await render(wrap(<TextField label="Email" value="qjgpy@example.test" onChangeText={jest.fn()} testID="email" />));
    const input = StyleSheet.flatten(screen.getByTestId('email').props.style);
    expect(input.lineHeight).toBeUndefined();
    expect(input.minHeight).toBeGreaterThanOrEqual(48);
  });
});

describe('the correct option, beyond colour (D3)', () => {
  const row = (result: 'correct' | 'incorrect' | undefined, selected: boolean): ReactElement => (
    <ChoiceRow
      role="radio"
      size="lesson"
      label="Fixed expense"
      selected={selected}
      locked={result !== undefined}
      result={result}
      resultLabel={result === 'correct' && !selected ? en('a11y.optionCorrect') : undefined}
      onPress={jest.fn()}
      testID="option"
    />
  );

  it('carries the ✓, a check tick, and a heavier border, and is named "Correct answer"', async () => {
    await render(row('correct', false));
    const option = screen.getByTestId('option');
    expect(option.props.accessibilityLabel).toBe('Fixed expense. Correct answer');
    expect(screen.getByTestId('option-mark', { includeHiddenElements: true }).props.children).toBe('✓');
    expect(screen.getByTestId('option-correct-tick', { includeHiddenElements: true })).toBeTruthy();
    // Decorative: the name already says it.
    expect(screen.queryByTestId('option-correct-tick')).toBeNull();
    expect(StyleSheet.flatten(option.props.style).borderWidth).toBe(CORRECT_BORDER);
  });

  it.each([
    ['a wrong choice', 'incorrect', true],
    ['an unmarked option', undefined, false],
  ] as const)('%s has no tick and a lighter border', async (_label, result, selected) => {
    await render(row(result, selected));
    expect(screen.queryByTestId('option-correct-tick', { includeHiddenElements: true })).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId('option').props.style).borderWidth).toBeLessThan(CORRECT_BORDER);
  });

  it('the chosen correct option settles over motion.optionSettle; under Reduce Motion it does not', async () => {
    await render(row('correct', true));
    expect(timedWith(motion.optionSettle / 2)).toBe(true);
    timing.mockClear();
    mockReducedMotion = true;
    await render(row('correct', true));
    expect(timing).not.toHaveBeenCalled();
  });

  it('a revealed (not chosen) correct option does not settle', async () => {
    await render(row('correct', false));
    expect(timedWith(motion.optionSettle / 2)).toBe(false);
  });
});

describe('zero energy, shorter (D1, copy checkpoint C1)', () => {
  it.each(['full', 'compact'] as const)('%s: the title, the time line, and nothing about the rules', async (variant) => {
    await render(
      <EnergyEmptyState
        minutesToNext={12}
        intervalElapsed={0.6}
        variant={variant}
        action={variant === 'full' ? { label: en('energy.emptyAction'), onPress: jest.fn(), testID: 'action' } : undefined}
        testID="empty"
      />,
    );
    expect(screen.getByText('Out of Energy for now')).toBeTruthy();
    expect(screen.getByTestId('empty-next').props.children).toBe('You can keep going in 12 min');
    expect(screen.getByTestId('empty-next').props.accessibilityLabel).toBe('You can keep going in 12 minutes');
    expect(screen.queryByText(/30 minutes|progress is saved/)).toBeNull();
    // Title, then the time, then the action.
    const order = screen.getAllByText(/.+/).map((node) => node.props.children);
    expect(order.indexOf('Out of Energy for now')).toBeLessThan(order.indexOf('You can keep going in 12 min'));
    if (variant === 'full') expect(order.indexOf('You can keep going in 12 min')).toBeLessThan(order.indexOf(en('energy.emptyAction')));
    expect(announced).toHaveBeenCalledWith('Out of Energy for now. You can keep going in 12 minutes.');
  });

  it('when the minutes are not known: the title alone, announced alone', async () => {
    await render(<EnergyEmptyState minutesToNext={null} intervalElapsed={null} testID="empty" />);
    expect(screen.queryByTestId('empty-next')).toBeNull();
    expect(announced).toHaveBeenCalledWith('Out of Energy for now');
  });

  it('the minutes changing does not announce again', async () => {
    const view = await render(<EnergyEmptyState minutesToNext={12} intervalElapsed={0.6} testID="empty" />);
    await view.rerender(<EnergyEmptyState minutesToNext={11} intervalElapsed={0.63} testID="empty" />);
    expect(announced).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('empty-next').props.children).toBe('You can keep going in 11 min');
  });

  it('the explainer now says how energy refills and that progress is saved', async () => {
    await render(wrap(<EnergyInfoSheet visible balance={0} max={25} minutesToNext={12} onClose={jest.fn()} testID="info" />));
    expect(screen.getByText(en('energyInfo.point3'))).toBeTruthy();
    expect(screen.getByText('Your progress is saved while it recharges.')).toBeTruthy();
  });
});

describe('motion at the four state changes (P3-4): restrained, from tokens, none under Reduce Motion', () => {
  it('every new token is 600 ms or less', () => {
    for (const key of ['optionSettle', 'progressSweep', 'bannerEnter', 'celebrate', 'reviewStagger'] as const) {
      expect(motion[key]).toBeGreaterThan(0);
      expect(motion[key]).toBeLessThanOrEqual(600);
    }
  });

  it('progress: a sweep when the fill grows, in the review colour during review; none when it does not grow', async () => {
    const view = await render(<ProgressBar value={1 / 3} reviewing testID="bar" />);
    timing.mockClear();
    await view.rerender(<ProgressBar value={2 / 3} reviewing testID="bar" />);
    expect(timedWith(motion.progressSweep)).toBe(true);
    const sweep = StyleSheet.flatten(screen.getByTestId('bar-sweep', { includeHiddenElements: true }).props.style);
    expect(sweep.backgroundColor).toBe(palettes.light.reviewAccent);
    timing.mockClear();
    await view.rerender(<ProgressBar value={2 / 3} reviewing testID="bar" />);
    expect(timedWith(motion.progressSweep)).toBe(false);
  });

  it('progress under Reduce Motion: the fill is set, nothing is timed', async () => {
    mockReducedMotion = true;
    const view = await render(<ProgressBar value={1 / 3} testID="bar" />);
    await view.rerender(<ProgressBar value={2 / 3} testID="bar" />);
    expect(timing).not.toHaveBeenCalled();
  });

  it('energy back: the banner rises over motion.bannerEnter, then the bolt pops', async () => {
    await render(<EnergyRefillBanner testID="banner" />);
    expect(timedWith(motion.bannerEnter)).toBe(true);
    expect(spring).toHaveBeenCalled();
    expect(screen.getByText(en('energy.refilledMessage'))).toBeTruthy();
  });

  it('entering Review: the words follow the mark by motion.reviewStagger', async () => {
    const delay = jest.spyOn(Animated, 'delay');
    await render(<ReviewCard testID="review" />);
    expect(delay).toHaveBeenCalledWith(motion.reviewStagger);
    expect(timedWith(motion.reviewEnter)).toBe(true);
    delay.mockRestore();
  });

  it('completion: the shapes spread over motion.celebrate; decorative and replaceable', async () => {
    await render(<CompletionCelebration size={184} testID="celebration" />);
    expect(timedWith(motion.celebrate)).toBe(true);
    // Hidden from assistive technology: the title says the lesson is complete.
    expect(screen.queryByTestId('celebration')).toBeNull();
    const layer = screen.getByTestId('celebration', { includeHiddenElements: true });
    expect(layer.props.accessibilityElementsHidden).toBe(true);
    expect(CELEBRATION_SHAPES).toBeGreaterThan(0);
    // No text, no character: shapes only.
    expect(screen.queryByText(/.+/, { includeHiddenElements: true })).toBeNull();
  });

  it.each([
    ['energy back', () => <EnergyRefillBanner testID="x" />],
    ['entering Review', () => <ReviewCard testID="x" />],
    ['completion', () => <CompletionCelebration size={184} testID="x" />],
  ])('%s under Reduce Motion: nothing timed or sprung, and the end state shown', async (_label, make) => {
    mockReducedMotion = true;
    await render(make());
    expect(timing).not.toHaveBeenCalled();
    expect(spring).not.toHaveBeenCalled();
  });

  it('completion under Reduce Motion: every shape is at rest, fully shown', async () => {
    mockReducedMotion = true;
    await render(<CompletionCelebration size={184} testID="celebration" />);
    const layer = screen.getByTestId('celebration', { includeHiddenElements: true });
    const shapes = layer.children.filter((node) => typeof node !== 'string');
    expect(shapes).toHaveLength(CELEBRATION_SHAPES);
    for (const shape of shapes) {
      const style = StyleSheet.flatten(typeof shape === 'string' ? undefined : shape.props.style);
      expect(style.opacity).toBe(1);
      expect(style.transform).toEqual(expect.arrayContaining([{ scale: 1 }]));
    }
  });

  it('nothing waits: an action under a moving state works at once', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <EnergyRefillBanner action={{ label: en('energy.refilledAction'), onPress, testID: 'go' }} testID="banner" />
        <Text>after</Text>
      </>,
    );
    await fireEvent.press(screen.getByTestId('go'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
