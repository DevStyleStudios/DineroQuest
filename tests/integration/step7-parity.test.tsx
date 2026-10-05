/**
 * Step 7 Duolingo-parity treatments, rendered on the real lesson screens.
 *
 * Authority: `DQ-DEC-012`; `DUOLINGO_PARITY_GAP_ANALYSIS.md` gaps P-05–P-08, P-11–P-13,
 * P-15, P-16, P-22; `10_DESIGN_HANDOFF.md` `DQ-SCR-012` ("Fixed result/continue
 * action") and `DQ-SCR-013`; `DQ-FLOW-010`, `DQ-FLOW-011`; `09_DESIGN_SYSTEM.md`
 * section 5 (haptics supplement only; reduced motion); `DQ-STATE-186`, `190`.
 *
 * The surroundings are replaced as in `step6-screens.test.tsx`: each test sets one
 * lesson state and checks what the screen renders, locks, announces, and plays.
 * `expo-haptics` and the reduced-motion preference are replaced so that the haptic and
 * the motion decisions are observable.
 *
 * NOT DEVICE EVIDENCE. Whether a haptic is felt, or a motion looks right, is for
 * `DEVICE_QA_CHECKLIST.md` Part 7.
 */

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CORRECT_BORDER } from '@/components/ChoiceRow';
import { fillCopy, resolveCopy, type CopyKey } from '@/i18n/copy';
import { resetAnnouncements } from '@/lib/a11y';
import { initialLessonState, type LastResult, type LessonState } from '@/features/attempt/lessonState';
import type { LessonContent } from '@/services/lessons';

