/**
 * Integration tests for the lesson loop: select → submit → server feedback →
 * first-wrong termination and retry, or perfect completion; plus duplicate and
 * unknown-outcome reconciliation.
 *
 * WHAT THESE PROVE, per `11_TEST_STRATEGY.md` section 2: that the controller drives
 * the server contract correctly. The authoritative system is replaced by an in-memory
 * fake that implements the documented behaviour of `start_lesson_attempt`,
 * `submit_answer`, `complete_lesson_attempt`, and `get_attempt_status` (migration
 * 202609100004) — including the answer key, which only the fake holds. The real
 * functions are exercised against Postgres by `supabase/tests/03` and `04`. Nothing
 * here is device, accessibility, localization, or two-account evidence.
 */

import { createLessonController, type LessonDeps } from '@/features/attempt/lessonController';
import { createLessonStore } from '@/features/attempt/lessonState';
import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import type { PendingReconciliation } from '@/lib/localStore';
import type {
  AnswerResult,
  AttemptSnapshot,
  AttemptStatus,
  CompletionResult,
  LessonContent,
} from '@/services/lessons';

const LESSON = 'budgeting-101';
const USER = 'user-a';

const CONTENT: LessonContent = {
  lessonId: LESSON,
  unitId: 'budgeting',
  title: 'Presupuesto: por dónde empezar',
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

/** The answer key. Only the fake server knows it — exactly as in production. */
const KEY: Record<string, number> = { q1: 1, q2: 2, q3: 0 };
const WRONG: Record<string, number> = { q1: 0, q2: 0, q3: 1 };

const unknown = (): ServiceResult<never> =>
  fail(errorFor('TIMEOUT_OUTCOME_UNKNOWN', { detail: 'test', outcomeKnown: false }));

type Attempt = {
  id: string;
  open: boolean;
  answers: Map<string, boolean>;
  correct: number;
  wrong: number;
  thresholdMet: boolean | null;
  completionKey: string | null;
};

/** In-memory implementation of the migration-202609100004 contract. */
class FakeServer {
  attempts: Attempt[] = [];
  lessonCompleted = false;
  seq = 0;
  /** One-shot failure injections. */
  nextSubmit: 'lost-after-record' | 'lost-before-record' | null = null;
  nextComplete: 'lost-after-record' | 'lost-before-record' | 'refused' | null = null;
  statusFails = false;

  getLessonContent = jest.fn(async (): Promise<ServiceResult<LessonContent>> => ok(CONTENT));

  startLessonAttempt = jest.fn(async (): Promise<ServiceResult<AttemptSnapshot>> => {
    let attempt = this.attempts.find((a) => a.open);
    const resumed = attempt !== undefined;
    if (attempt === undefined) {
      this.seq += 1;
      attempt = {
        id: `attempt-${this.seq}`,
        open: true,
        answers: new Map(),
        correct: 0,
        wrong: 0,
        thresholdMet: null,
        completionKey: null,
      };
      this.attempts.push(attempt);
    }
    return ok({
      attemptId: attempt.id,
      lessonId: LESSON,
      language: 'es',
      contentVersion: 2,
      totalQuestions: 3,
      correctAnswers: attempt.correct,
      answeredQuestionIds: [...attempt.answers.keys()],
      resumed,
    });
  });

  submitAnswer = jest.fn(
    async (input: { attemptId: string; questionId: string; selectedOptionIndex: number }): Promise<ServiceResult<AnswerResult>> => {
      const attempt = this.attempts.find((a) => a.id === input.attemptId);
      if (attempt === undefined) return fail(errorFor('ATTEMPT_NOT_FOUND'));
      const reply = (status: 'ok' | 'already_answered', isCorrect: boolean): ServiceResult<AnswerResult> =>
        ok({
          isCorrect,
          explanation: `explanation-${input.questionId}`,
          attemptEnded: !attempt.open,
          correctAnswers: attempt.correct,
          totalQuestions: 3,
          isFinalQuestion: status === 'ok' ? attempt.answers.size === 3 : attempt.correct === 3,
          alreadyAccepted: status === 'already_answered',
          correctOptionIndex: null,
        });

      const existing = attempt.answers.get(input.questionId);
      if (existing !== undefined) return reply('already_answered', existing);
      if (!attempt.open) return fail(errorFor('ATTEMPT_ALREADY_COMPLETED'));

      if (this.nextSubmit === 'lost-before-record') {
        this.nextSubmit = null;
        return unknown();
      }
      const isCorrect = input.selectedOptionIndex === KEY[input.questionId];
      attempt.answers.set(input.questionId, isCorrect);
      if (isCorrect) attempt.correct += 1;
      else {
        attempt.wrong += 1;
        attempt.thresholdMet = false;
        attempt.open = false; // DQ-DEC-001: the first wrong answer ends the attempt.
      }
      if (this.nextSubmit === 'lost-after-record') {
        this.nextSubmit = null;
        return unknown();
      }
      return reply('ok', isCorrect);
    },
  );

  completeLessonAttempt = jest.fn(
    async (input: { attemptId: string; idempotencyKey: string }): Promise<ServiceResult<CompletionResult>> => {
      const attempt = this.attempts.find((a) => a.id === input.attemptId);
      if (attempt === undefined) return fail(errorFor('ATTEMPT_NOT_FOUND'));
      if (attempt.completionKey !== null) {
        return ok({ thresholdMet: attempt.thresholdMet === true, correctAnswers: attempt.correct, totalQuestions: 3, repeat: true });
      }
      if (this.nextComplete === 'lost-before-record') {
        this.nextComplete = null;
        return unknown();
      }
      if (this.nextComplete === 'refused') {
        this.nextComplete = null;
        return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'test' }));
      }
      const met = attempt.correct === 3;
      attempt.thresholdMet = met;
      attempt.open = false;
      attempt.completionKey = input.idempotencyKey;
      if (met) this.lessonCompleted = true;
      if (this.nextComplete === 'lost-after-record') {
        this.nextComplete = null;
        return unknown();
      }
      return ok({ thresholdMet: met, correctAnswers: attempt.correct, totalQuestions: 3, repeat: false });
    },
  );

  getAttemptStatus = jest.fn(async (attemptId: string): Promise<ServiceResult<AttemptStatus>> => {
    if (this.statusFails) return fail(errorFor('NETWORK_UNAVAILABLE'));
    const attempt = this.attempts.find((a) => a.id === attemptId);
    if (attempt === undefined) return fail(errorFor('ATTEMPT_NOT_FOUND'));
    return ok({
      attemptId,
      lessonId: LESSON,
      attemptEnded: !attempt.open,
      completionRecorded: attempt.completionKey !== null,
      thresholdMet: attempt.thresholdMet,
      correctAnswers: attempt.correct,
      totalQuestions: 3,
      answeredQuestionIds: [...attempt.answers.keys()],
      lessonCompleted: this.lessonCompleted,
    });
  });

  answerRows(): number {
    return this.attempts.reduce((n, a) => n + a.answers.size, 0);
  }
}

