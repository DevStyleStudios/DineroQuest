/**
 * Step 6 state and accessibility treatments, rendered on the real screens.
 *
 * Authority: `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md` section 6 item 6 and section 5;
 * `DQ-FLOW-011` (focus to the next question), `DQ-STATE-005`, `072`, `106`–`109`,
 * `117`, `118`, `155`, `156`, `158`, `160`, `185`, `186`, `190`.
 *
 * The screens are the production route files. Around them, the session, lesson
 * controller, path read, connectivity, copy, and router are replaced with controlled
 * values, so each test sets one state and checks what the screen renders, announces,
 * focuses, and allows. Server authority is not re-tested here — the controller and
 * services have their own suites — but every test that has a write control checks it
 * cannot send while it must not.
 *
 * NOT DEVICE EVIDENCE. Whether VoiceOver or TalkBack speaks these announcements, and
 * where focus lands on a real screen, is for `DEVICE_QA_CHECKLIST.md`.
 */

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { resolveCopy, type CopyKey } from '@/i18n/copy';
import { palettes } from '@/theme/tokens';
import { resetAnnouncements } from '@/lib/a11y';
import { initialLessonState, type LessonState } from '@/features/attempt/lessonState';
import type { LearningPathData, LessonContent } from '@/services/lessons';

// ---------------------------------------------------------------------------
// Controlled surroundings
// ---------------------------------------------------------------------------

let mockOffline = false;
let mockLessonState: LessonState = initialLessonState;
const mockActions = {
  loadContent: jest.fn(async () => undefined),
  start: jest.fn(async () => null),
  select: jest.fn(),
  submit: jest.fn(async () => null),
  reconcileAnswer: jest.fn(async () => null),
  continueAfterFeedback: jest.fn(async () => null),
  complete: jest.fn(async () => null),
  reconcileCompletion: jest.fn(async () => null),
};

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), dismissTo: jest.fn(), push: jest.fn() },
  Redirect: () => null,
  useLocalSearchParams: () => ({}),
}));

jest.mock('@/hooks/useConnectivity', () => ({
  useConnectivity: () => ({ isOffline: mockOffline }),
}));

jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

jest.mock('@/features/attempt/LessonSessionProvider', () => ({
  useLessonSession: () => ({ lessonId: 'budgeting-101', userId: 'user-a', state: mockLessonState, actions: mockActions }),
}));

type MockEnergy = {
  energy: { balance: number; max: number; nextRefillAt: string | null; serverNow: string } | null;
  blocked: boolean;
  minutesToNext: number | null;
  refilled: boolean;
  refresh: jest.Mock;
};
const FULL_ENERGY: MockEnergy = {
  energy: { balance: 25, max: 25, nextRefillAt: null, serverNow: '2026-10-01T12:00:00Z' },
  blocked: false,
  minutesToNext: null,
  refilled: false,
  refresh: jest.fn(),
};
let mockEnergy: MockEnergy = FULL_ENERGY;
jest.mock('@/hooks/useEnergy', () => ({ useEnergy: () => mockEnergy }));

let mockPending = { status: 'clear' as 'checking' | 'clear' | 'unresolved', reconnecting: false, recheck: jest.fn() };
let mockPath: {
  data: LearningPathData | null;
  error: null | { code: string };
  isLoading: boolean;
  isRefreshing: boolean;
  refresh: jest.Mock;
} = { data: null, error: null, isLoading: true, isRefreshing: false, refresh: jest.fn() };

jest.mock('@/features/auth/AuthSessionProvider', () => ({
  useAuthSession: () => ({ status: { kind: 'authenticated', userId: 'user-a' }, accountStateReady: true }),
}));
jest.mock('@/hooks/usePendingReconciliation', () => ({ usePendingReconciliation: () => mockPending }));
jest.mock('@/features/learning/useLearningPath', () => ({ useLearningPath: () => mockPath }));