let mockLessonState: LessonState = initialLessonState;
let mockReducedMotion = true;
const mockActions = {
  loadContent: jest.fn(async () => undefined),
  start: jest.fn(async () => null),
  select: jest.fn(),
  submit: jest.fn(async () => null),
  reconcileAnswer: jest.fn(async () => null),
  continueAfterFeedback: jest.fn(async () => null),
  complete: jest.fn(async () => null),
  reconcileCompletion: jest.fn(async () => null),
  retry: jest.fn(async () => null),
};

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => undefined),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), dismissTo: jest.fn(), push: jest.fn() },
  Redirect: () => null,
  useLocalSearchParams: () => ({}),
}));
jest.mock('@/hooks/useConnectivity', () => ({ useConnectivity: () => ({ isOffline: false }) }));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReducedMotion }));
jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));
jest.mock('@/features/attempt/LessonSessionProvider', () => ({
  useLessonSession: () => ({ lessonId: 'budgeting-101', userId: 'user-a', state: mockLessonState, actions: mockActions }),
}));
jest.mock('@/hooks/useEnergy', () => ({
  useEnergy: () => ({
    energy: { balance: 25, max: 25, nextRefillAt: null, serverNow: '2026-10-01T12:00:00Z' },
    blocked: false,
    minutesToNext: null,
    refilled: false,
    refresh: jest.fn(),
  }),
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const LessonQuestionScreen = require('../../app/lesson/[id]/question').default as () => ReactElement;
const LessonCompleteScreen = require('../../app/lesson/[id]/complete').default as () => ReactElement;
const haptics = require('expo-haptics') as { notificationAsync: jest.Mock };
/* eslint-enable @typescript-eslint/no-require-imports */

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

async function show(Screen: () => ReactElement): Promise<{ rerender: () => Promise<void> }> {
  const tree = (): ReactElement => (
    <SafeAreaProvider initialMetrics={METRICS}>
      <Screen />
    </SafeAreaProvider>
  );
  const view = await render(tree());
  return { rerender: async () => view.rerender(tree()) };
}

const en = (key: CopyKey): string => resolveCopy('en', key);
const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
// The shared native-method mocks behind every host view; a test sets where views sit.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nativeMethods = require('@react-native/jest-preset/jest/MockNativeMethods').default as { measureLayout: jest.Mock };

const CONTENT: LessonContent = {
  lessonId: 'budgeting-101',
  unitId: 'budgeting',
  title: 'Your first budget',
  description: 'What a budget is.',
  estimatedMinutes: 5,
  contentVersion: 2,
  totalQuestions: 3,
  language: 'en',
  questions: [
    { id: 'q1', orderIndex: 0, prompt: 'First prompt?', options: ['A', 'B', 'C'] },
    { id: 'q2', orderIndex: 1, prompt: 'Second prompt?', options: ['A', 'B', 'C'] },
    { id: 'q3', orderIndex: 2, prompt: 'Third prompt?', options: ['A', 'B', 'C'] },
  ],
};

const ACTIVE: LessonState = {
  ...initialLessonState,
  content: CONTENT,
  contentStatus: 'ready',
  attempt: { attemptId: 'attempt-1', contentVersion: 2, language: 'en', totalQuestions: 3 },
};

function answered(isCorrect: boolean, questionId = 'q1', correctOptionIndex: number | null = 2): LastResult {
  return {
    questionId,
    isCorrect,
    explanation: 'Because budgets plan spending.',
    attemptEnded: false,
    correctAnswers: isCorrect ? 1 : 0,
    totalQuestions: 3,
    isFinalQuestion: false,
    alreadyAccepted: false,
    correctOptionIndex,
    round: 1,
    next: { questionId: 'q2', round: 1 },
    energy: { balance: 24, max: 25, nextRefillAt: null, serverNow: '2026-10-01T12:00:00Z' },
  };
}

function fillWidth(): unknown {
  return StyleSheet.flatten(screen.getByTestId('question-progress-bar-fill', { includeHiddenElements: true }).props.style)
    .width;
}

beforeEach(() => {
  mockLessonState = initialLessonState;
  mockReducedMotion = true;
  haptics.notificationAsync.mockClear();
  resetAnnouncements();
});

describe('question header (P-05, P-12)', () => {
  it('the exit is a ✕ control labelled "Leave lesson", first in the header, with a 48 pt floor', async () => {
    mockLessonState = ACTIVE;
    await show(LessonQuestionScreen);
    const header = screen.getByTestId('screen-header-content');
    const exit = within(header).getByTestId('question-exit');
    expect(exit.props.accessibilityLabel).toBe(en('scr013.leave'));
    expect(exit.props.accessibilityRole).toBe('button');
    expect(within(header).getAllByRole('button')[0]).toBe(exit);
    const style = StyleSheet.flatten(exit.props.style);
    expect(style.minWidth).toBeGreaterThanOrEqual(48);
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
    // The glyph itself is hidden; the label speaks for it.
    expect(within(header).queryByText('✕')).toBeNull();
  });

  it('the counter stays as text with its label; the bar is hidden from assistive technology', async () => {
    mockLessonState = ACTIVE;
    await show(LessonQuestionScreen);
    expect(screen.getByLabelText('Lesson progress: 1 of 3')).toBeTruthy();
    expect(screen.queryByTestId('question-progress-bar')).toBeNull();
    expect(screen.getByTestId('question-progress-bar', { includeHiddenElements: true })).toBeTruthy();
  });

  it.each([
    ['before any answer', ACTIVE, '0%'],
    ['while the first result is shown', { ...ACTIVE, selectedOptionIndex: 0, correctAnswers: 1, lastResult: answered(true) }, '33.33333333333333%'],
    ['on the second question', { ...ACTIVE, currentQuestionIndex: 1, answeredQuestionIds: ['q1'], correctAnswers: 1 }, '33.33333333333333%'],
    [
      'while the second result is shown',
      {
        ...ACTIVE,
        currentQuestionIndex: 1,
        answeredQuestionIds: ['q1'],
        correctAnswers: 2,
        selectedOptionIndex: 0,
        lastResult: answered(true, 'q2'),
      },
      '66.66666666666666%',
    ],
    // DQ-DEC-015: a missed question fills its share only when it is answered correctly.
    ['after a mistake', { ...ACTIVE, selectedOptionIndex: 0, correctAnswers: 0, lastResult: answered(false) }, '0%'],
  ])('the bar fills by questions answered correctly: %s', async (_name, state, width) => {
    mockLessonState = state as LessonState;
    await show(LessonQuestionScreen);
    expect(fillWidth()).toBe(width);
  });
});

describe('feedback panel (P-07, P-08, P-11)', () => {
  it('the result heading and Continue are one panel in the fixed footer, result first', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false) };
    await show(LessonQuestionScreen);
    const footer = screen.getByTestId('screen-footer-content');
    const panel = within(footer).getByTestId('question-feedback-panel');
    expect(within(panel).getByTestId('question-result')).toBeTruthy();
    expect(within(panel).getByTestId('question-continue')).toBeTruthy();
    const texts = within(footer).getAllByText(/.+/).map((node) => node.props.children);
    expect(texts.indexOf(en('scr012.incorrect'))).toBeLessThan(texts.indexOf(en('scr012.continue')));
  });

  // Polish Pass 02 (`DQ-DEC-020`): the explanation is not in the body or the panel by
  // default. It opens over the lesson from the panel's "Why?" control, so the panel
  // keeps its size and Continue stays in view.
  it.each([true, false])(
    'correct=%s: the explanation appears only after "Why?", and the panel keeps the result and Continue',
    async (correct) => {
      mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(correct) };
      await show(LessonQuestionScreen);
      expect(screen.queryByTestId('question-explanation', { includeHiddenElements: true })).toBeNull();
      expect(screen.queryByText('Because budgets plan spending.', { includeHiddenElements: true })).toBeNull();
      const footer = screen.getByTestId('screen-footer-content');
      expect(within(footer).getByTestId('question-details')).toBeTruthy();
      expect(within(footer).getByTestId('question-continue')).toBeTruthy();

      await fireEvent.press(screen.getByTestId('question-details'));
      expect(screen.getByTestId('question-details-explanation').props.children).toBe('Because budgets plan spending.');
      await fireEvent.press(screen.getByTestId('question-details-close'));
      expect(screen.queryByText('Because budgets plan spending.', { includeHiddenElements: true })).toBeNull();
    },
  );

  // `DQ-DEC-021` D3 (Polish Pass 03): no visible correct-answer line at any size. The
  // revealed option shows the answer on screen without relying on colour, and the
  // announcement still says it.
  it('after a miss the correct answer is on its option, not a line in the panel; it is still announced', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false) };
    await show(LessonQuestionScreen);
    const footer = screen.getByTestId('screen-footer-content');
    expect(within(footer).queryByText(/Correct answer/)).toBeNull();
    const option = screen.getByTestId('question-option-2');
    expect(option.props.accessibilityLabel).toBe(`C. ${en('a11y.optionCorrect')}`);
    expect(screen.getByTestId('question-option-2-mark', { includeHiddenElements: true }).props.children).toBe('✓');
    expect(screen.getByTestId('question-option-2-correct-tick', { includeHiddenElements: true })).toBeTruthy();
    expect(StyleSheet.flatten(option.props.style).borderWidth).toBe(CORRECT_BORDER);
    // The chosen, wrong option has neither the tick nor the heavier border.
    expect(screen.queryByTestId('question-option-1-correct-tick', { includeHiddenElements: true })).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId('question-option-1').props.style).borderWidth).toBeLessThan(CORRECT_BORDER);
    expect(announced).toHaveBeenCalledWith(fillCopy(en('a11y.resultIncorrect'), { answer: 'C' }));
  });

  // The reveal after a result scrolls toward the end — the result is inline at the
  // largest sizes (`DQ-DEC-010`) — but never past the chosen or the correct option, so the
  // correct answer stays on screen. The same rule at every size.
  it('when a result arrives the body is revealed once, keeping the chosen and correct options in view', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => undefined);
    const scrollToEnd = jest.spyOn(ScrollView.prototype, 'scrollToEnd').mockImplementation(() => undefined);
    const raf = jest.spyOn(global, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    // Where each option sits in the body: the chosen B at 300, the correct C at 420.
    const tops: Record<string, number> = { 'question-option-1': 300, 'question-option-2': 420 };
    nativeMethods.measureLayout.mockImplementation(function (
      this: { props: { testID?: string } },
      _relativeTo: unknown,
      onSuccess: (x: number, y: number, width: number, height: number) => void,
    ) {
      onSuccess(0, tops[this.props.testID ?? ''] ?? 0, 0, 0);
    });
    try {
      mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
      const view = await show(LessonQuestionScreen);
      const scroll = screen.getByTestId('screen-scroll');
      await fireEvent(scroll, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 400 } } });
      expect(scrollTo).not.toHaveBeenCalled();

      mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false) };
      await view.rerender();
      // The content grows to 1200: the end would be 800, past the chosen option.
      await fireEvent(scroll, 'contentSizeChange', 390, 1200);
      const last = scrollTo.mock.calls.at(-1)?.[0] as { y: number; animated: boolean };
      // The topmost kept option (300), after the scroll content's top padding, less the margin.
      expect(last).toEqual({ y: 300 + 24 - 16, animated: false });
      expect(scrollToEnd).not.toHaveBeenCalled();

      // Once per result: re-rendering the same result does not scroll again.
      const calls = scrollTo.mock.calls.length;
      await view.rerender();
      await fireEvent(scroll, 'contentSizeChange', 390, 1200);
      expect(scrollTo.mock.calls.length).toBe(calls);
    } finally {
      nativeMethods.measureLayout.mockReset();
      scrollTo.mockRestore();
      scrollToEnd.mockRestore();
      raf.mockRestore();
    }
  });

  it('when the kept options cannot be measured, the reveal goes to the end, as before', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => undefined);
    const raf = jest.spyOn(global, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    nativeMethods.measureLayout.mockImplementation((_relativeTo: unknown, _onSuccess: unknown, onFail: () => void) => onFail());
    try {
      mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
      const view = await show(LessonQuestionScreen);
      const scroll = screen.getByTestId('screen-scroll');
      await fireEvent(scroll, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 400 } } });
      mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false) };
      await view.rerender();
      await fireEvent(scroll, 'contentSizeChange', 390, 1200);
      const last = scrollTo.mock.calls.at(-1)?.[0] as { y: number };
      expect(last.y).toBe(800);
    } finally {
      nativeMethods.measureLayout.mockReset();
      scrollTo.mockRestore();
      raf.mockRestore();
    }
  });

  it('no feedback panel before the answer is checked', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    expect(screen.queryByTestId('question-feedback-panel')).toBeNull();
    expect(screen.getByTestId('question-submit')).toBeTruthy();
  });
});