function setup(options: { offline?: boolean } = {}) {
  const server = new FakeServer();
  let offline = options.offline ?? false;
  let pending: PendingReconciliation | null = null;
  let keySeq = 0;

  const deps: LessonDeps = {
    userId: () => USER,
    language: () => 'es',
    isOffline: () => offline,
    getLessonContent: server.getLessonContent,
    startLessonAttempt: server.startLessonAttempt,
    submitAnswer: server.submitAnswer,
    completeLessonAttempt: server.completeLessonAttempt,
    getAttemptStatus: server.getAttemptStatus,
    writePending: jest.fn(async (reference: PendingReconciliation) => {
      pending = reference;
      return true;
    }),
    reconcile: {
      readPending: async () => pending,
      clearPending: async () => {
        pending = null;
      },
      getAttemptStatus: server.getAttemptStatus,
    },
    newIdempotencyKey: () => `key-${++keySeq}`,
    onProgressChanged: jest.fn(),
  };

  const store = createLessonStore();
  const controller = createLessonController(LESSON, store, deps);
  return {
    server,
    store,
    controller,
    deps,
    pending: () => pending,
    setPending: (value: PendingReconciliation | null) => {
      pending = value;
    },
    setOffline: (value: boolean) => {
      offline = value;
    },
  };
}

