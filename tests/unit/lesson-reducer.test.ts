/**
 * Unit tests for the lesson reducer.
 *
 * `06_ARCHITECTURE.md` section 8.1: the reducer "must not contain a function that
 * decides correctness ... or decides completion. It holds what the server returned."
 * These tests pin that down: selection is local and never submits, the result stored
 * is exactly the server's, and "what comes next" is read from the server's flags.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import {
  createLessonStore,
  firstUnansweredIndex,
  initialLessonState,
  lessonReducer,
  nextAfterFeedback,
  type LessonState,
} from '@/features/attempt/lessonState';
import { errorFor } from '@/lib/errors';
import type { AnswerResult, AttemptSnapshot, LessonContent } from '@/services/lessons';

const CONTENT: LessonContent = {
  lessonId: 'budgeting-101',
  unitId: 'budgeting',
  title: 'Presupuesto',
  description: 'd',
  estimatedMinutes: 5,
  contentVersion: 2,
  totalQuestions: 3,
  language: 'es',
  questions: [
    { id: 'q1', orderIndex: 0, prompt: 'p1', options: ['a', 'b', 'c', 'd'] },
    { id: 'q2', orderIndex: 1, prompt: 'p2', options: ['a', 'b', 'c', 'd'] },
    { id: 'q3', orderIndex: 2, prompt: 'p3', options: ['a', 'b', 'c', 'd'] },
  ],
};

const SNAPSHOT: AttemptSnapshot = {
  attemptId: 'attempt-1',
  lessonId: 'budgeting-101',
  language: 'es',
  contentVersion: 2,
  totalQuestions: 3,
  correctAnswers: 0,
  answeredQuestionIds: [],
  resumed: false,
};

function result(overrides: Partial<AnswerResult> = {}): AnswerResult {
  return {
    isCorrect: true,
    explanation: 'server explanation',
    attemptEnded: false,
    correctAnswers: 1,
    totalQuestions: 3,
    isFinalQuestion: false,
    alreadyAccepted: false,
    correctOptionIndex: null,
    ...overrides,
  };
}

function withAttempt(): LessonState {
  const loaded = lessonReducer(initialLessonState, { type: 'contentLoaded', content: CONTENT });
  return lessonReducer(loaded, { type: 'attemptEstablished', snapshot: SNAPSHOT });
}

describe('selection is not submission (DQ-CAP-017, DQ-STATE-026, DQ-STATE-043)', () => {
  it('records a selection locally and starts no submission', () => {
    const state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 2 });
    expect(state.selectedOptionIndex).toBe(2);
    expect(state.submission).toBe('idle');
    expect(state.lastResult).toBeNull();
  });

  it('lets the selection change freely before submission', () => {
    let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 0 });
    state = lessonReducer(state, { type: 'optionSelected', index: 3 });
    state = lessonReducer(state, { type: 'optionSelected', index: 1 });
    expect(state.selectedOptionIndex).toBe(1);
  });

  it('cannot enter submission with nothing selected', () => {
    const state = lessonReducer(withAttempt(), { type: 'submitRequested' });
    expect(state.submission).toBe('idle');
  });

  it('freezes the selection while a submission is pending or unresolved', () => {
    let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 1 });
    state = lessonReducer(state, { type: 'submitRequested' });
    expect(lessonReducer(state, { type: 'optionSelected', index: 3 }).selectedOptionIndex).toBe(1);

    state = lessonReducer(state, { type: 'submitUnknown', error: errorFor('TIMEOUT_OUTCOME_UNKNOWN', { outcomeKnown: false }) });
    expect(lessonReducer(state, { type: 'optionSelected', index: 3 }).selectedOptionIndex).toBe(1);
  });

  it('keeps the selection after a definite failure so it can be sent again', () => {
    let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 2 });
    state = lessonReducer(state, { type: 'submitRequested' });
    state = lessonReducer(state, { type: 'submitFailed', error: errorFor('SERVER_UNAVAILABLE') });
    expect(state.submission).toBe('failed');
    expect(state.selectedOptionIndex).toBe(2);
  });

  it('ignores a second submit request while the first is in flight (DQ-STATE-006)', () => {
    let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 2 });
    state = lessonReducer(state, { type: 'submitRequested' });
    expect(lessonReducer(state, { type: 'submitRequested' })).toBe(state);
  });
});

describe('the server decides; the reducer records (06_ARCHITECTURE.md section 8.1)', () => {
  it('stores the server evaluation verbatim, whatever option was selected', () => {
    // The reducer never sees a correct option, so it cannot second-guess this. The
    // same selected index is recorded as correct or incorrect purely by the reply.
    for (const isCorrect of [true, false]) {
      let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 0 });
      state = lessonReducer(state, { type: 'submitRequested' });
      state = lessonReducer(state, {
        type: 'answerAccepted',
        questionId: 'q1',
        result: result({ isCorrect, explanation: `explanation-${String(isCorrect)}` }),
      });
      expect(state.lastResult?.isCorrect).toBe(isCorrect);
      expect(state.lastResult?.explanation).toBe(`explanation-${String(isCorrect)}`);
    }
  });

  it('freezes the selection once the server has answered', () => {
    let state = lessonReducer(withAttempt(), { type: 'optionSelected', index: 0 });
    state = lessonReducer(state, { type: 'answerAccepted', questionId: 'q1', result: result() });
    expect(lessonReducer(state, { type: 'optionSelected', index: 3 }).selectedOptionIndex).toBe(0);
  });

  it('reads what comes next from the server flags alone', () => {
    const base = withAttempt();
    const at = (r: AnswerResult): LessonState =>
      lessonReducer(base, { type: 'answerAccepted', questionId: 'q1', result: r });

    expect(nextAfterFeedback(base)).toBeNull();
    expect(nextAfterFeedback(at(result()))).toBe('next');
    expect(nextAfterFeedback(at(result({ isFinalQuestion: true })))).toBe('complete');
    expect(nextAfterFeedback(at(result({ isCorrect: false, attemptEnded: true })))).toBe('ended');
    // An ended attempt wins even when the server also says it was the last question.
    expect(nextAfterFeedback(at(result({ isCorrect: false, attemptEnded: true, isFinalQuestion: true })))).toBe(
      'ended',
    );
  });

  it('advances to the next question the server has no answer for', () => {
    let state = lessonReducer(withAttempt(), { type: 'answerAccepted', questionId: 'q1', result: result() });
    state = lessonReducer(state, { type: 'advanced' });
    expect(state.currentQuestionIndex).toBe(1);
    expect(state.answeredQuestionIds).toEqual(['q1']);
    expect(state.selectedOptionIndex).toBeNull();
    expect(state.lastResult).toBeNull();
  });

  it('resumes an attempt at the first question the server has not recorded (DQ-STATE-167)', () => {
    const loaded = lessonReducer(initialLessonState, { type: 'contentLoaded', content: CONTENT });
    const state = lessonReducer(loaded, {
      type: 'attemptEstablished',
      snapshot: { ...SNAPSHOT, resumed: true, answeredQuestionIds: ['q1', 'q2'], correctAnswers: 2 },
    });
    expect(state.currentQuestionIndex).toBe(2);
    expect(state.resumed).toBe(true);
    expect(firstUnansweredIndex(CONTENT, ['q1', 'q2', 'q3'])).toBe(3);
  });
});

describe('retry and completion bookkeeping', () => {
  it('a retry clears the old attempt but keeps the ended result on screen until the new one exists', () => {
    let state = lessonReducer(withAttempt(), { type: 'attemptEnded', correctAnswers: 1, totalQuestions: 3 });
    state = lessonReducer(state, { type: 'attemptCleared' });
    expect(state.attempt).toBeNull();
    expect(state.ended).toEqual({ correctAnswers: 1, totalQuestions: 3 });
    expect(state.content).toBe(CONTENT);

    state = lessonReducer(state, { type: 'attemptEstablished', snapshot: { ...SNAPSHOT, attemptId: 'attempt-2' } });
    expect(state.ended).toBeNull();
    expect(state.attempt?.attemptId).toBe('attempt-2');
    expect(state.currentQuestionIndex).toBe(0);
  });

  it('a completion proven not recorded drops its idempotency key so a fresh one is used (08 section 8.1 rule 5)', () => {
    let state = lessonReducer(withAttempt(), { type: 'completionRequested', idempotencyKey: 'key-1' });
    state = lessonReducer(state, { type: 'completionNotRecorded' });
    expect(state.completionKey).toBeNull();
    expect(state.completionNotRecorded).toBe(true);
  });

  it('the store applies actions synchronously and notifies subscribers once per change', () => {
    const store = createLessonStore();
    const listener = jest.fn();
    store.subscribe(listener);
    store.dispatch({ type: 'contentLoaded', content: CONTENT });
    expect(store.getState().content).toBe(CONTENT);
    // A no-op action (no attempt, so selection is refused) does not notify.
    store.dispatch({ type: 'optionSelected', index: 1 });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
