/**
 * The lesson reducer.
 *
 * Authority: `06_ARCHITECTURE.md` section 8 (state ownership) and section 8.1:
 * "The reducer must not contain a function that decides correctness, computes an XP
 * amount, decides completion, or derives the mistake allowance. It holds what the
 * server returned. `submission: "unknown"` is a first-class state, not an error
 * case, because `DQ-STATE-072` requires it."
 *
 * This file honours that literally. It never decides correctness — the client is never
 * sent a correct option before it has answered — and every correctness, final-question,
 * and completion fact below is copied from a server response.
 *
 * WHAT IS ASKED NEXT (`DQ-DEC-015`). A wrong answer no longer ends the attempt: the
 * question comes back after the first pass, until it is answered correctly. The server
 * owns that queue and names the next item — a question and its round — in every
 * attempt reply. This reducer holds that item and nothing else; it does not order,
 * count, or re-ask anything itself.
 *
 * Energy is not held here. It is account state shared by the path and the lesson, so
 * it lives in the query cache (`useEnergy`), seeded from the replies by the controller.
 *
 * Differences from the section 8.1 sketch:
 *   - no `serverRemainingAllowance`: energy is in the query cache (above);
 *   - `lastResult` carries the explanation text itself rather than an
 *     `explanationKey`, because `submit_answer` returns localized curriculum text
 *     from the database, not an interface-copy key (`06` section 11 rule 2);
 *   - the completion write has its own write phase, because `08` section 7.3
 *     distinguishes a definite completion failure from an unknown one.
 *
 * The store at the bottom is a synchronous holder for this reducer. The controller
 * reads state immediately after dispatching; React state would still hold the
 * previous value at that point.
 */

import type { AppError } from '@/lib/errors';
import type { Language } from '@/lib/language';
import type {
  AnswerResult,
  AttemptSnapshot,
  CompletionResult,
  LessonContent,
  NextItem,
} from '@/services/lessons';

/** Transient write status. `unknown` is `DQ-STATE-072`; `reconciling` is its read. */
export type WritePhase = 'idle' | 'submitting' | 'failed' | 'unknown' | 'reconciling';

export type AttemptRef = {
  attemptId: string;
  contentVersion: number;
  language: Language;
  totalQuestions: number;
};

export type LastResult = AnswerResult & { questionId: string };

export type LessonState = {
  content: LessonContent | null;
  contentStatus: 'idle' | 'loading' | 'ready' | 'error';
  contentError: AppError | null;
  /** An earlier unknown outcome for this lesson could not be resolved yet. */
  pendingUnresolved: boolean;

  startStatus: WritePhase;
  startError: AppError | null;

  attempt: AttemptRef | null;
  /** The server returned an existing open attempt (`DQ-STATE-167`). */
  resumed: boolean;
  /** Question identifiers the server has recorded an answer for, in this attempt. */
  answeredQuestionIds: string[];
  /** Questions the server has recorded as answered correctly — each counts once. */
  correctAnswers: number;
  /**
   * Index into `content.questions` of the question on screen: the server's `next`
   * item. Equal to the number of questions when the server named none.
   */
  currentQuestionIndex: number;
  /** The round of the question on screen: 1 on the first pass, higher when re-asked. */
  currentRound: number;
  /** Local only, never persisted, never authoritative (`08` section 7.2). */
  selectedOptionIndex: number | null;

  submission: WritePhase;
  submissionError: AppError | null;
  /** Reconciliation proved the last submission was NOT recorded (`DQ-STATE-071`). */
  submissionNotAccepted: boolean;
  /** Exactly what `submit_answer` returned for the question on screen. */
  lastResult: LastResult | null;

  completion: WritePhase | 'confirmed';
  completionKey: string | null;
  completionError: AppError | null;
  /**
   * Reconciliation proved the completion was NOT recorded; it may be sent again.
   * Only ever set after `get_attempt_status` read every question as answered correctly
   * (see `reconcileCompletionInFlight`), so it also means the server has confirmed the
   * answers are saved — which the completion surface may then say.
   */
  completionNotRecorded: boolean;
  completionResult: CompletionResult | null;
  /** The result came from an authoritative read, not the original reply (`DQ-STATE-074`). */
  completionReconciled: boolean;
};