let mockXpTotal: number | null = null;
const mockRefreshXp = jest.fn();
jest.mock('@/features/account/useXpTotal', () => ({
  useXpTotal: () => mockXpTotal,
  useRefreshXpTotal: () => mockRefreshXp,
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const LessonQuestionScreen = require('../../app/lesson/[id]/question').default as () => ReactElement;
const LessonCompleteScreen = require('../../app/lesson/[id]/complete').default as () => ReactElement;
const ReconcileScreen = require('../../app/lesson/[id]/reconcile').default as () => ReactElement;
const LessonStartScreen = require('../../app/lesson/[id]/index').default as () => ReactElement;
const LearningPathScreen = require('../../app/(tabs)/learn').default as () => ReactElement;
/* eslint-enable @typescript-eslint/no-require-imports */

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

async function show(Screen: () => ReactElement): Promise<{ rerender: () => Promise<void> }> {
  const view = await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <Screen />
    </SafeAreaProvider>,
  );
  return {
    rerender: async () => {
      await view.rerender(
        <SafeAreaProvider initialMetrics={METRICS}>
          <Screen />
        </SafeAreaProvider>,
      );
    },
  };
}

const en = (key: CopyKey): string => resolveCopy('en', key);
const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;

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

beforeEach(() => {
  mockOffline = false;
  mockEnergy = FULL_ENERGY;
  mockLessonState = initialLessonState;
  mockPending = { status: 'clear', reconnecting: false, recheck: jest.fn() };
  mockPath = { data: null, error: null, isLoading: true, isRefreshing: false, refresh: jest.fn() };
  mockXpTotal = null;
  mockRefreshXp.mockClear();
  resetAnnouncements();
});

// ---------------------------------------------------------------------------
// DQ-SCR-011 / 012 — question and feedback
// ---------------------------------------------------------------------------

describe('question (DQ-SCR-011) and feedback (DQ-SCR-012)', () => {
  it('moves screen-reader focus to the prompt, and to the NEXT prompt after continuing (DQ-FLOW-011)', async () => {
    mockLessonState = ACTIVE;
    const view = await show(LessonQuestionScreen);
    expect(focusEvents).toHaveBeenCalledTimes(1);

    // Answered: focus goes to the result instead (asserted in the component suite).
    mockLessonState = {
      ...ACTIVE,
      answeredQuestionIds: ['q1'],
      lastResult: {
        questionId: 'q1',
        isCorrect: true,
        explanation: 'Because.',
        attemptEnded: false,
        correctAnswers: 1,
        totalQuestions: 3,
        isFinalQuestion: false,
        alreadyAccepted: false,
        correctOptionIndex: 0,
        round: 1,
        next: { questionId: 'q2', round: 1 },
        energy: { balance: 24, max: 25, nextRefillAt: null, serverNow: '2026-10-01T12:00:00Z' },
      },
    };
    await view.rerender();
    const afterResult = focusEvents.mock.calls.length;

    // Continued to question 2: focus moves again, to the new prompt.
    mockLessonState = { ...ACTIVE, answeredQuestionIds: ['q1'], currentQuestionIndex: 1 };
    await view.rerender();
    expect(focusEvents.mock.calls.length).toBe(afterResult + 1);
    expect(screen.getByText('Second prompt?')).toBeTruthy();
  });

  it('with no selection, "Check answer" is unavailable and says why (DQ-STATE-043/059)', async () => {
    mockLessonState = ACTIVE;
    await show(LessonQuestionScreen);
    const submit = screen.getByTestId('question-submit');
    expect(submit.props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(submit.props.accessibilityHint).toBe(en('state.043.noSelection'));
    // Legible, not only spoken (DQ-STATE-059).
    expect(screen.getByTestId('question-submit-reason', { includeHiddenElements: true }).props.children).toBe(en('state.043.noSelection'));
    await fireEvent.press(submit);
    expect(mockActions.submit).not.toHaveBeenCalled();
  });

  it('offline, a selected answer cannot be sent, and the screen says nothing was sent (DQ-STATE-107)', async () => {
    mockOffline = true;
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    const submit = screen.getByTestId('question-submit');
    expect(submit.props.accessibilityHint).toBe(en('state.107.offlineWriteBlocked'));
    await fireEvent.press(submit);
    expect(mockActions.submit).not.toHaveBeenCalled();
    // The visible reason is the offline status message, not a second copy of it.
    expect(screen.getByTestId('question-offline')).toBeTruthy();
    expect(screen.queryByTestId('question-submit-reason', { includeHiddenElements: true })).toBeNull();
  });

  it('while submitting, the control is busy and a second press sends nothing more (DQ-STATE-005/006)', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, submission: 'submitting' };
    await show(LessonQuestionScreen);
    const submit = screen.getByTestId('question-submit');
    expect(submit.props.accessibilityState).toEqual({ disabled: true, busy: true });
    await fireEvent.press(submit);
    expect(mockActions.submit).not.toHaveBeenCalled();
  });

  it('an unknown outcome offers only a check, never a resend, and announces it (DQ-STATE-072)', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1, submission: 'unknown' };
    await show(LessonQuestionScreen);
    expect(screen.queryByTestId('question-submit')).toBeNull();
    await fireEvent.press(screen.getByTestId('question-check'));
    expect(mockActions.reconcileAnswer).toHaveBeenCalledTimes(1);
    expect(mockActions.submit).not.toHaveBeenCalled();
    expect(announced).toHaveBeenCalledWith(en('state.072.outcomeUnknown'));
  });

  it('the options are a radio group labelled by the prompt, and selection is stated in text', async () => {
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 2 };
    await show(LessonQuestionScreen);
    expect(
      screen.getAllByLabelText('First prompt?').some((node) => node.props.accessibilityRole === 'radiogroup'),
    ).toBe(true);
    expect(screen.getByTestId('question-option-2').props.accessibilityState).toEqual(expect.objectContaining({ checked: true, selected: true, disabled: false }));
    expect(screen.getByTestId('question-selected')).toBeTruthy();
  });

  it('the progress header wraps rather than squeezing the exit control at large text', async () => {
    mockLessonState = ACTIVE;
    await show(LessonQuestionScreen);
    expect(screen.getByLabelText(`Lesson progress: 1 of 3`)).toBeTruthy();
    expect(screen.getByTestId('question-exit').props.accessibilityLabel).toBe(en('scr013.leave'));
  });
});

