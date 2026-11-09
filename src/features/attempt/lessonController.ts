/**
 * Lesson-loop orchestration: path → lesson → select → submit → server feedback →
 * continue to the server's next item (a missed question returns later) → completion
 * once every question has been answered correctly.
 *
 * Authority: `DQ-FLOW-009` to `DQ-FLOW-013`; `DQ-DEC-015` (energy; supersedes
 * `DQ-DEC-001` and `DQ-DEC-002`), `DQ-DEC-006`; `06_ARCHITECTURE.md` sections 8, 9,
 * 10; `08_DATA_FRESHNESS_CONTRACT.md` sections 5.1, 7.3, 8, 10.
 *
 * WHO DECIDES WHAT. The server decides correctness, what is asked next (and which
 * missed question returns), whether a question was the last, whether the lesson is
 * complete, and the energy balance. This module only decides where to GO next, and it
 * reads that from the server's last reply.
 *
 * ENERGY. A start or an answer refused at 0 energy is `ALLOWANCE_EXHAUSTED`: nothing
 * was recorded, the selection is kept, and the energy read is refreshed so the surface
 * can show when the next unit is due (`DQ-STATE-196`). The learner continues at the
 * same question once energy returns. Replies that carry energy seed the cache directly.
 *
 * UNKNOWN OUTCOMES. A write whose reply is lost is never repeated blindly
 * (`08` section 8.1 rule 1). It is recorded as a pending reference, then resolved by
 * `get_attempt_status`, a read:
 *   - answer recorded     → the stored result is fetched back through
 *                           `submit_answer` with the same round, which for a recorded
 *                           round records nothing and spends nothing
 *                           (`already_answered`, `DQ-STATE-073`). That is the server
 *                           contract's designed reconciliation path, and the only way
 *                           to recover the explanation, which the status read does not
 *                           carry;
 *   - answer not recorded → the learner may send the same selection again, as a
 *                           deliberate action (`DQ-FLOW-010` recovery rules) — or, if
 *                           the server's queue has moved on, the surface follows it;
 *   - completion recorded → the recorded result is shown (`DQ-STATE-074`);
 *   - not recorded        → completion may be sent again with a new key (rule 5);
 *   - read failed         → still unknown; the reference stays for the next trigger.
 *
 * An unknown START is the one exception, and is reconciled by starting again: the
 * server keeps at most one open attempt per learner per lesson and returns it as
 * `resumed`, so a second start cannot create a second attempt (`DQ-FLOW-009`
 * recovery rules: "A duplicate lesson-start request must not create conflicting
 * active attempts").
 *
 * AN ATTEMPT ENDED UNDER `DQ-DEC-001`. Attempts recorded before energy may have been
 * ended by a wrong answer. Such an attempt cannot continue; the surface returns to the
 * lesson start, where starting creates a new attempt. `DQ-SCR-015` is retired.
 *
 * Every write is single-flight (`DQ-STATE-006`) and is refused while observed
 * connectivity is offline (`DQ-STATE-107`, `DQ-STATE-108`): nothing is queued.
 *
 * Routes are returned rather than navigated to, so route files stay free of business
 * logic (`06` section 5 rule 1) and this module stays testable without a navigator.
 */

import { errorFor, type AppError, type ServiceResult } from '@/lib/errors';
import type { Language } from '@/lib/language';
import type { PendingReconciliation } from '@/lib/localStore';
import { createSingleFlight } from '@/lib/singleFlight';
import {
  reconcilePendingReference,
  type ReconcileDeps,
} from '@/hooks/usePendingReconciliation';
import type {
  AnswerResult,
  AttemptSnapshot,
  AttemptStatus,
  CompletionResult,
  EnergySnapshot,
  LessonContent,
} from '@/services/lessons';

import { nextAfterFeedback, type LessonStore } from './lessonState';

/** Where the lesson surface should be after an action. */
export type LessonRoute = 'start' | 'question' | 'complete' | 'reconcile';

export type LessonDeps = {
  userId: () => string | null;
  /** The learner's current interface language, used for content on entry. */
  language: () => Language;
  /** Observed connectivity only (`06` section 8 prohibition 5). */
  isOffline: () => boolean;
  getLessonContent: (lessonId: string, language: Language) => Promise<ServiceResult<LessonContent>>;
  startLessonAttempt: (lessonId: string, language: Language) => Promise<ServiceResult<AttemptSnapshot>>;
  submitAnswer: (input: {
    attemptId: string;
    questionId: string;
    selectedOptionIndex: number;
    round: number;
  }) => Promise<ServiceResult<AnswerResult>>;
  completeLessonAttempt: (input: {
    attemptId: string;
    idempotencyKey: string;
  }) => Promise<ServiceResult<CompletionResult>>;
  getAttemptStatus: (attemptId: string) => Promise<ServiceResult<AttemptStatus>>;
  writePending: (reference: PendingReconciliation) => Promise<boolean>;
  reconcile: ReconcileDeps;
  newIdempotencyKey: () => string;
  /** Invalidate every read that depends on progress (`08` section 7, by fact). */
  onProgressChanged: () => void;
  /** A reply carried the server's energy: put it in the cache (`08` section 7.1). */
  onEnergy: (energy: EnergySnapshot) => void;
  /** The server refused at 0 energy: re-read energy for the time the next unit is due. */
  onEnergyStale: () => void;
};

