/**
 * The learning path read and the lesson-attempt operations.
 *
 * Authority: `06_ARCHITECTURE.md` section 9.2 (`getLearningPath`,
 * `getLessonContent`, `startLessonAttempt`, `submitAnswer`,
 * `completeLessonAttempt`, `getAttemptStatus`) and section 9.3; the controlled
 * operations in `supabase/migrations/202609100004_controlled_operations.sql`, as
 * specified by `07_DATABASE_AND_PRIVACY.md` section 8 and amended by `DQ-DEC-006`.
 *
 * WHAT THIS FILE NEVER DOES. It never reads `questions` directly, and it never
 * receives, stores, or returns a correct option. `get_lesson_content` projects
 * prompts and options only; `submit_answer` returns a boolean result and the
 * explanation after the answer is recorded (`07` section 7.2). There is nothing in
 * the client that could evaluate an answer, because the client never has the key.
 *
 * FAILURE CHANNELS. Every function returns a `ServiceResult`. A write whose
 * response is lost becomes `TIMEOUT_OUTCOME_UNKNOWN` with `outcomeKnown: false`
 * (`mapWriteError`), because postgrest-js reports a dead transport as an error value
 * rather than a throw. Each call also carries a timeout, so a request that hangs is
 * turned into that same known-unknown state instead of a spinner that never ends.
 *
 * RPC results are jsonb and are validated here with explicit schemas. A reply that
 * does not match is `UNKNOWN`, never coerced: guessing the shape of an answer result
 * would be guessing correctness.
 */

import { z } from 'zod';

import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import type { Language } from '@/lib/language';
import { getSupabaseClient } from './supabaseClient';

import { mapReadError, mapThrownRead, mapThrownWrite, mapWriteError } from './mapErrors';

/** A request that has not answered in this time is treated as lost. */
const REQUEST_TIMEOUT_MS = 15_000;

function withTimeout(): { signal: AbortSignal; done: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return { signal: controller.signal, done: () => clearTimeout(timer) };
}

// ---------------------------------------------------------------------------
// Learning path
// ---------------------------------------------------------------------------

export type PathLesson = {
  id: string;
  unitId: string;
  orderIndex: number;
  /** Empty when the lesson has no text in the requested language. */
  title: string;
  description: string;
  estimatedMinutes: number;
  contentVersion: number;
};

export type PathUnit = {
  id: string;
  orderIndex: number;
  title: string;
  description: string;
  lessons: PathLesson[];
};

export type LessonProgressRecord = {
  lessonId: string;
  isCompleted: boolean;
  completedContentVersion: number | null;
};

export type LearningPathData = {
  units: PathUnit[];
  progress: LessonProgressRecord[];
};

/**
 * Published units and lessons, localized, with the caller's own progress.
 *
 * Publication is not filtered here: RLS returns published rows only, and a lesson
 * only when its unit is published too (`07` section 6.1). The progress read filters
 * on `userId` although RLS already restricts it to the caller, for the reason
 * `profile.ts` gives: a mistake in this layer should fail closed.
 */
export async function getLearningPath(
  userId: string,
  language: Language,
): Promise<ServiceResult<LearningPathData>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:learning_path:unconfigured' }));
  }

  const timeout = withTimeout();
  try {
    const [units, lessons, progress] = await Promise.all([
      client
        .from('units')
        .select('id, order_index, title_es, title_en, description_es, description_en')
        .order('order_index')
        .abortSignal(timeout.signal),
      client
        .from('lessons')
        .select(
          'id, unit_id, order_index, title_es, title_en, description_es, description_en, estimated_minutes, content_version',
        )
        .order('order_index')
        .abortSignal(timeout.signal),
      client
        .from('lesson_progress')
        .select('lesson_id, is_completed, completed_content_version')
        .eq('user_id', userId)
        .abortSignal(timeout.signal),
    ]);

    if (units.error !== null) return fail(mapReadError(units.error, 'db:units:select'));
    if (lessons.error !== null) return fail(mapReadError(lessons.error, 'db:lessons:select'));
    if (progress.error !== null) return fail(mapReadError(progress.error, 'db:lesson_progress:select'));

    const pick = (es: string, en: string): string => (language === 'es' ? es : en).trim();

    const pathUnits: PathUnit[] = (units.data ?? []).map((u) => ({
      id: u.id,
      orderIndex: u.order_index,
      title: pick(u.title_es, u.title_en),
      description: pick(u.description_es, u.description_en),
      lessons: (lessons.data ?? [])
        .filter((l) => l.unit_id === u.id)
        .map((l) => ({
          id: l.id,
          unitId: l.unit_id,
          orderIndex: l.order_index,
          title: pick(l.title_es, l.title_en),
          description: pick(l.description_es, l.description_en),
          estimatedMinutes: l.estimated_minutes,
          contentVersion: l.content_version,
        })),
    }));

    return ok({
      units: pathUnits,
      progress: (progress.data ?? []).map((p) => ({
        lessonId: p.lesson_id,
        isCompleted: p.is_completed,
        completedContentVersion: p.completed_content_version,
      })),
    });
  } catch (thrown) {
    return fail(mapThrownRead(thrown, 'db:learning_path'));
  } finally {
    timeout.done();
  }
}