async function startLesson(ctx: ReturnType<typeof setup>): Promise<void> {
  await ctx.controller.loadContent();
  expect(await ctx.controller.start()).toBe('question');
}

async function answer(ctx: ReturnType<typeof setup>, option: number) {
  ctx.controller.select(option);
  await ctx.controller.submit();
  return ctx.store.getState().lastResult;
}

describe('selection versus submission (DQ-CAP-017)', () => {
  it('sends nothing when an option is merely selected, or re-selected', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.controller.select(0);
    ctx.controller.select(3);
    ctx.controller.select(1);
    expect(ctx.server.submitAnswer).not.toHaveBeenCalled();
    expect(ctx.store.getState().selectedOptionIndex).toBe(1);
  });

  it('does not submit without a selection', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await ctx.controller.submit();
    expect(ctx.server.submitAnswer).not.toHaveBeenCalled();
  });

  it('sends the selected option exactly once, however many times submit is pressed (DQ-STATE-006)', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.controller.select(KEY.q1 as number);
    await Promise.all([ctx.controller.submit(), ctx.controller.submit(), ctx.controller.submit()]);
    expect(ctx.server.submitAnswer).toHaveBeenCalledTimes(1);
    expect(ctx.server.submitAnswer).toHaveBeenCalledWith({
      attemptId: 'attempt-1',
      questionId: 'q1',
      selectedOptionIndex: KEY.q1,
    });
  });
});

describe('server feedback (DQ-CAP-018)', () => {
  it('shows the server evaluation and explanation, correct or not', async () => {
    const ctx = setup();
    await startLesson(ctx);
    const right = await answer(ctx, KEY.q1 as number);
    expect(right).toMatchObject({ isCorrect: true, explanation: 'explanation-q1', questionId: 'q1' });

    const ctx2 = setup();
    await startLesson(ctx2);
    const wrong = await answer(ctx2, WRONG.q1 as number);
    expect(wrong).toMatchObject({ isCorrect: false, explanation: 'explanation-q1', attemptEnded: true });
  });

  it('advances through questions only on continue, one question per result', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);
    await Promise.all([ctx.controller.continueAfterFeedback(), ctx.controller.continueAfterFeedback()]);
    expect(ctx.store.getState().currentQuestionIndex).toBe(1);
  });
});

describe('first incorrect answer ends the attempt; retry is a new attempt (DQ-DEC-001)', () => {
  it('routes to the attempt-ended surface with the server count of correct answers', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, WRONG.q2 as number);

    expect(await ctx.controller.continueAfterFeedback()).toBe('attemptEnded');
    expect(ctx.store.getState().ended).toEqual({ correctAnswers: 1, totalQuestions: 3 });
    // No completion is requested for an ended attempt.
    expect(ctx.server.completeLessonAttempt).not.toHaveBeenCalled();
    // The ended attempt changed server progress (attempt count): the path is invalidated.
    expect(ctx.deps.onProgressChanged).toHaveBeenCalled();
  });

  it('refuses further answers in the ended attempt and starts a NEW attempt on retry', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, WRONG.q1 as number);
    await ctx.controller.continueAfterFeedback();

    expect(await ctx.controller.retry()).toBe('question');
    const state = ctx.store.getState();
    expect(state.attempt?.attemptId).toBe('attempt-2');
    expect(state.currentQuestionIndex).toBe(0);
    expect(state.ended).toBeNull();
    expect(ctx.server.attempts.map((a) => a.id)).toEqual(['attempt-1', 'attempt-2']);
    // Content was re-read for the new attempt (08 section 5.1).
    expect(ctx.server.getLessonContent).toHaveBeenCalledTimes(2);
  });
});

