/**
 * Integration tests for the lesson loop: select → submit → server feedback → the
 * server's next item (a missed question returns later, `DQ-DEC-015`) → completion
 * once every question is answered correctly; energy refusals at 0; plus duplicate and
 * unknown-outcome reconciliation.
 *
 * WHAT THESE PROVE, per `11_TEST_STRATEGY.md` section 2: that the controller drives
 * the server contract correctly. The authoritative system is replaced by an in-memory
 * fake that implements the documented behaviour of `start_lesson_attempt`,
 * `submit_answer`, `complete_lesson_attempt`, and `get_attempt_status` (migration
 * 202610010002) — including the answer key and the queue, which only the fake holds.
 * The real functions are exercised against Postgres by `supabase/tests/03`, `04`, and
 * `05`. Nothing here is device, accessibility, localization, or two-account evidence.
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
  EnergySnapshot,
  LessonContent,
  NextItem,
} from '@/services/lessons';

const LESSON = 'budgeting-101';
const USER = 'user-a';
const ORDER = ['q1', 'q2', 'q3'];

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

type Row = { questionId: string; round: number; isCorrect: boolean; seq: number };

type Attempt = {
  id: string;
  open: boolean;
  rows: Row[];
  thresholdMet: boolean | null;
  completionKey: string | null;
  xpAwarded: number;
};

/** In-memory implementation of the migration-202610010002 contract. */
class FakeServer {
  attempts: Attempt[] = [];
  lessonCompleted = false;
  xpTotal = 0;
  seq = 0;
  rowSeq = 0;
  energy = 25;
  /** One-shot failure injections. */
  nextSubmit: 'lost-after-record' | 'lost-before-record' | null = null;
  nextComplete: 'lost-after-record' | 'lost-before-record' | 'refused' | null = null;
  statusFails = false;

  energySnapshot(): EnergySnapshot {
    return {
      balance: this.energy,
      max: 25,
      nextRefillAt: this.energy < 25 ? '2026-10-01T12:30:00Z' : null,
      serverNow: '2026-10-01T12:00:00Z',
    };
  }

  correct(attempt: Attempt): number {
    return new Set(attempt.rows.filter((r) => r.isCorrect).map((r) => r.questionId)).size;
  }

  /** The server's queue: first pass in order, then the missed question answered longest ago. */
  next(attempt: Attempt): NextItem | null {
    const unanswered = ORDER.find((q) => !attempt.rows.some((r) => r.questionId === q));
    if (unanswered !== undefined) return { questionId: unanswered, round: 1 };
    const missed = ORDER.filter((q) => !attempt.rows.some((r) => r.questionId === q && r.isCorrect))
      .map((q) => {
        const rows = attempt.rows.filter((r) => r.questionId === q);
        return { q, last: Math.max(...rows.map((r) => r.seq)), round: Math.max(...rows.map((r) => r.round)) + 1 };
      })
      .sort((a, b) => a.last - b.last);
    const first = missed[0];
    return first === undefined ? null : { questionId: first.q, round: first.round };
  }

  getLessonContent = jest.fn(async (): Promise<ServiceResult<LessonContent>> => ok(CONTENT));

  startLessonAttempt = jest.fn(async (): Promise<ServiceResult<AttemptSnapshot>> => {
    let attempt = this.attempts.find((a) => a.open);
    const resumed = attempt !== undefined;
    const refuse = (): ServiceResult<never> =>
      fail(errorFor('ALLOWANCE_EXHAUSTED', { detail: 'rpc:start_lesson_attempt:out_of_energy' }));
    if (attempt !== undefined && this.next(attempt) !== null && this.energy === 0) return refuse();
    if (attempt === undefined) {
      if (this.energy === 0) return refuse();
      this.seq += 1;
      attempt = { id: `attempt-${this.seq}`, open: true, rows: [], thresholdMet: null, completionKey: null, xpAwarded: 0 };
      this.attempts.push(attempt);
    }
    return ok({
      attemptId: attempt.id,
      lessonId: LESSON,
      language: 'es',
      contentVersion: 2,
      totalQuestions: 3,
      correctAnswers: this.correct(attempt),
      answeredQuestionIds: [...new Set(attempt.rows.map((r) => r.questionId))],
      next: this.next(attempt),
      resumed,
      energy: this.energySnapshot(),
    });
  });