describe('options after checking (P-06, DQ-FLOW-010)', () => {
  it.each([
    [false, '✗'],
    [true, '✓'],
  ])('correct=%s: every option is locked, and the chosen one is marked %s', async (correct, mark) => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(correct) };
    await show(LessonQuestionScreen);
    for (const index of [0, 1, 2]) {
      expect(screen.getByTestId(`question-option-${index}`).props.accessibilityState).toEqual(
        expect.objectContaining({ disabled: true }),
      );
    }
    await fireEvent.press(screen.getByTestId('question-option-0'));
    expect(mockActions.select).not.toHaveBeenCalled();
    const chosenMark = screen.getByTestId('question-option-1-mark', { includeHiddenElements: true });
    expect(chosenMark.props.children).toBe(mark);
    expect(chosenMark.props.accessibilityElementsHidden).toBe(true);
    expect(screen.getByTestId('question-option-0-mark', { includeHiddenElements: true }).props.children).toBe('○');
  });

  it('after a mistake the server-revealed correct option is marked ✓ and read as the correct answer (DQ-DEC-013)', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false, 'q1', 2) };
    await show(LessonQuestionScreen);
    const mark = (i: number): unknown =>
      screen.getByTestId(`question-option-${i}-mark`, { includeHiddenElements: true }).props.children;
    expect([mark(0), mark(1), mark(2)]).toEqual(['○', '✗', '✓']);
    expect(screen.getByTestId('question-option-2').props.accessibilityLabel).toBe(`C. ${en('a11y.optionCorrect')}`);
    expect(screen.getByTestId('question-option-0').props.accessibilityLabel).toBe('A');
  });

  it('a correct answer reveals nothing more, and no index means no reveal', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(true, 'q1', 1) };
    const view = await show(LessonQuestionScreen);
    const mark = (i: number): unknown =>
      screen.getByTestId(`question-option-${i}-mark`, { includeHiddenElements: true }).props.children;
    expect([mark(0), mark(1), mark(2)]).toEqual(['○', '✓', '○']);
    expect(screen.queryByLabelText(new RegExp(en('a11y.optionCorrect')))).toBeNull();

    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(false, 'q1', null) };
    await view.rerender();
    expect([mark(0), mark(1), mark(2)]).toEqual(['○', '✗', '○']);
  });

  it('options are locked while an answer is being checked, and open before it', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, submission: 'submitting' };
    const view = await show(LessonQuestionScreen);
    expect(screen.getByTestId('question-option-0').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await view.rerender();
    expect(screen.getByTestId('question-option-0').props.accessibilityState).toEqual(expect.objectContaining({ disabled: false }));
  });
});