// ---------------------------------------------------------------------------
// Controlled operations
// ---------------------------------------------------------------------------

const statusOnly = z.object({ status: z.string() });

const lessonContentReply = z.object({
  status: z.literal('ok'),
  lesson: z.object({
    id: z.string(),
    unit_id: z.string(),
    title: z.string(),
    description: z.string(),
    estimated_minutes: z.number().int(),
    content_version: z.number().int(),
    total_questions: z.number().int(),
    language: z.enum(['es', 'en']),
  }),
  questions: z.array(
    z.object({
      id: z.string(),
      order_index: z.number().int(),
      prompt: z.string(),
      options: z.array(z.string()),
    }),
  ),
});

export type LessonQuestion = {
  id: string;
  orderIndex: number;
  prompt: string;
  options: string[];
};

export type LessonContent = {
  lessonId: string;
  unitId: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  contentVersion: number;
  totalQuestions: number;
  language: Language;
  questions: LessonQuestion[];
};

/** Prompts and options only. The projection has no correct option and no explanation. */
export async function getLessonContent(
  lessonId: string,
  language: Language,
): Promise<ServiceResult<LessonContent>> {
  const operation = 'rpc:get_lesson_content';
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: `${operation}:unconfigured` }));

  const timeout = withTimeout();
  try {
    const { data, error } = await client
      .rpc('get_lesson_content', { p_lesson_id: lessonId, p_language: language })
      .abortSignal(timeout.signal);
    if (error !== null) return fail(mapReadError(error, operation));

    const status = statusOf(data);
    if (status !== 'ok') return fail(contentStatusError(status, operation));

    const parsed = lessonContentReply.safeParse(data);
    if (!parsed.success) return fail(errorFor('UNKNOWN', { detail: `${operation}:shape` }));
    const { lesson, questions } = parsed.data;
    return ok({
      lessonId: lesson.id,
      unitId: lesson.unit_id,
      title: lesson.title,
      description: lesson.description,
      estimatedMinutes: lesson.estimated_minutes,
      contentVersion: lesson.content_version,
      totalQuestions: lesson.total_questions,
      language: lesson.language,
      questions: questions.map((q) => ({
        id: q.id,
        orderIndex: q.order_index,
        prompt: q.prompt,
        options: q.options,
      })),
    });
  } catch (thrown) {
    return fail(mapThrownRead(thrown, operation));
  } finally {
    timeout.done();
  }
}

const attemptReply = z.object({
  status: z.enum(['started', 'resumed']),
  attempt: z.object({
    id: z.string(),
    lesson_id: z.string(),
    language: z.enum(['es', 'en']),
    content_version: z.number().int(),
    total_questions: z.number().int(),
    correct_answers: z.number().int(),
    wrong_answers: z.number().int(),
    answered_question_ids: z.array(z.string()),
  }),
});

export type AttemptSnapshot = {
  attemptId: string;
  lessonId: string;
  language: Language;
  contentVersion: number;
  totalQuestions: number;
  correctAnswers: number;
  answeredQuestionIds: string[];
  /** True when the server returned an existing open attempt (`DQ-STATE-167`). */
  resumed: boolean;
};

/**
 * Create an attempt, or resume the learner's open one.
 *
 * The server keeps at most one open attempt per learner per lesson (a partial
 * unique index) and returns it as `resumed` rather than creating a second. That is
 * what makes a repeated start after an unknown outcome safe: it reconciles to the
 * attempt the first request created, if it created one (`DQ-FLOW-009` recovery
 * rules).
 */
export async function startLessonAttempt(
  lessonId: string,
  language: Language,
): Promise<ServiceResult<AttemptSnapshot>> {
  const operation = 'rpc:start_lesson_attempt';
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: `${operation}:unconfigured` }));

  const timeout = withTimeout();
  try {
    const { data, error } = await client
      .rpc('start_lesson_attempt', { p_lesson_id: lessonId, p_language: language })
      .abortSignal(timeout.signal);
    if (error !== null) return fail(mapWriteError(error, operation));

    const status = statusOf(data);
    if (status !== 'started' && status !== 'resumed') return fail(contentStatusError(status, operation));

    const parsed = attemptReply.safeParse(data);
    if (!parsed.success) return fail(errorFor('UNKNOWN', { detail: `${operation}:shape` }));
    const a = parsed.data.attempt;
    return ok({
      attemptId: a.id,
      lessonId: a.lesson_id,
      language: a.language,
      contentVersion: a.content_version,
      totalQuestions: a.total_questions,
      correctAnswers: a.correct_answers,
      answeredQuestionIds: a.answered_question_ids,
      resumed: parsed.data.status === 'resumed',
    });
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, operation));
  } finally {
    timeout.done();
  }
}