  submitAnswer = jest.fn(
    async (input: {
      attemptId: string;
      questionId: string;
      selectedOptionIndex: number;
      round: number;
    }): Promise<ServiceResult<AnswerResult>> => {
      const attempt = this.attempts.find((a) => a.id === input.attemptId);
      if (attempt === undefined) return fail(errorFor('ATTEMPT_NOT_FOUND'));
      const reply = (status: 'ok' | 'already_answered', isCorrect: boolean): ServiceResult<AnswerResult> => {
        const next = this.next(attempt);
        return ok({
          isCorrect,
          explanation: `explanation-${input.questionId}`,
          attemptEnded: !attempt.open && attempt.completionKey === null,
          correctAnswers: this.correct(attempt),
          totalQuestions: 3,
          isFinalQuestion: next === null,
          alreadyAccepted: status === 'already_answered',
          correctOptionIndex: KEY[input.questionId] ?? null,
          round: input.round,
          next,
          energy: this.energySnapshot(),
        });
      };

      const existing = attempt.rows.find((r) => r.questionId === input.questionId && r.round === input.round);
      if (existing !== undefined) return reply('already_answered', existing.isCorrect);
      if (!attempt.open) return fail(errorFor('ATTEMPT_ALREADY_COMPLETED'));
      const expected = this.next(attempt);
      if (expected === null || expected.questionId !== input.questionId || expected.round !== input.round) {
        return fail(errorFor('VALIDATION_FAILED', { detail: 'rpc:submit_answer:question_not_expected' }));
      }
      if (this.energy === 0) {
        return fail(errorFor('ALLOWANCE_EXHAUSTED', { detail: 'rpc:submit_answer:out_of_energy' }));
      }

      if (this.nextSubmit === 'lost-before-record') {
        this.nextSubmit = null;
        return unknown();
      }
      const isCorrect = input.selectedOptionIndex === KEY[input.questionId];
      attempt.rows.push({ questionId: input.questionId, round: input.round, isCorrect, seq: ++this.rowSeq });
      this.energy = Math.max(0, this.energy - (isCorrect ? 1 : 2));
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
        return ok({
          thresholdMet: attempt.thresholdMet === true,
          correctAnswers: this.correct(attempt),
          totalQuestions: 3,
          repeat: true,
          xpAwarded: attempt.xpAwarded,
          xpTotal: this.xpTotal,
        });
      }
      if (this.next(attempt) !== null) {
        return fail(errorFor('VALIDATION_FAILED', { detail: 'rpc:complete_lesson_attempt:attempt_incomplete' }));
      }
      if (this.nextComplete === 'lost-before-record') {
        this.nextComplete = null;
        return unknown();
      }
      if (this.nextComplete === 'refused') {
        this.nextComplete = null;
        return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'test' }));
      }
      attempt.thresholdMet = true;
      attempt.open = false;
      attempt.completionKey = input.idempotencyKey;
      // DQ-DEC-023, as the server decides it: 10 for the lesson's first completion, 0 after.
      attempt.xpAwarded = this.lessonCompleted ? 0 : 10;
      this.xpTotal += attempt.xpAwarded;
      this.lessonCompleted = true;
      if (this.nextComplete === 'lost-after-record') {
        this.nextComplete = null;
        return unknown();
      }
      return ok({
        thresholdMet: true,
        correctAnswers: this.correct(attempt),
        totalQuestions: 3,
        repeat: false,
        xpAwarded: attempt.xpAwarded,
        xpTotal: this.xpTotal,
      });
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
      correctAnswers: this.correct(attempt),
      totalQuestions: 3,
      answeredQuestionIds: [...new Set(attempt.rows.map((r) => r.questionId))],
      answers: attempt.rows.map((r) => ({ questionId: r.questionId, round: r.round, isCorrect: r.isCorrect })),
      next: attempt.open ? this.next(attempt) : null,
      lessonCompleted: this.lessonCompleted,
      energy: this.energySnapshot(),
      xpAwarded: attempt.xpAwarded,
      xpTotal: this.xpTotal,
    });
  });

  answerRows(): number {
    return this.attempts.reduce((n, a) => n + a.rows.length, 0);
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
    onEnergy: jest.fn(),
    onEnergyStale: jest.fn(),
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

/** The question on screen, and its round. */
function onScreen(ctx: ReturnType<typeof setup>): { id: string; round: number } {
  const state = ctx.store.getState();
  return { id: CONTENT.questions[state.currentQuestionIndex]?.id ?? 'none', round: state.currentRound };
}

async function answerAllCorrectly(ctx: ReturnType<typeof setup>): Promise<void> {
  await startLesson(ctx);
  for (const q of ORDER) {
    await answer(ctx, KEY[q] as number);
    if (q !== 'q3') await ctx.controller.continueAfterFeedback();
  }
  expect(ctx.store.getState().lastResult?.isFinalQuestion).toBe(true);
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

  it('sends the selected option and its round exactly once, however many times submit is pressed (DQ-STATE-006)', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.controller.select(KEY.q1 as number);
    await Promise.all([ctx.controller.submit(), ctx.controller.submit(), ctx.controller.submit()]);
    expect(ctx.server.submitAnswer).toHaveBeenCalledTimes(1);
    expect(ctx.server.submitAnswer).toHaveBeenCalledWith({
      attemptId: 'attempt-1',
      questionId: 'q1',
      selectedOptionIndex: KEY.q1,
      round: 1,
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
    expect(wrong).toMatchObject({ isCorrect: false, explanation: 'explanation-q1', attemptEnded: false });
  });

  it('advances through questions only on continue, one question per result', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);
    await Promise.all([ctx.controller.continueAfterFeedback(), ctx.controller.continueAfterFeedback()]);
    expect(ctx.store.getState().currentQuestionIndex).toBe(1);
  });
});