// ---------------------------------------------------------------------------
// Energy (DQ-DEC-015) — DQ-STATE-195 to 199
// ---------------------------------------------------------------------------

const OUT_OF_ENERGY: MockEnergy = {
  energy: { balance: 0, max: 25, nextRefillAt: '2026-10-01T12:30:00Z', serverNow: '2026-10-01T12:00:00Z' },
  blocked: true,
  minutesToNext: 12,
  refilled: false,
  refresh: jest.fn(),
};

describe('energy (DQ-DEC-015)', () => {
  it('shows the server balance as "Energy: n of 25" on the question and the lesson start (DQ-STATE-195)', async () => {
    mockEnergy = { ...FULL_ENERGY, energy: { balance: 17, max: 25, nextRefillAt: null, serverNow: '2026-10-01T12:00:00Z' } };
    mockLessonState = ACTIVE;
    await show(LessonQuestionScreen);
    expect(screen.getByLabelText('Energy: 17 of 25')).toBeTruthy();

    await show(LessonStartScreen);
    expect(screen.getAllByLabelText('Energy: 17 of 25').length).toBeGreaterThan(0);
  });

  it('when energy is unknown, shows no balance and claims no block (DQ-STATE-199)', async () => {
    mockEnergy = { ...FULL_ENERGY, energy: null };
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    expect(screen.queryByTestId('question-energy')).toBeNull();
    expect(screen.queryByTestId('question-out-of-energy')).toBeNull();
    await fireEvent.press(screen.getByTestId('question-submit'));
    expect(mockActions.submit).toHaveBeenCalledTimes(1);
  });

  it('at 0, keeps the choice, makes Check unavailable with its reason, and gives the minutes to the next unit (DQ-STATE-196)', async () => {
    mockEnergy = OUT_OF_ENERGY;
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    const submit = screen.getByTestId('question-submit');
    expect(submit.props.accessibilityHint).toBe(en('energy.outTitle'));
    await fireEvent.press(submit);
    expect(mockActions.submit).not.toHaveBeenCalled();
    // Polish Pass 03 (`DQ-DEC-021` D1, copy checkpoint C1): only the situation and the next
    // step — "Out of Energy for now", then when the learner can keep going. How energy
    // refills, and that progress is saved, are in the explainer, not here.
    expect(screen.getByText('Out of Energy for now')).toBeTruthy();
    expect(screen.queryByText(/every 30 minutes|progress is saved/, { includeHiddenElements: true })).toBeNull();
    // The visible line, which carries the full-word label for screen readers.
    expect(screen.getByTestId('question-out-of-energy-next').props.children).toBe('You can keep going in 12 min');
    expect(screen.getByLabelText('You can keep going in 12 minutes')).toBeTruthy();
    expect(screen.getByTestId('question-selected')).toBeTruthy();
    // Announced once, with the time known when the state appeared.
    expect(announced).toHaveBeenCalledWith('Out of Energy for now. You can keep going in 12 minutes.');
    const announcements = announced.mock.calls.filter(([text]) => String(text).startsWith('Out of Energy for now'));
    expect(announcements).toHaveLength(1);
  });

  it('a refusal at 0 is never shown as an error', async () => {
    mockEnergy = OUT_OF_ENERGY;
    mockLessonState = {
      ...ACTIVE,
      selectedOptionIndex: 1,
      submission: 'failed',
      submissionError: { code: 'ALLOWANCE_EXHAUSTED', correlationId: 'c', retryable: false, outcomeKnown: true },
    };
    await show(LessonQuestionScreen);
    expect(screen.queryByTestId('question-failed')).toBeNull();
    expect(screen.getByTestId('question-out-of-energy')).toBeTruthy();
  });

  it('says so when energy is back, and Check works again at the same question (DQ-STATE-197)', async () => {
    mockEnergy = { ...FULL_ENERGY, energy: { balance: 1, max: 25, nextRefillAt: '2026-10-01T13:00:00Z', serverNow: '2026-10-01T12:31:00Z' }, refilled: true };
    mockLessonState = { ...ACTIVE, selectedOptionIndex: 1 };
    await show(LessonQuestionScreen);
    // Shown and announced in the same approved words (Polish Pass 02 checkpoint).
    expect(screen.getByText(en('energy.refilledMessage'))).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(en('energy.refilledMessage'));
    await fireEvent.press(screen.getByTestId('question-submit'));
    expect(mockActions.submit).toHaveBeenCalledTimes(1);
  });

  it('marks a missed question that comes back, as part of its prompt (DQ-STATE-198)', async () => {
    mockLessonState = { ...ACTIVE, currentQuestionIndex: 0, currentRound: 2, correctAnswers: 2 };
    await show(LessonQuestionScreen);
    // The first returning question is introduced once, before the question itself.
    expect(screen.getByText(en('review.title'))).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(`${en('review.title')}. ${en('review.body')}`);
    expect(screen.queryByTestId('question-prompt')).toBeNull();
    // Polish Pass 02 (`DQ-DEC-019` (3)): review has its own label in the header, never
    // the ordinary counter, which restarted at "1 of 3" and read as a reset.
    expect(screen.getByTestId('question-reasked')).toBeTruthy();
    expect(screen.queryByTestId('question-progress')).toBeNull();
    expect(screen.queryByText(/Question \d+ of \d+/)).toBeNull();
    // Its action is the footer's primary action.
    expect(within(screen.getByTestId('screen-footer-content')).getByTestId('review-card-start')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('review-card-start'));
    // Then the question: the review label stays, read as one; the counter stays away; the
    // prompt is read as a returning question (`DQ-CAP-030` criterion 3).
    const label = screen.getByTestId('question-reasked');
    expect(within(label).getByText(en('review.tag'))).toBeTruthy();
    expect(label.props.accessibilityLabel).toBe(en('a11y.reviewProgress'));
    expect(screen.queryByTestId('question-progress')).toBeNull();
    expect(screen.getByTestId('question-prompt').props.accessibilityLabel).toBe(`${en('scr011.reasked')}. First prompt?`);
  });

  it('in the first pass the counter shows, and no review label', async () => {
    mockLessonState = { ...ACTIVE, currentQuestionIndex: 1, currentRound: 1, correctAnswers: 1 };
    await show(LessonQuestionScreen);
    expect(screen.getByTestId('question-progress')).toBeTruthy();
    expect(screen.queryByTestId('question-reasked')).toBeNull();
    expect(screen.queryByTestId('question-review-band', { includeHiddenElements: true })).toBeNull();
  });

  // Polish Pass 03 (`DQ-DEC-021` D2): Review set apart without a count and without
  // changing what is asked.
  it('a returning question: the review band and header surface; the same prompt and options, in the same order', async () => {
    mockLessonState = { ...ACTIVE, currentQuestionIndex: 0, currentRound: 1, correctAnswers: 0 };
    const view = await show(LessonQuestionScreen);
    const firstPass = [0, 1, 2].map((i) => screen.getByTestId(`question-option-${i}`).props.accessibilityLabel);
    expect(StyleSheet.flatten(screen.getByTestId('screen-header').props.style).backgroundColor).toBe(palettes.light.surfaceCanvas);

    mockLessonState = { ...ACTIVE, currentQuestionIndex: 0, currentRound: 2, correctAnswers: 2 };
    await view.rerender();
    // The mode starts with the introduction: the header is already the review surface.
    expect(StyleSheet.flatten(screen.getByTestId('screen-header').props.style).backgroundColor).toBe(palettes.light.reviewSurface);
    await fireEvent.press(screen.getByTestId('review-card-start'));
    // The band shows the words screen readers already hear with the prompt, so it is
    // hidden from them: nothing is read twice.
    const band = screen.getByTestId('question-review-band', { includeHiddenElements: true });
    expect(within(band).getByText(en('scr011.reasked'), { includeHiddenElements: true })).toBeTruthy();
    expect(band.props.accessibilityElementsHidden).toBe(true);
    expect(screen.getByTestId('question-prompt').props.accessibilityLabel).toBe(`${en('scr011.reasked')}. First prompt?`);
    // No count anywhere.
    expect(screen.queryByText(/\d+ (of|de) \d+/)).toBeNull();
    // What is asked does not change: the same options, in the same order.
    expect([0, 1, 2].map((i) => screen.getByTestId(`question-option-${i}`).props.accessibilityLabel)).toEqual(firstPass);
    // The header takes the review surface.
    expect(StyleSheet.flatten(screen.getByTestId('screen-header').props.style).backgroundColor).toBe(palettes.light.reviewSurface);
  });

  it('the lesson start states the energy rule and, at 0 after a refusal, cannot start (DQ-STATE-196)', async () => {
    mockEnergy = OUT_OF_ENERGY;
    mockLessonState = {
      ...ACTIVE,
      attempt: null,
      startStatus: 'failed',
      startError: { code: 'ALLOWANCE_EXHAUSTED', correlationId: 'c', retryable: false, outcomeKnown: true },
    };
    await show(LessonStartScreen);
    expect(screen.getByText(en('scr010.rule'))).toBeTruthy();
    expect(screen.getByTestId('lesson-start-out-of-energy')).toBeTruthy();
    expect(screen.queryByTestId('lesson-start-failed')).toBeNull();
    const start = screen.getByTestId('lesson-start');
    expect(start.props.accessibilityHint).toBe(en('energy.outTitle'));
    await fireEvent.press(start);
    expect(mockActions.start).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// DQ-SCR-014 / 016 — completion and reconciliation
// ---------------------------------------------------------------------------

describe('completion (DQ-SCR-014) and reconciliation (DQ-SCR-016)', () => {
  it('only a server-confirmed completion says "complete"; it is announced and focused (DQ-STATE-160)', async () => {
    mockLessonState = {
      ...ACTIVE,
      completion: 'confirmed',
      completionResult: { thresholdMet: true, repeat: false } as LessonState['completionResult'],
    };
    await show(LessonCompleteScreen);
    expect(screen.getByText(en('scr014.title'))).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(en('a11y.lessonComplete'));
    expect(focusEvents).toHaveBeenCalledTimes(1);
    // Polish Pass 03: the title, the mark with the placeholder celebration (decorative),
    // and the action; the always-true body line is retired (copy checkpoint C3).
    expect(screen.queryByText(/answered every question/i, { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('complete-celebration', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByTestId('complete-celebration')).toBeNull();
    expect(screen.getByTestId('complete-next')).toBeTruthy();
  });

  const xpResult = (xpAwarded: number | null): LessonState['completionResult'] =>
    ({ thresholdMet: true, repeat: false, xpAwarded, xpTotal: xpAwarded }) as LessonState['completionResult'];

  it('shows the server-recorded XP award (DQ-CAP-024, DQ-DEC-023)', async () => {
    mockLessonState = { ...ACTIVE, completion: 'confirmed', completionResult: xpResult(10) };
    await show(LessonCompleteScreen);
    expect(screen.getByText('+10 XP')).toBeTruthy();
    expect(screen.getByTestId('complete-xp').props.accessibilityLabel).toBe('You earned 10 XP');
  });

  it('a repeat completion earns 0 and says nothing about XP', async () => {
    mockLessonState = { ...ACTIVE, completion: 'confirmed', completionResult: xpResult(0) };
    await show(LessonCompleteScreen);
    expect(screen.queryByTestId('complete-xp')).toBeNull();
  });

  it('an award the server did not report claims nothing (criterion 5)', async () => {
    mockLessonState = { ...ACTIVE, completion: 'confirmed', completionResult: xpResult(null) };
    await show(LessonCompleteScreen);
    expect(screen.queryByTestId('complete-xp')).toBeNull();
    expect(screen.queryByText(/XP/)).toBeNull();
  });

  it('while the completion is pending, nothing claims completion and the control is busy (DQ-STATE-005)', async () => {
    mockLessonState = { ...ACTIVE, completion: 'submitting' };
    await show(LessonCompleteScreen);
    expect(screen.queryByText(en('scr014.title'))).toBeNull();
    expect(screen.getByTestId('complete-pending').props.accessibilityState).toEqual({ disabled: true, busy: true });
  });

  it('offline, completion cannot be sent (DQ-STATE-108)', async () => {
    mockOffline = true;
    mockLessonState = { ...ACTIVE, completion: 'failed' };
    await show(LessonCompleteScreen);
    await fireEvent.press(screen.getByTestId('complete-retry'));
    expect(mockActions.complete).not.toHaveBeenCalled();
    expect(screen.getByTestId('complete-offline')).toBeTruthy();
  });

  it('reconciliation offers a READ only; offline it is unavailable and says why (DQ-STATE-106/108)', async () => {
    mockLessonState = { ...ACTIVE, completion: 'unknown' };
    const view = await show(ReconcileScreen);
    await fireEvent.press(screen.getByTestId('reconcile-check'));
    expect(mockActions.reconcileCompletion).toHaveBeenCalledTimes(1);
    expect(mockActions.complete).not.toHaveBeenCalled();

    mockOffline = true;
    await view.rerender();
    const check = screen.getByTestId('reconcile-check');
    expect(check.props.accessibilityHint).toBe(en('state.108.offlineLesson'));
    await fireEvent.press(check);
    expect(mockActions.reconcileCompletion).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('reconcile-offline')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// DQ-SCR-010 — lesson start
// ---------------------------------------------------------------------------

describe('lesson start (DQ-SCR-010)', () => {
  it('announces loading, then moves focus to the lesson title when it arrives (DQ-STATE-003/186)', async () => {
    mockLessonState = { ...initialLessonState, contentStatus: 'loading' };
    const view = await show(LessonStartScreen);
    expect(screen.getByTestId('lesson-start-loading').props.accessibilityState).toEqual({ busy: true });
    expect(announced).toHaveBeenCalledWith(en('shared.a11y.loading'));
    expect(focusEvents).not.toHaveBeenCalled();

    mockLessonState = { ...initialLessonState, content: CONTENT, contentStatus: 'ready' };
    await view.rerender();
    expect(focusEvents).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Your first budget')).toBeTruthy();
  });

  it('opened offline, the unreadable lesson is explained as DQ-STATE-108, not as "no changes were sent"', async () => {
    mockOffline = true;
    mockLessonState = {
      ...initialLessonState,
      contentStatus: 'error',
      contentError: { code: 'NETWORK_UNAVAILABLE', outcomeKnown: true } as LessonState['contentError'],
    };
    await show(LessonStartScreen);
    expect(screen.getByText(en('state.108.offlineLesson'))).toBeTruthy();
    expect(screen.queryByText(en('state.107.offlineWriteBlocked'))).toBeNull();
    expect(screen.queryByTestId('lesson-start')).toBeNull();
  });

  it('offline, starting is unavailable and nothing is started (DQ-STATE-108)', async () => {
    mockOffline = true;
    mockLessonState = { ...initialLessonState, content: CONTENT, contentStatus: 'ready' };
    await show(LessonStartScreen);
    const start = screen.getByTestId('lesson-start');
    expect(start.props.accessibilityHint).toBe(en('state.108.offlineLesson'));
    await fireEvent.press(start);
    expect(mockActions.start).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// DQ-SCR-009 — learning path
// ---------------------------------------------------------------------------

function pathData(completed: boolean): LearningPathData {
  return {
    units: [
      {
        id: 'budgeting',
        orderIndex: 0,
        title: 'Budgeting',
        description: 'd',
        lessons: [
          { id: 'budgeting-101', unitId: 'budgeting', orderIndex: 0, title: 'Your first budget', description: 'd', estimatedMinutes: 5, contentVersion: 2 },
        ],
      },
    ],
    progress: completed ? [{ lessonId: 'budgeting-101', isCompleted: true, completedContentVersion: 2 }] : [],
  };
}

describe('learning path (DQ-SCR-009)', () => {
  it('shows no account content while loading, and announces loading (DQ-STATE-003/128)', async () => {
    await show(LearningPathScreen);
    expect(screen.getByTestId('path-loading')).toBeTruthy();
    expect(screen.queryByText('Your first budget')).toBeNull();
    expect(announced).toHaveBeenCalledWith(en('shared.a11y.loading'));
  });

  it('moves focus to the title once the path is ready', async () => {
    const view = await show(LearningPathScreen);
    expect(focusEvents).not.toHaveBeenCalled();
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    await view.rerender();
    expect(focusEvents).toHaveBeenCalledTimes(1);
  });

  it('labels offline read-only content (DQ-STATE-106)', async () => {
    mockOffline = true;
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    await show(LearningPathScreen);
    expect(screen.getByTestId('path-offline')).toBeTruthy();
    expect(screen.queryByTestId('path-refresh')).toBeNull();
  });

  it('states reconnection while reconciliation and the re-read run (DQ-STATE-109)', async () => {
    mockPending = { ...mockPending, reconnecting: true };
    mockPath = { ...mockPath, data: pathData(false), isLoading: false, isRefreshing: true };
    await show(LearningPathScreen);
    expect(screen.getByText(en('state.109.reconnecting'))).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(en('state.109.reconnecting'));
  });

  it('says the path was updated when a refresh changed it (DQ-STATE-117/119)', async () => {
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    const view = await show(LearningPathScreen);
    mockPath = { ...mockPath, isRefreshing: true };
    await view.rerender();
    mockPath = { ...mockPath, data: pathData(true), isRefreshing: false };
    await view.rerender();
    expect(screen.getByTestId('path-updated')).toBeTruthy();
    expect(announced).toHaveBeenCalledWith(en('state.117.pathUpdated'));
    expect(screen.getByLabelText(`Your first budget. ${en('scr009.status.completed')}`)).toBeTruthy();
  });

  it('confirms an unchanged path only after a refresh the learner asked for (DQ-STATE-118)', async () => {
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    const view = await show(LearningPathScreen);
    await fireEvent.press(screen.getByTestId('path-refresh'));
    expect(mockPath.refresh).toHaveBeenCalledTimes(1);
    mockPath = { ...mockPath, isRefreshing: true };
    await view.rerender();
    mockPath = { ...mockPath, isRefreshing: false };
    await view.rerender();
    expect(screen.getByTestId('path-up-to-date')).toBeTruthy();
    expect(screen.queryByTestId('path-updated')).toBeNull();
  });

  it('shows the server XP total compactly in the top bar, as one spoken phrase (DQ-DEC-024)', async () => {
    mockXpTotal = 20;
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    await show(LearningPathScreen);
    const xp = screen.getByTestId('path-xp');
    expect(xp.props.accessibilityLabel).toBe('You have 20 XP');
    expect(within(xp).getByText('20 XP', { includeHiddenElements: true })).toBeTruthy();
    // The no-money-value line lives on Profile only.
    expect(screen.queryByText(en('profile.xpNote'))).toBeNull();
  });

  it('shows no XP figure, not 0, while the total is not available (DQ-CAP-024 criterion 5)', async () => {
    mockXpTotal = null;
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    await show(LearningPathScreen);
    expect(screen.queryByTestId('path-xp')).toBeNull();
    expect(screen.queryByText(/XP/)).toBeNull();
  });

  it('re-reads the XP total when the learner refreshes the path', async () => {
    mockXpTotal = 10;
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    await show(LearningPathScreen);
    await fireEvent.press(screen.getByTestId('path-refresh'));
    expect(mockRefreshXp).toHaveBeenCalledTimes(1);
  });

  it('a background refresh with no change says nothing (no noisy announcement)', async () => {
    mockPath = { ...mockPath, data: pathData(false), isLoading: false };
    const view = await show(LearningPathScreen);
    mockPath = { ...mockPath, isRefreshing: true };
    await view.rerender();
    mockPath = { ...mockPath, isRefreshing: false };
    await view.rerender();
    expect(screen.queryByTestId('path-up-to-date')).toBeNull();
    expect(screen.queryByTestId('path-updated')).toBeNull();
  });
});