describe('perfect-score completion (DQ-CAP-030, 08 section 7.3)', () => {
  async function answerAllCorrectly(ctx: ReturnType<typeof setup>): Promise<void> {
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q2 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q3 as number);
    expect(ctx.store.getState().lastResult?.isFinalQuestion).toBe(true);
  }

  it('completes once, from the server reply, and invalidates the path', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledWith({ attemptId: 'attempt-1', idempotencyKey: 'key-1' });
    const state = ctx.store.getState();
    expect(state.completion).toBe('confirmed');
    expect(state.completionResult).toMatchObject({ thresholdMet: true, repeat: false });
    expect(ctx.server.lessonCompleted).toBe(true);
    expect(ctx.deps.onProgressChanged).toHaveBeenCalled();
    // The write-ahead reference is cleared once the server answers.
    expect(ctx.pending()).toBeNull();
  });

  it('sends one completion however many times continue or complete is pressed', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
    await Promise.all([
      ctx.controller.continueAfterFeedback(),
      ctx.controller.continueAfterFeedback(),
      ctx.controller.complete(),
      ctx.controller.complete(),
    ]);
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
  });

  it('never calls completion from the client for an attempt the server has not finished', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);
    expect(await ctx.controller.continueAfterFeedback()).toBe('question');
    expect(ctx.server.completeLessonAttempt).not.toHaveBeenCalled();
  });
});

describe('unknown outcomes are reconciled, never blindly repeated (08 section 8)', () => {
  it('an answer recorded before its reply was lost is recovered without a second answer row (DQ-STATE-073)', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.server.nextSubmit = 'lost-after-record';
    const result = await answer(ctx, WRONG.q1 as number);

    expect(ctx.server.getAttemptStatus).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ isCorrect: false, attemptEnded: true, alreadyAccepted: true });
    expect(ctx.server.answerRows()).toBe(1);
    expect(ctx.pending()).toBeNull();
  });

  it('an answer that was never recorded is NOT re-sent automatically; the learner resends it', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.server.nextSubmit = 'lost-before-record';
    await answer(ctx, KEY.q1 as number);

    const state = ctx.store.getState();
    expect(ctx.server.submitAnswer).toHaveBeenCalledTimes(1);
    expect(state.submissionNotAccepted).toBe(true);
    expect(state.lastResult).toBeNull();
    expect(state.selectedOptionIndex).toBe(KEY.q1);

    await ctx.controller.submit();
    expect(ctx.server.submitAnswer).toHaveBeenCalledTimes(2);
    expect(ctx.store.getState().lastResult?.isCorrect).toBe(true);
  });

  it('keeps the outcome unknown, and the reference, while the authoritative read fails', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.server.nextSubmit = 'lost-after-record';
    ctx.server.statusFails = true;
    await answer(ctx, KEY.q1 as number);

    expect(ctx.store.getState().submission).toBe('unknown');
    // Still checking: the "not recorded, tap Check answer again" invitation needs an
    // authoritative read that says so, and this one did not complete.
    expect(ctx.store.getState().submissionNotAccepted).toBe(false);
    expect(ctx.pending()).toMatchObject({ ownerUserId: USER, lessonId: LESSON, attemptId: 'attempt-1', idempotencyKey: null });
    expect(ctx.server.submitAnswer).toHaveBeenCalledTimes(1);

    ctx.server.statusFails = false;
    await ctx.controller.reconcileAnswer();
    expect(ctx.store.getState().lastResult?.isCorrect).toBe(true);
    expect(ctx.server.answerRows()).toBe(1);
    expect(ctx.pending()).toBeNull();
  });

  it('a completion recorded before its reply was lost is shown as recorded, not sent again (DQ-STATE-074)', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    ctx.server.nextComplete = 'lost-after-record';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.store.getState()).toMatchObject({ completion: 'confirmed', completionReconciled: true });
    expect(ctx.pending()).toBeNull();
  });

  it('an unresolvable completion goes to reconciliation with its reference kept, then resolves by a read', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    ctx.server.nextComplete = 'lost-after-record';
    ctx.server.statusFails = true;

    expect(await ctx.controller.continueAfterFeedback()).toBe('reconcile');
    expect(ctx.pending()).toEqual({ ownerUserId: USER, lessonId: LESSON, attemptId: 'attempt-1', idempotencyKey: 'key-1' });

    ctx.server.statusFails = false;
    expect(await ctx.controller.reconcileCompletion()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.pending()).toBeNull();
  });

  it('a completion proven NOT recorded may be sent again, with a fresh key', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    ctx.server.nextComplete = 'lost-before-record';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.store.getState().completionNotRecorded).toBe(true);
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);

    expect(await ctx.controller.complete()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenLastCalledWith({ attemptId: 'attempt-1', idempotencyKey: 'key-2' });
    expect(ctx.store.getState().completion).toBe('confirmed');
  });

  it('a definite completion failure never enters the server-confirmed "answers saved" state', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    ctx.server.nextComplete = 'refused';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    const state = ctx.store.getState();
    expect(state.completion).toBe('failed');
    expect(state.completionNotRecorded).toBe(false);
    expect(ctx.server.getAttemptStatus).not.toHaveBeenCalled();
  });

  it('reconciles an outstanding reference when the lesson is opened, before any new attempt', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    ctx.server.nextComplete = 'lost-after-record';
    ctx.server.statusFails = true;
    await ctx.controller.continueAfterFeedback();

    // A later visit, with the service reachable again.
    ctx.server.statusFails = false;
    const reopened = createLessonController(LESSON, createLessonStore(), ctx.deps);
    await reopened.loadContent();
    expect(ctx.pending()).toBeNull();
    expect(ctx.deps.onProgressChanged).toHaveBeenCalled();
    expect(ctx.server.lessonCompleted).toBe(true);
  });
});