describe('a mistake returns the question instead of ending the attempt (DQ-DEC-015)', () => {
  it('continues the first pass after a mistake, then asks the missed question again', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, WRONG.q1 as number);
    expect(await ctx.controller.continueAfterFeedback()).toBe('question');
    expect(onScreen(ctx)).toEqual({ id: 'q2', round: 1 });

    await answer(ctx, KEY.q2 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q3 as number);
    // q3 was answered correctly, but q1 is still to be answered correctly.
    expect(ctx.store.getState().lastResult?.isFinalQuestion).toBe(false);
    expect(await ctx.controller.continueAfterFeedback()).toBe('question');
    expect(onScreen(ctx)).toEqual({ id: 'q1', round: 2 });
    expect(ctx.server.completeLessonAttempt).not.toHaveBeenCalled();
  });

  it('completes once the re-asked question is answered correctly, in the same attempt', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, WRONG.q1 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q2 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q3 as number);
    await ctx.controller.continueAfterFeedback();
    // Wrong again: it comes back again, as round 3.
    await answer(ctx, WRONG.q1 as number);
    await ctx.controller.continueAfterFeedback();
    expect(onScreen(ctx)).toEqual({ id: 'q1', round: 3 });

    expect((await answer(ctx, KEY.q1 as number))?.isFinalQuestion).toBe(true);
    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.server.attempts).toHaveLength(1);
    expect(ctx.server.lessonCompleted).toBe(true);
    // 25 − (2 + 1 + 1 + 2 + 1) = 18, as the server counted it; the client only relayed it.
    expect(ctx.deps.onEnergy).toHaveBeenLastCalledWith(expect.objectContaining({ balance: 18 }));
  });
});