export const initialLessonState: LessonState = {
  content: null,
  contentStatus: 'idle',
  contentError: null,
  pendingUnresolved: false,
  startStatus: 'idle',
  startError: null,
  attempt: null,
  resumed: false,
  answeredQuestionIds: [],
  correctAnswers: 0,
  currentQuestionIndex: 0,
  currentRound: 1,
  selectedOptionIndex: null,
  submission: 'idle',
  submissionError: null,
  submissionNotAccepted: false,
  lastResult: null,
  completion: 'idle',
  completionKey: null,
  completionError: null,
  completionNotRecorded: false,
  completionResult: null,
  completionReconciled: false,
};

/** The server's view of the queue, as an authoritative read returns it. */
export type QueueSnapshot = {
  next: NextItem | null;
  correctAnswers: number;
  answeredQuestionIds: string[];
};

export type LessonAction =
  | { type: 'contentRequested' }
  | { type: 'contentLoaded'; content: LessonContent }
  | { type: 'contentFailed'; error: AppError }
  | { type: 'pendingUnresolved' }
  | { type: 'startRequested' }
  | { type: 'attemptEstablished'; snapshot: AttemptSnapshot }
  | { type: 'startFailed'; error: AppError }
  | { type: 'startUnknown'; error: AppError }
  | { type: 'optionSelected'; index: number }
  | { type: 'submitRequested' }
  | { type: 'answerAccepted'; questionId: string; result: AnswerResult }
  | { type: 'submitFailed'; error: AppError }
  | { type: 'submitUnknown'; error: AppError }
  | { type: 'submitReconciling' }
  | { type: 'submitNotAccepted' }
  | { type: 'queueResynced'; queue: QueueSnapshot }
  | { type: 'advanced' }
  | { type: 'completionRequested'; idempotencyKey: string }
  | { type: 'completionAccepted'; result: CompletionResult; reconciled: boolean }
  | { type: 'completionFailed'; error: AppError }
  | { type: 'completionUnknown'; error: AppError }
  | { type: 'completionReconciling' }
  | { type: 'completionNotRecorded' }
  | { type: 'attemptCleared' };

/** Positional only: where the server's `next` question sits in the lesson. */
export function indexOfNext(content: LessonContent, next: NextItem | null): number {
  if (next === null) return content.questions.length;
  const index = content.questions.findIndex((q) => q.id === next.questionId);
  return index === -1 ? content.questions.length : index;
}

/** Whether a write the learner cannot see the result of is in flight or unresolved. */
function writeBusy(phase: WritePhase | 'confirmed'): boolean {
  return phase === 'submitting' || phase === 'unknown' || phase === 'reconciling';
}

/** Point the surface at the server's next item, clearing the previous question's state. */
function atNext(state: LessonState, next: NextItem | null): LessonState {
  return {
    ...state,
    currentQuestionIndex: state.content === null ? 0 : indexOfNext(state.content, next),
    currentRound: next?.round ?? 1,
    selectedOptionIndex: null,
    lastResult: null,
    submission: 'idle',
    submissionError: null,
    submissionNotAccepted: false,
  };
}

