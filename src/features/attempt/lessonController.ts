/**
 * Lesson-loop orchestration: path → lesson → select → submit → server feedback →
 * terminal first-wrong with immediate retry, or perfect-score completion.
 *
 * Authority: `DQ-FLOW-009` to `DQ-FLOW-013`; `DQ-DEC-001`, `DQ-DEC-002`, `DQ-DEC-006`;
 * `06_ARCHITECTURE.md` sections 8, 9, 10; `08_DATA_FRESHNESS_CONTRACT.md` sections
 * 5.1, 7.3, 8, 10.
 *
 * WHO DECIDES WHAT. The server decides correctness, whether the attempt ended, whether
 * a question was the last, and whether the lesson is complete. This module only
 * decides what to ASK next and where to GO next, and it reads both from the server's
 * last reply. It never holds a correct option: the client is never sent one.
 *
 * UNKNOWN OUTCOMES. A write whose reply is lost is never repeated blindly
 * (`08` section 8.1 rule 1). It is recorded as a pending reference, then resolved by
 * `get_attempt_status`, a read:
 *   - answer recorded     → the stored result is fetched back through
 *                           `submit_answer`, which for an already-answered question
 *                           records nothing and returns what it stored
 *                           (`already_answered`, `DQ-STATE-073`). That is the server
 *                           contract's designed reconciliation path — see the
 *                           idempotency note in `submit_answer` — and the only way to
 *                           recover the explanation, which the status read does not
 *                           carry;
 *   - answer not recorded → the learner may send the same selection again, as a
 *                           deliberate action (`DQ-FLOW-010` recovery rules);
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
  LessonContent,
} from '@/services/lessons';

import { firstUnansweredIndex, nextAfterFeedback, type LessonStore } from './lessonState';

/** Where the lesson surface should be after an action. */
export type LessonRoute = 'start' | 'question' | 'attemptEnded' | 'complete' | 'reconcile';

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
};

export type LessonController = ReturnType<typeof createLessonController>;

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
   * `depth` bounds the one re-entry path. Completion reconciliation that finds fewer
   * answers recorded than expected resumes through here, and a resumed attempt with
   * every answer recorded goes on to completion; two contradictory server replies in
   * a row stop at the lesson start instead of looping.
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
      dispatch({
        type: result.error.outcomeKnown ? 'startFailed' : 'startUnknown',
        error: result.error,
      });
      return null;
    }

    const snapshot = result.data;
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
      !snapshot.answeredQuestionIds.every((id) => known.has(id))
    ) {
      dispatch({
        type: 'startFailed',
        error: errorFor('CONTENT_VERSION_MISMATCH', { detail: 'lesson:start:questions' }),
      });
      return null;
    }

    dispatch({ type: 'attemptEstablished', snapshot });

    // A resumed attempt whose every question is answered is open only because its
    // completion was never recorded. Every answer in it was correct — the first wrong
    // one would have closed it — so the next step is completion.
    if (firstUnansweredIndex(content, snapshot.answeredQuestionIds) >= content.questions.length) {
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
      });

      if (result.ok) {
        dispatch({ type: 'answerAccepted', questionId: question.id, result: result.data });
        // A terminal answer updates `lesson_progress` on the server (attempt count).
        if (result.data.attemptEnded) deps.onProgressChanged();
        return null;
      }

      if (!result.error.outcomeKnown) {
        dispatch({ type: 'submitUnknown', error: result.error });
        await rememberUnknown(attempt.attemptId, null);
        // `08` section 8.2: one reconciliation read immediately after.
        return reconcileAnswerInFlight();
      }

      if (result.error.code === 'ATTEMPT_ALREADY_COMPLETED') {
        // The server ended this attempt before this request; the client is behind.
        return reconcileAnswerInFlight();
      }

      dispatch({ type: 'submitFailed', error: result.error });
      return null;
    });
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

    dispatch({ type: 'submitReconciling' });
    const status = await deps.getAttemptStatus(attempt.attemptId);
    if (!status.ok) {
      // Still unresolvable. The pending reference stays for the next trigger.
      dispatch({ type: 'submitUnknown', error: status.error });
      return null;
    }
    await deps.reconcile.clearPending();

    if (status.data.answeredQuestionIds.includes(question.id)) {
      // Recorded. Fetch the stored result; this records nothing (see header).
      const stored = await deps.submitAnswer({
        attemptId: attempt.attemptId,
        questionId: question.id,
        selectedOptionIndex: state.selectedOptionIndex ?? 0,
      });
      if (!stored.ok) {
        dispatch({ type: 'submitUnknown', error: stored.error });
        await rememberUnknown(attempt.attemptId, null);
        return null;
      }
      dispatch({ type: 'answerAccepted', questionId: question.id, result: stored.data });
      if (stored.data.attemptEnded) deps.onProgressChanged();
      return null;
    }

    if (status.data.attemptEnded) {
      // The attempt ended without this answer (for example, on another device).
      deps.onProgressChanged();
      dispatch({
        type: 'attemptEnded',
        correctAnswers: status.data.correctAnswers,
        totalQuestions: status.data.totalQuestions,
      });
      return 'attemptEnded';
    }

    // Not recorded: the learner may send the same selection again, deliberately.
    dispatch({ type: 'submitNotAccepted' });
    return null;
  }

  /** Continue from `DQ-SCR-012`. Idempotent: advances at most once per result. */
  function continueAfterFeedback(): Promise<LessonRoute | null> {
    return submitFlight.run(async () => {
      const state = getState();
      switch (nextAfterFeedback(state)) {
        case null:
          return null;
        case 'ended':
          dispatch({
            type: 'attemptEnded',
            correctAnswers: state.lastResult?.correctAnswers ?? 0,
            totalQuestions: state.lastResult?.totalQuestions ?? 0,
          });
          return 'attemptEnded';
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
      return state.completionResult?.thresholdMet === false ? 'attemptEnded' : 'complete';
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
      // The server holds fewer answers than this client believed. Its record decides.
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

    if (status.data.completionRecorded) {
      return acceptCompletion(
        {
          thresholdMet: status.data.thresholdMet === true,
          correctAnswers: status.data.correctAnswers,
          totalQuestions: status.data.totalQuestions,
          repeat: true,
        },
        true,
      );
    }

    if (status.data.attemptEnded) {
      deps.onProgressChanged();
      dispatch({
        type: 'attemptEnded',
        correctAnswers: status.data.correctAnswers,
        totalQuestions: status.data.totalQuestions,
      });
      return 'attemptEnded';
    }

    if (status.data.answeredQuestionIds.length < status.data.totalQuestions) {
      // Fewer answers are recorded than the client believed: resume from the server.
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
    if (result.thresholdMet) return 'complete';
    dispatch({
      type: 'attemptEnded',
      correctAnswers: result.correctAnswers,
      totalQuestions: result.totalQuestions,
    });
    return 'attemptEnded';
  }

  /** `DQ-SCR-015` "Try again": a NEW attempt, after a fresh content read (`08` 5.1). */
  async function retry(): Promise<LessonRoute | null> {
    if (deps.isOffline()) {
      dispatch({ type: 'startFailed', error: offlineError() });
      return null;
    }
    dispatch({ type: 'attemptCleared' });
    await loadContent();
    return start();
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
    retry,
  };
}