describe('energy (DQ-DEC-015)', () => {
  it('passes every server energy reading on, and computes none itself', async () => {
    const ctx = setup();
    await startLesson(ctx);
    expect(ctx.deps.onEnergy).toHaveBeenLastCalledWith(expect.objectContaining({ balance: 25 }));
    await answer(ctx, WRONG.q1 as number);
    expect(ctx.deps.onEnergy).toHaveBeenLastCalledWith(expect.objectContaining({ balance: 23 }));
  });

  it('at 0, keeps the learner at the same question with the same choice, and re-reads energy', async () => {
    const ctx = setup();
    await startLesson(ctx);
    ctx.server.energy = 0;
    await answer(ctx, KEY.q1 as number);

    const state = ctx.store.getState();
    expect(state.submission).toBe('failed');
    expect(state.submissionError?.code).toBe('ALLOWANCE_EXHAUSTED');
    expect(state.selectedOptionIndex).toBe(KEY.q1);
    expect(onScreen(ctx)).toEqual({ id: 'q1', round: 1 });
    expect(ctx.deps.onEnergyStale).toHaveBeenCalled();
    expect(ctx.server.answerRows()).toBe(0);
    expect(ctx.pending()).toBeNull();

    // Energy returns: the same choice is sent, deliberately.
    ctx.server.energy = 1;
    await ctx.controller.submit();
    expect(ctx.store.getState().lastResult).toMatchObject({ questionId: 'q1', isCorrect: true });
  });

  it('cannot start at 0, and creates nothing', async () => {
    const ctx = setup();
    ctx.server.energy = 0;
    await ctx.controller.loadContent();
    expect(await ctx.controller.start()).toBeNull();
    expect(ctx.store.getState().startError?.code).toBe('ALLOWANCE_EXHAUSTED');
    expect(ctx.server.attempts).toHaveLength(0);
    expect(ctx.deps.onEnergyStale).toHaveBeenCalled();
  });

  it('finishes an attempt with nothing left to answer, even at 0', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
    ctx.server.energy = 0;
    // Left before continuing from the last feedback; back later with no energy.
    const again = createLessonController(LESSON, createLessonStore(), ctx.deps);
    await again.loadContent();
    expect(await again.start()).toBe('complete');
    expect(ctx.server.lessonCompleted).toBe(true);
  });
});