const answerReply = z.object({
  status: z.enum(['ok', 'already_answered']),
  is_correct: z.boolean(),
  explanation: z.string(),
  attempt_ended: z.boolean(),
  correct_answers: z.number().int(),
  total_questions: z.number().int(),
  is_final_question: z.boolean(),
  // DQ-DEC-013: present once the answer is recorded; optional so that a result from
  // an older server, or one rebuilt during reconciliation, still parses.
  correct_option_index: z.number().int().nonnegative().nullable().optional(),
});

export type AnswerResult = {
  /** The server's evaluation. The client has no way to compute this. */
  isCorrect: boolean;
  explanation: string;
  /** True when this answer ended the attempt (`DQ-DEC-001`). */
  attemptEnded: boolean;
  correctAnswers: number;
  totalQuestions: number;
  isFinalQuestion: boolean;
  /** True when the server returned a result it had already recorded (`DQ-STATE-073`). */
  alreadyAccepted: boolean;
  /**
   * The correct option, revealed by the server only after this answer was recorded
   * (`DQ-DEC-013`); null when the server did not supply it.
   */
  correctOptionIndex: number | null;
};

export async function submitAnswer(input: {
  attemptId: string;
  questionId: string;
  selectedOptionIndex: number;
}): Promise<ServiceResult<AnswerResult>> {
  const operation = 'rpc:submit_answer';
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: `${operation}:unconfigured` }));

  const timeout = withTimeout();
  try {
    const { data, error } = await client
      .rpc('submit_answer', {
        p_attempt_id: input.attemptId,
        p_question_id: input.questionId,
        p_selected_option_index: input.selectedOptionIndex,
      })
      .abortSignal(timeout.signal);
    if (error !== null) return fail(mapWriteError(error, operation));

    const status = statusOf(data);
    if (status !== 'ok' && status !== 'already_answered') {
      return fail(attemptStatusError(status, operation));
    }

    const parsed = answerReply.safeParse(data);
    if (!parsed.success) return fail(errorFor('UNKNOWN', { detail: `${operation}:shape` }));
    const r = parsed.data;
    return ok({
      isCorrect: r.is_correct,
      explanation: r.explanation,
      attemptEnded: r.attempt_ended,
      correctAnswers: r.correct_answers,
      totalQuestions: r.total_questions,
      isFinalQuestion: r.is_final_question,
      alreadyAccepted: r.status === 'already_answered',
      correctOptionIndex: r.correct_option_index ?? null,
    });
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, operation));
  } finally {
    timeout.done();
  }
}

const completionReply = z.object({
  status: z.enum(['completed', 'threshold_not_met']),
  threshold_met: z.boolean(),
  correct_answers: z.number().int(),
  total_questions: z.number().int(),
  repeat: z.boolean(),
});

export type CompletionResult = {
  /** The server's perfect-score decision (`DQ-CAP-030`). */
  thresholdMet: boolean;
  correctAnswers: number;
  totalQuestions: number;
  /** True when the server returned the result it had already recorded. */
  repeat: boolean;
};

export async function completeLessonAttempt(input: {
  attemptId: string;
  idempotencyKey: string;
}): Promise<ServiceResult<CompletionResult>> {
  const operation = 'rpc:complete_lesson_attempt';
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: `${operation}:unconfigured` }));

  const timeout = withTimeout();
  try {
    const { data, error } = await client
      .rpc('complete_lesson_attempt', {
        p_attempt_id: input.attemptId,
        p_idempotency_key: input.idempotencyKey,
      })
      .abortSignal(timeout.signal);
    if (error !== null) return fail(mapWriteError(error, operation));

    const status = statusOf(data);
    if (status !== 'completed' && status !== 'threshold_not_met') {
      return fail(attemptStatusError(status, operation));
    }

    const parsed = completionReply.safeParse(data);
    if (!parsed.success) return fail(errorFor('UNKNOWN', { detail: `${operation}:shape` }));
    return ok({
      thresholdMet: parsed.data.threshold_met,
      correctAnswers: parsed.data.correct_answers,
      totalQuestions: parsed.data.total_questions,
      repeat: parsed.data.repeat,
    });
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, operation));
  } finally {
    timeout.done();
  }
}