export function lessonReducer(state: LessonState, action: LessonAction): LessonState {
  switch (action.type) {
    case 'contentRequested':
      return { ...state, contentStatus: 'loading', contentError: null, pendingUnresolved: false };
    case 'contentLoaded':
      return { ...state, content: action.content, contentStatus: 'ready', contentError: null };
    case 'contentFailed':
      return { ...state, contentStatus: 'error', contentError: action.error };
    case 'pendingUnresolved':
      return { ...state, pendingUnresolved: true };

    case 'startRequested':
      return { ...state, startStatus: 'submitting', startError: null };
    case 'attemptEstablished': {
      const { snapshot } = action;
      return {
        ...atNext(state, snapshot.next),
        startStatus: 'idle',
        startError: null,
        attempt: {
          attemptId: snapshot.attemptId,
          contentVersion: snapshot.contentVersion,
          language: snapshot.language,
          totalQuestions: snapshot.totalQuestions,
        },
        resumed: snapshot.resumed && snapshot.answeredQuestionIds.length > 0,
        answeredQuestionIds: snapshot.answeredQuestionIds,
        correctAnswers: snapshot.correctAnswers,
        completion: 'idle',
        completionKey: null,
        completionError: null,
        completionNotRecorded: false,
        completionResult: null,
        completionReconciled: false,
      };
    }
    case 'startFailed':
      return { ...state, startStatus: 'failed', startError: action.error };
    case 'startUnknown':
      return { ...state, startStatus: 'unknown', startError: action.error };

    case 'optionSelected':
      // `DQ-FLOW-010`: a selection may change freely before submission, but not while
      // a submission is pending or unresolved, and not once the server has answered.
      if (state.attempt === null || state.lastResult !== null || writeBusy(state.submission)) {
        return state;
      }
      return {
        ...state,
        selectedOptionIndex: action.index,
        submission: 'idle',
        submissionError: null,
        submissionNotAccepted: false,
      };

    case 'submitRequested':
      if (state.attempt === null || state.selectedOptionIndex === null || writeBusy(state.submission)) {
        return state;
      }
      return { ...state, submission: 'submitting', submissionError: null, submissionNotAccepted: false };
    case 'answerAccepted':
      return {
        ...state,
        submission: 'idle',
        submissionError: null,
        submissionNotAccepted: false,
        correctAnswers: action.result.correctAnswers,
        lastResult: { ...action.result, questionId: action.questionId },
      };
    case 'submitFailed':
      // The selection survives a definite failure (`DQ-FLOW-010` recovery rules),
      // including a refusal at 0 energy: the learner continues at the same question,
      // with the same choice, once energy returns (`DQ-DEC-015`).
      return { ...state, submission: 'failed', submissionError: action.error };
    case 'submitUnknown':
      return { ...state, submission: 'unknown', submissionError: action.error };
    case 'submitReconciling':
      return { ...state, submission: 'reconciling' };
    case 'submitNotAccepted':
      return { ...state, submission: 'idle', submissionError: null, submissionNotAccepted: true };
    case 'queueResynced':
      // The server's queue moved on without this surface (another device, or a reply
      // that never arrived). Follow it.
      return {
        ...atNext(state, action.queue.next),
        answeredQuestionIds: action.queue.answeredQuestionIds,
        correctAnswers: action.queue.correctAnswers,
      };

    case 'advanced': {
      if (state.lastResult === null || state.content === null) return state;
      const answered = state.answeredQuestionIds.includes(state.lastResult.questionId)
        ? state.answeredQuestionIds
        : [...state.answeredQuestionIds, state.lastResult.questionId];
      return { ...atNext(state, state.lastResult.next), answeredQuestionIds: answered, resumed: false };
    }

    case 'completionRequested':
      return {
        ...state,
        completion: 'submitting',
        completionKey: action.idempotencyKey,
        completionError: null,
        completionNotRecorded: false,
      };
    case 'completionAccepted':
      return {
        ...state,
        completion: 'confirmed',
        completionError: null,
        completionResult: action.result,
        completionReconciled: action.reconciled,
      };
    case 'completionFailed':
      return { ...state, completion: 'failed', completionError: action.error };
    case 'completionUnknown':
      return { ...state, completion: 'unknown', completionError: action.error };
    case 'completionReconciling':
      return { ...state, completion: 'reconciling' };
    case 'completionNotRecorded':
      // `08` section 8.1 rule 5: not accepted, so it may be offered again as a fresh
      // action with a new idempotency key.
      return {
        ...state,
        completion: 'idle',
        completionKey: null,
        completionError: null,
        completionNotRecorded: true,
      };

    case 'attemptCleared':
      // An attempt the server ended under the earlier one-mistake rule (`DQ-DEC-001`)
      // cannot continue; nothing of it carries over. Starting again creates a new one.
      return { ...initialLessonState, content: state.content, contentStatus: state.contentStatus };
  }
}

/** What continuing from feedback means, read from the server's reply alone. */
export type FeedbackNext = 'next' | 'ended' | 'complete';

export function nextAfterFeedback(state: LessonState): FeedbackNext | null {
  const result = state.lastResult;
  if (result === null) return null;
  if (result.attemptEnded) return 'ended';
  if (result.isFinalQuestion) return 'complete';
  return 'next';
}

// ---------------------------------------------------------------------------
// Synchronous store
// ---------------------------------------------------------------------------

export type LessonStore = {
  getState: () => LessonState;
  dispatch: (action: LessonAction) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createLessonStore(initial: LessonState = initialLessonState): LessonStore {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    dispatch: (action) => {
      const next = lessonReducer(state, action);
      if (next === state) return;
      state = next;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