describe('completion (DQ-CAP-030 restated, 08 section 7.3)', () => {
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
    expect(result).toMatchObject({ isCorrect: false, alreadyAccepted: true, round: 1 });
    expect(ctx.server.answerRows()).toBe(1);
    // Spent once, not twice.
    expect(ctx.server.energy).toBe(23);
    expect(ctx.pending()).toBeNull();
  });

  it('a lost reply for a re-asked question resolves by its round, not by an earlier answer', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, WRONG.q1 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q2 as number);
    await ctx.controller.continueAfterFeedback();
    await answer(ctx, KEY.q3 as number);
    await ctx.controller.continueAfterFeedback();

    ctx.server.nextSubmit = 'lost-after-record';
    const result = await answer(ctx, KEY.q1 as number);
    expect(result).toMatchObject({ questionId: 'q1', round: 2, isCorrect: true, isFinalQuestion: true });
    expect(ctx.server.answerRows()).toBe(4);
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

  it('follows the server when its queue moved on without this surface (another device)', async () => {
    const ctx = setup();
    await startLesson(ctx);
    // q1 answered elsewhere, then q2 as well: this surface still shows q1, round 1.
    await ctx.server.submitAnswer({ attemptId: 'attempt-1', questionId: 'q1', selectedOptionIndex: KEY.q1 as number, round: 1 });
    await ctx.server.submitAnswer({ attemptId: 'attempt-1', questionId: 'q2', selectedOptionIndex: KEY.q2 as number, round: 1 });
    ctx.server.submitAnswer.mockClear();

    ctx.controller.select(WRONG.q1 as number);
    await ctx.controller.submit();
    // (q1, 1) is recorded: the other device's result is shown, not overwritten.
    expect(ctx.store.getState().lastResult).toMatchObject({ questionId: 'q1', isCorrect: true, alreadyAccepted: true });
    expect(ctx.server.answerRows()).toBe(2);
    // Continuing follows the server's next item, q3.
    expect(await ctx.controller.continueAfterFeedback()).toBe('question');
    expect(onScreen(ctx)).toEqual({ id: 'q3', round: 1 });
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
    await answerAllCorrectly(ctx);
    ctx.server.nextComplete = 'lost-after-record';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.store.getState()).toMatchObject({ completion: 'confirmed', completionReconciled: true });
    expect(ctx.pending()).toBeNull();
  });

  it('XP after a lost completion reply is the stored award, read back, not a second award (DQ-CAP-024)', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
    ctx.server.nextComplete = 'lost-after-record';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.server.completeLessonAttempt).toHaveBeenCalledTimes(1);
    expect(ctx.store.getState().completionResult).toMatchObject({ xpAwarded: 10, xpTotal: 10 });
    expect(ctx.server.xpTotal).toBe(10);
  });

  it('XP shown is the server figure: 10 for the first completion (DQ-DEC-023)', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    expect(ctx.store.getState().completionResult).toMatchObject({ repeat: false, xpAwarded: 10, xpTotal: 10 });
  });

  it('an unresolvable completion goes to reconciliation with its reference kept, then resolves by a read', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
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
    await answerAllCorrectly(ctx);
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
    await answerAllCorrectly(ctx);
    ctx.server.nextComplete = 'refused';

    expect(await ctx.controller.continueAfterFeedback()).toBe('complete');
    const state = ctx.store.getState();
    expect(state.completion).toBe('failed');
    expect(state.completionNotRecorded).toBe(false);
    expect(ctx.server.getAttemptStatus).not.toHaveBeenCalled();
  });

  it('reconciles an outstanding reference when the lesson is opened, before any new attempt', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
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

describe('an attempt ended under DQ-DEC-001 (recorded before energy)', () => {
  it('is left for the lesson start, where starting again creates a new attempt', async () => {
    const ctx = setup();
    await startLesson(ctx);
    // The server holds this attempt as ended by a wrong answer under the old rule.
    const old = ctx.server.attempts[0] as Attempt;
    old.open = false;
    old.thresholdMet = false;

    ctx.controller.select(KEY.q1 as number);
    expect(await ctx.controller.submit()).toBe('start');
    expect(ctx.store.getState().attempt).toBeNull();

    expect(await ctx.controller.start()).toBe('question');
    expect(ctx.store.getState().attempt?.attemptId).toBe('attempt-2');
  });
});

describe('resumable attempts (DQ-STATE-167, DQ-DEC-006)', () => {
  it('resumes an open attempt at the server next item, without a second attempt', async () => {
    const ctx = setup();
    await startLesson(ctx);
    await answer(ctx, KEY.q1 as number);

    // The learner leaves and comes back: a fresh session over the same server.
    const store = createLessonStore();
    const again = createLessonController(LESSON, store, ctx.deps);
    await again.loadContent();
    expect(await again.start()).toBe('question');
    expect(store.getState()).toMatchObject({ resumed: true, currentQuestionIndex: 1, currentRound: 1 });
    expect(ctx.server.attempts).toHaveLength(1);
  });

  it('sends a fully answered, uncompleted attempt straight to completion', async () => {
    const ctx = setup();
    await answerAllCorrectly(ctx);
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