describe('announcement and haptic, once per result (P-22, DQ-STATE-186)', () => {
  it.each([
    // `DQ-DEC-020`: the result, and after a miss the correct answer; never the hidden
    // explanation.
    [true, 'success', en('a11y.resultCorrect')],
    // `DQ-DEC-018` D5: the incorrect-answer haptic is the stronger Error pattern (was Warning).
    [false, 'error', fillCopy(en('a11y.resultIncorrect'), { answer: 'C' })],
  ] as const)('correct=%s: one %s haptic and one announcement, not repeated on re-render', async (correct, type, message) => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(correct) };
    const view = await show(LessonQuestionScreen);
    expect(announced).not.toHaveBeenCalledWith(expect.stringContaining('Because budgets plan spending.'));
    expect(announced.mock.calls.filter(([m]) => m === message)).toHaveLength(1);
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(haptics.notificationAsync).toHaveBeenCalledWith(type);

    await view.rerender();
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(announced.mock.calls.filter(([m]) => m === message)).toHaveLength(1);
  });

  it('no haptic before a result', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    expect(haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it('a confirmed completion plays one success haptic (P-15)', async () => {
    mockLessonState = {
      ...ACTIVE,
      completion: 'confirmed',
      completionResult: { thresholdMet: true, repeat: false } as LessonState['completionResult'],
    };
    const view = await show(LessonCompleteScreen);
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(haptics.notificationAsync).toHaveBeenCalledWith('success');
    await view.rerender();
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
  });

  it('a completion that is still pending plays nothing', async () => {
    mockLessonState = { ...ACTIVE, completion: 'submitting' };
    await show(LessonCompleteScreen);
    expect(haptics.notificationAsync).not.toHaveBeenCalled();
  });
});