describe('resumable attempts (DQ-STATE-167, DQ-DEC-006)', () => {
  it('resumes an open attempt at the first unanswered question, without a second attempt', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);

    // The learner leaves and comes back: a fresh session over the same server.
    const store = createLessonStore();
    const again = createLessonController(LESSON, store, ctx.deps);
    await again.loadContent();
    expect(await again.start()).toBe('question');
    expect(store.getState()).toMatchObject({ resumed: true, currentQuestionIndex: 1 });
    expect(ctx.server.attempts).toHaveLength(1);
  });

  it('sends a fully answered, uncompleted attempt straight to completion', async () => {
    const ctx = setup();
    await startLesson(ctx);
    for (const q of ['q1', 'q2', 'q3']) {
      await answer(ctx, KEY[q] as number);
      if (q !== 'q3') await ctx.controller.continueAfterFeedback();
    }
    // Left before continuing from the last feedback: completion was never sent.
    const again = createLessonController(LESSON, createLessonStore(), ctx.deps);
    await again.loadContent();
    expect(await again.start()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.server.lessonCompleted).toBe(true);
  });
});

describe('offline blocks every protected write; nothing is queued (DQ-STATE-107, DQ-STATE-108)', () => {
  it('does not start, submit, or complete while offline, and says why', async () => {
    const ctx = setup();
    await ctx.controller.loadContent();
    ctx.setOffline(true);
    expect(await ctx.controller.start()).toBeNull();
    expect(ctx.server.startLessonAttempt).not.toHaveBeenCalled();
    expect(ctx.store.getState().startError?.code).toBe('OFFLINE');

    ctx.setOffline(false);
    await ctx.controller.start();
    ctx.setOffline(true);
    ctx.controller.select(1);
    await ctx.controller.submit();
    expect(ctx.server.submitAnswer).not.toHaveBeenCalled();
    expect(ctx.store.getState()).toMatchObject({ submission: 'failed', selectedOptionIndex: 1 });
    expect(ctx.deps.writePending).not.toHaveBeenCalled();
  });
});

describe('account isolation of the pending reference (DQ-STATE-128)', () => {
  it("discards another account's reference instead of reconciling it", async () => {
    const ctx = setup();
    ctx.setPending({ ownerUserId: 'user-b', lessonId: LESSON, attemptId: 'attempt-of-b', idempotencyKey: 'k' });
    await ctx.controller.loadContent();
    expect(ctx.server.getAttemptStatus).not.toHaveBeenCalled();
    expect(ctx.pending()).toBeNull();
  });
});