const attemptStatusReply = z.object({
  status: z.literal('ok'),
  attempt_id: z.string(),
  lesson_id: z.string(),
  attempt_ended: z.boolean(),
  completion_recorded: z.boolean(),
  threshold_met: z.boolean().nullable(),
  correct_answers: z.number().int(),
  wrong_answers: z.number().int(),
  total_questions: z.number().int(),
  answered_question_ids: z.array(z.string()),
  lesson_completed: z.boolean(),
});

export type AttemptStatus = {
  attemptId: string;
  lessonId: string;
  attemptEnded: boolean;
  completionRecorded: boolean;
  thresholdMet: boolean | null;
  correctAnswers: number;
  totalQuestions: number;
  answeredQuestionIds: string[];
  lessonCompleted: boolean;
};

/**
 * The authoritative read that resolves an unknown outcome (`08` section 8.1 rule 2).
 * It is a read: a transport failure here means "still unresolvable", not "unknown".
 */
export async function getAttemptStatus(attemptId: string): Promise<ServiceResult<AttemptStatus>> {
  const operation = 'rpc:get_attempt_status';
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: `${operation}:unconfigured` }));

  const timeout = withTimeout();
  try {
    const { data, error } = await client
      .rpc('get_attempt_status', { p_attempt_id: attemptId })
      .abortSignal(timeout.signal);
    if (error !== null) return fail(mapReadError(error, operation));

    const status = statusOf(data);
    if (status !== 'ok') return fail(attemptStatusError(status, operation));

    const parsed = attemptStatusReply.safeParse(data);
    if (!parsed.success) return fail(errorFor('UNKNOWN', { detail: `${operation}:shape` }));
    const s = parsed.data;
    return ok({
      attemptId: s.attempt_id,
      lessonId: s.lesson_id,
      attemptEnded: s.attempt_ended,
      completionRecorded: s.completion_recorded,
      thresholdMet: s.threshold_met,
      correctAnswers: s.correct_answers,
      totalQuestions: s.total_questions,
      answeredQuestionIds: s.answered_question_ids,
      lessonCompleted: s.lesson_completed,
    });
  } catch (thrown) {
    return fail(mapThrownRead(thrown, operation));
  } finally {
    timeout.done();
  }
}

// ---------------------------------------------------------------------------
// Status discriminants
// ---------------------------------------------------------------------------

function statusOf(data: unknown): string | null {
  const parsed = statusOnly.safeParse(data);
  return parsed.success ? parsed.data.status : null;
}

/** Statuses the content and start operations share (`07` section 8.1, 8.2). */
function contentStatusError(status: string | null, operation: string) {
  switch (status) {
    case 'lesson_unavailable':
      return errorFor('LESSON_UNAVAILABLE', { detail: `${operation}:lesson_unavailable` });
    case 'translation_missing':
      return errorFor('TRANSLATION_MISSING', { detail: `${operation}:translation_missing` });
    case 'content_version_mismatch':
      return errorFor('CONTENT_VERSION_MISMATCH', { detail: `${operation}:content_version_mismatch` });
    case 'not_authenticated':
      return errorFor('SESSION_EXPIRED', { detail: `${operation}:not_authenticated` });
    case 'profile_not_found':
      return errorFor('PERMISSION_DENIED', { detail: `${operation}:profile_not_found` });
    case 'validation_failed':
      return errorFor('VALIDATION_FAILED', { detail: `${operation}:validation_failed` });
    default:
      return errorFor('UNKNOWN', { detail: `${operation}:status_${status ?? 'absent'}` });
  }
}

/** Statuses the answer, completion, and status operations share (`07` sections 8.3–8.5). */
function attemptStatusError(status: string | null, operation: string) {
  switch (status) {
    case 'attempt_not_found':
    case 'question_not_in_attempt':
      return errorFor('ATTEMPT_NOT_FOUND', { detail: `${operation}:${status}` });
    case 'attempt_already_ended':
      // The attempt ended before this request: client state is behind the server.
      // `06` section 10.2 maps this code to "not a failure; reconcile and continue".
      return errorFor('ATTEMPT_ALREADY_COMPLETED', { detail: `${operation}:attempt_already_ended` });
    case 'attempt_incomplete':
      // The server holds fewer answers than the client believed. Reconciled by the
      // caller through `getAttemptStatus`; the taxonomy has no closer code.
      return errorFor('VALIDATION_FAILED', { detail: `${operation}:attempt_incomplete` });
    case 'content_version_mismatch':
      return errorFor('CONTENT_VERSION_MISMATCH', { detail: `${operation}:content_version_mismatch` });
    case 'not_authenticated':
      return errorFor('SESSION_EXPIRED', { detail: `${operation}:not_authenticated` });
    case 'validation_failed':
      return errorFor('VALIDATION_FAILED', { detail: `${operation}:validation_failed` });
    default:
      return errorFor('UNKNOWN', { detail: `${operation}:status_${status ?? 'absent'}` });
  }
}