describe('motion (P-13, DQ-STATE-190)', () => {
  let timing: jest.SpyInstance;
  beforeEach(() => {
    timing = jest.spyOn(Animated, 'timing');
  });
  afterEach(() => timing.mockRestore());

  it('under reduced motion nothing animates, and the content is fully shown', async () => {
    mockReducedMotion = true;
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, correctAnswers: 1, lastResult: answered(true) };
    await show(LessonQuestionScreen);
    expect(timing).not.toHaveBeenCalled();
    expect(StyleSheet.flatten(screen.getByTestId('question-feedback-panel').props.style).opacity).toBe(1);
    expect(fillWidth()).toBe('33.33333333333333%');
  });

  it('with motion allowed, the question, the panel, and the bar animate, and Continue works at once', async () => {
    mockReducedMotion = false;
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, lastResult: answered(true) };
    await show(LessonQuestionScreen);
    expect(timing.mock.calls.length).toBeGreaterThanOrEqual(3);
    // `09` v0.7 section 5.1 (`DQ-DEC-018`): the longest role on this surface is the
    // progress fill, 300 ms (was 250).
    for (const [, config] of timing.mock.calls) {
      expect((config as { duration: number }).duration).toBeLessThanOrEqual(300);
    }
    await fireEvent.press(screen.getByTestId('question-continue'));
    expect(mockActions.continueAfterFeedback).toHaveBeenCalledTimes(1);
  });
});