export type LessonController = ReturnType<typeof createLessonController>;

const isQueueBehind = (error: AppError): boolean =>
  error.detail?.endsWith(':question_not_expected') === true;

export function createLessonController(lessonId: string, store: LessonStore, deps: LessonDeps) {
  const { dispatch, getState } = store;

  const startFlight = createSingleFlight<LessonRoute | null>();
  const submitFlight = createSingleFlight<LessonRoute | null>();
  const completeFlight = createSingleFlight<LessonRoute | null>();

  const offlineError = (): AppError => errorFor('OFFLINE', { detail: 'lesson:offline' });

  /** `DQ-SCR-010` on entry: reconcile anything outstanding, then a fresh content read. */
  async function loadContent(): Promise<void> {
    dispatch({ type: 'contentRequested' });

    // `08` section 8.2: "Learner opens the affected lesson — Reconcile before
    // creating a new attempt."
    const userId = deps.userId();
    if (userId !== null) {
      const outcome = await reconcilePendingReference(deps.reconcile, userId, lessonId);
      if (outcome.kind === 'resolved') deps.onProgressChanged();
      if (outcome.kind === 'unresolved') dispatch({ type: 'pendingUnresolved' });
    }

    // `08` section 5.1: always a fresh authoritative read, never reused from the path.
    const result = await deps.getLessonContent(lessonId, deps.language());
    if (result.ok) dispatch({ type: 'contentLoaded', content: result.data });
    else dispatch({ type: 'contentFailed', error: result.error });
  }

  /** Create the attempt, or resume the open one. Also reconciles an unknown start. */
  function start(): Promise<LessonRoute | null> {
    return startFlight.run(() => startInFlight(0));
  }

  /**
   * `depth` bounds the one re-entry path. Completion reconciliation that finds a
   * question still to answer resumes through here, and a resumed attempt with nothing
   * left to answer goes on to completion; two contradictory server replies in a row
   * stop at the lesson start instead of looping.
   */
  async function startInFlight(depth: number): Promise<LessonRoute | null> {
    const state = getState();
    if (state.content === null || state.pendingUnresolved) return null;
    if (deps.isOffline()) {
      // `DQ-STATE-108`: never a local-only attempt.
      dispatch({ type: 'startFailed', error: offlineError() });
      return null;
    }

    dispatch({ type: 'startRequested' });
    const result = await deps.startLessonAttempt(lessonId, state.content.language);
    if (!result.ok) {
      if (result.error.code === 'ALLOWANCE_EXHAUSTED') deps.onEnergyStale();
      dispatch({
        type: result.error.outcomeKnown ? 'startFailed' : 'startUnknown',
        error: result.error,
      });
      return null;
    }

    const snapshot = result.data;
    if (snapshot.energy !== null) deps.onEnergy(snapshot.energy);
    let content = state.content;

    // A resumed attempt keeps the language and version it was started under. Read the
    // content that matches it; never score an attempt against other content.
    if (snapshot.language !== content.language || snapshot.contentVersion !== content.contentVersion) {
      const reread = await deps.getLessonContent(lessonId, snapshot.language);
      if (!reread.ok) {
        dispatch({ type: 'startFailed', error: reread.error });
        return null;
      }
      content = reread.data;
      dispatch({ type: 'contentLoaded', content });
      if (content.contentVersion !== snapshot.contentVersion) {
        dispatch({
          type: 'startFailed',
          error: errorFor('CONTENT_VERSION_MISMATCH', { detail: 'lesson:start:version' }),
        });
        return null;
      }
    }

    const known = new Set(content.questions.map((q) => q.id));
    if (
      snapshot.totalQuestions !== content.questions.length ||
      !snapshot.answeredQuestionIds.every((id) => known.has(id)) ||
      (snapshot.next !== null && !known.has(snapshot.next.questionId))
    ) {
      dispatch({
        type: 'startFailed',
        error: errorFor('CONTENT_VERSION_MISMATCH', { detail: 'lesson:start:questions' }),
      });
      return null;
    }

    dispatch({ type: 'attemptEstablished', snapshot });

    // A resumed attempt with nothing left to answer is open only because its
    // completion was never recorded: every question has been answered correctly.
    if (snapshot.next === null) {
      return depth === 0 ? completeInFlight(depth + 1) : 'start';
    }
    return 'question';
  }

  function select(index: number): void {
    dispatch({ type: 'optionSelected', index });
  }

  /** Submit the selected option. Selection alone never reaches this (`DQ-CAP-017`). */
  function submit(): Promise<LessonRoute | null> {
    return submitFlight.run(async () => {
      const state = getState();
      const attempt = state.attempt;
      const question = state.content?.questions[state.currentQuestionIndex];
      if (attempt === null || question === undefined || state.selectedOptionIndex === null) return null;
      if (state.lastResult !== null) return null;

      if (deps.isOffline()) {
        // `DQ-STATE-107`: nothing is sent, and the selection is kept.
        dispatch({ type: 'submitFailed', error: offlineError() });
        return null;
      }

      const selectedOptionIndex = state.selectedOptionIndex;
      dispatch({ type: 'submitRequested' });
      const result = await deps.submitAnswer({
        attemptId: attempt.attemptId,
        questionId: question.id,
        selectedOptionIndex,
        round: state.currentRound,
      });

      if (result.ok) {
        acceptAnswer(question.id, result.data);
        return null;
      }

      if (!result.error.outcomeKnown) {
        dispatch({ type: 'submitUnknown', error: result.error });
        await rememberUnknown(attempt.attemptId, null);
        // `08` section 8.2: one reconciliation read immediately after.
        return reconcileAnswerInFlight();
      }

      if (result.error.code === 'ATTEMPT_ALREADY_COMPLETED' || isQueueBehind(result.error)) {
        // The server is ahead of this surface; its record decides.
        return reconcileAnswerInFlight();
      }

      if (result.error.code === 'ALLOWANCE_EXHAUSTED') deps.onEnergyStale();
      dispatch({ type: 'submitFailed', error: result.error });
      return null;
    });
  }

  function acceptAnswer(questionId: string, result: AnswerResult): void {
    dispatch({ type: 'answerAccepted', questionId, result });
    deps.onEnergy(result.energy);
  }

  /** `DQ-STATE-072` → an authoritative read, then the recorded result or a clean resend. */
  function reconcileAnswer(): Promise<LessonRoute | null> {
    return submitFlight.run(reconcileAnswerInFlight);
  }

  async function reconcileAnswerInFlight(): Promise<LessonRoute | null> {
    const state = getState();
    const attempt = state.attempt;
    const question = state.content?.questions[state.currentQuestionIndex];
    if (attempt === null || question === undefined) return null;
    const round = state.currentRound;

    dispatch({ type: 'submitReconciling' });
    const status = await deps.getAttemptStatus(attempt.attemptId);
    if (!status.ok) {
      // Still unresolvable. The pending reference stays for the next trigger.
      dispatch({ type: 'submitUnknown', error: status.error });
      return null;
    }
    await deps.reconcile.clearPending();
    deps.onEnergy(status.data.energy);

    if (status.data.answers.some((a) => a.questionId === question.id && a.round === round)) {
      // Recorded. Fetch the stored result; this records and spends nothing (see header).
      const stored = await deps.submitAnswer({
        attemptId: attempt.attemptId,
        questionId: question.id,
        selectedOptionIndex: state.selectedOptionIndex ?? 0,
        round,
      });
      if (!stored.ok) {
        dispatch({ type: 'submitUnknown', error: stored.error });
        await rememberUnknown(attempt.attemptId, null);
        return null;
      }
      acceptAnswer(question.id, stored.data);
      return null;
    }

    if (status.data.attemptEnded) {
      // Ended without this answer: an attempt closed under `DQ-DEC-001`.
      return leaveEndedAttempt();
    }

    const next = status.data.next;
    if (next !== null && next.questionId === question.id && next.round === round) {
      // Not recorded, and still the item the server expects: the learner may send the
      // same selection again, deliberately.
      dispatch({ type: 'submitNotAccepted' });
      return null;
    }

    // The server's queue moved on without this surface. Follow it.
    dispatch({
      type: 'queueResynced',
      queue: {
        next,
        correctAnswers: status.data.correctAnswers,
        answeredQuestionIds: status.data.answeredQuestionIds,
      },
    });
    return next === null ? complete() : 'question';
  }

  /** Continue from `DQ-SCR-012`. Idempotent: advances at most once per result. */
  function continueAfterFeedback(): Promise<LessonRoute | null> {
    return submitFlight.run(async () => {
      switch (nextAfterFeedback(getState())) {
        case null:
          return null;
        case 'ended':
          return leaveEndedAttempt();
        case 'complete':
          return complete();
        case 'next':
          dispatch({ type: 'advanced' });
          return 'question';
      }
    });
  }

  /** Record completion (`DQ-FLOW-013`, `08` section 7.3). */
  function complete(): Promise<LessonRoute | null> {
    return completeFlight.run(() => completeInFlight(0));
  }

  async function completeInFlight(depth: number): Promise<LessonRoute | null> {
    const state = getState();
    const attempt = state.attempt;
    if (attempt === null) return null;
    if (state.completion === 'confirmed') {
      return state.completionResult?.thresholdMet === false ? 'start' : 'complete';
    }

    if (deps.isOffline()) {
      dispatch({ type: 'completionFailed', error: offlineError() });
      return 'complete';
    }

    // One key per completion intent. A definite failure keeps it — the server answers
    // a repeat for the same attempt with the stored result, so reuse is safe — and only
    // a proven "not recorded" clears it for a fresh one.
    const key = state.completionKey ?? deps.newIdempotencyKey();
    dispatch({ type: 'completionRequested', idempotencyKey: key });

    // Written BEFORE sending: if the process dies mid-request, the next launch has a
    // reference to reconcile (`08` section 8.2) rather than nothing.
    await rememberUnknown(attempt.attemptId, key);

    const result = await deps.completeLessonAttempt({ attemptId: attempt.attemptId, idempotencyKey: key });
    if (result.ok) {
      await deps.reconcile.clearPending();
      return acceptCompletion(result.data, false);
    }

    if (!result.error.outcomeKnown) {
      dispatch({ type: 'completionUnknown', error: result.error });
      return reconcileCompletionInFlight(depth);
    }

    if (result.error.detail?.endsWith(':attempt_incomplete') === true) {
      // The server has a question still to ask. Its record decides.
      return reconcileCompletionInFlight(depth);
    }

    // A definite refusal: nothing changed, so there is nothing to reconcile later.
    await deps.reconcile.clearPending();
    dispatch({ type: 'completionFailed', error: result.error });
    return 'complete';
  }

  /** `DQ-SCR-016`: resolve an unknown completion by an authoritative read. */
  function reconcileCompletion(): Promise<LessonRoute | null> {
    return completeFlight.run(() => reconcileCompletionInFlight(0));
  }

  async function reconcileCompletionInFlight(depth: number): Promise<LessonRoute | null> {
    const attempt = getState().attempt;
    if (attempt === null) return null;

    dispatch({ type: 'completionReconciling' });
    const status = await deps.getAttemptStatus(attempt.attemptId);
    if (!status.ok) {
      dispatch({ type: 'completionUnknown', error: status.error });
      return 'reconcile';
    }
    await deps.reconcile.clearPending();
    deps.onEnergy(status.data.energy);

    if (status.data.completionRecorded) {
      return acceptCompletion(
        {
          thresholdMet: status.data.thresholdMet === true,
          correctAnswers: status.data.correctAnswers,
          totalQuestions: status.data.totalQuestions,
          repeat: true,
          // The stored award, read back (DQ-CAP-024 criterion 5); never recomputed here.
          xpAwarded: status.data.xpAwarded,
          xpTotal: status.data.xpTotal,
        },
        true,
      );
    }

    if (status.data.attemptEnded) {
      return leaveEndedAttempt();
    }

    if (status.data.next !== null) {
      // A question is still to be answered: resume from the server.
      return depth === 0 ? startInFlight(depth + 1) : 'start';
    }

    dispatch({ type: 'completionNotRecorded' });
    return 'complete';
  }

  function acceptCompletion(result: CompletionResult, reconciled: boolean): LessonRoute {
    dispatch({ type: 'completionAccepted', result, reconciled });
    // `08` section 7.3 step 5: progress and the path are invalidated while the learner
    // reads the completion surface, which renders from THIS reply.
    deps.onProgressChanged();
    // Not met only for an attempt ended under `DQ-DEC-001`.
    return result.thresholdMet ? 'complete' : leaveEndedAttempt();
  }

  /**
   * An attempt the server ended under `DQ-DEC-001` cannot continue. Clear it and return
   * to the lesson start; starting there creates a new attempt (`DQ-SCR-015` retired).
   */
  function leaveEndedAttempt(): LessonRoute {
    deps.onProgressChanged();
    dispatch({ type: 'attemptCleared' });
    return 'start';
  }

  async function rememberUnknown(attemptId: string, idempotencyKey: string | null): Promise<void> {
    const userId = deps.userId();
    if (userId === null) return;
    await deps.writePending({ ownerUserId: userId, lessonId, attemptId, idempotencyKey });
  }

  return {
    loadContent,
    start,
    select,
    submit,
    reconcileAnswer,
    continueAfterFeedback,
    complete,
    reconcileCompletion,
  };
}
