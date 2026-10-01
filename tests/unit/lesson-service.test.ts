/**
 * Unit tests for the lesson service layer's failure mapping and projection.
 *
 * The load-bearing fact: postgrest-js does not throw on a dead transport. It returns
 * `{ error: { code: '' }, status: 0 }`, the same channel as a server refusal. If that
 * were mapped like a refusal, a write whose reply was lost would be reported as a
 * definite failure and the learner invited to repeat it — the exact duplicate-write
 * defect `06_ARCHITECTURE.md` principle 4 exists to prevent.
 *
 * Also asserted: even if a reply ever carried a correct-option field, the service
 * would not pass it on. The database never sends one (`supabase/tests/03`, `04`);
 * this is the second layer.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import { completeLessonAttempt, getAttemptStatus, getLessonContent, submitAnswer } from '@/services/lessons';

jest.mock('@/services/supabaseClient', () => ({ getSupabaseClient: jest.fn() }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const clientModule = require('@/services/supabaseClient') as { getSupabaseClient: jest.Mock };

/** A client whose every RPC resolves to `reply`. */
function clientReturning(reply: { data: unknown; error: unknown }) {
  const builder = { abortSignal: () => Promise.resolve(reply) };
  return { rpc: jest.fn(() => builder) };
}

const TRANSPORT_FAILURE = {
  data: null,
  error: { message: 'TypeError: Network request failed', details: '', hint: '', code: '' },
};

describe('transport failures (postgrest-js returns them as values)', () => {
  it('reports a lost answer reply as an UNKNOWN outcome, never as a definite failure', async () => {
    clientModule.getSupabaseClient.mockReturnValue(clientReturning(TRANSPORT_FAILURE));
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('TIMEOUT_OUTCOME_UNKNOWN');
    expect(result.error.outcomeKnown).toBe(false);
    expect(result.error.retryable).toBe(false);
  });

  it('reports a lost completion reply as an UNKNOWN outcome', async () => {
    clientModule.getSupabaseClient.mockReturnValue(clientReturning(TRANSPORT_FAILURE));
    const result = await completeLessonAttempt({ attemptId: 'a', idempotencyKey: 'k' });
    expect(!result.ok && result.error.outcomeKnown).toBe(false);
    expect(!result.ok && result.error.code).toBe('TIMEOUT_OUTCOME_UNKNOWN');
  });

  it('reports a failed READ as a known failure: nothing can have changed', async () => {
    clientModule.getSupabaseClient.mockReturnValue(clientReturning(TRANSPORT_FAILURE));
    const result = await getAttemptStatus('a');
    expect(!result.ok && result.error.code).toBe('NETWORK_UNAVAILABLE');
    expect(!result.ok && result.error.outcomeKnown).toBe(true);
  });

  it('reports a server refusal of a write as a known failure', async () => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: null, error: { message: 'denied', details: '', hint: '', code: '42501' } }),
    );
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(!result.ok && result.error.code).toBe('PERMISSION_DENIED');
    expect(!result.ok && result.error.outcomeKnown).toBe(true);
  });
});

describe('status discriminants', () => {
  it('maps an ended attempt to the reconcile-and-continue code (06 section 10.2)', async () => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: { status: 'attempt_already_ended' }, error: null }),
    );
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(!result.ok && result.error.code).toBe('ATTEMPT_ALREADY_COMPLETED');
  });

  it('maps an unpublished lesson to LESSON_UNAVAILABLE and a missing translation to TRANSLATION_MISSING', async () => {
    clientModule.getSupabaseClient.mockReturnValue(clientReturning({ data: { status: 'lesson_unavailable' }, error: null }));
    const unavailable = await getLessonContent('x', 'es');
    expect(!unavailable.ok && unavailable.error.code).toBe('LESSON_UNAVAILABLE');

    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: { status: 'translation_missing', language: 'en' }, error: null }),
    );
    const missing = await getLessonContent('x', 'en');
    expect(!missing.ok && missing.error.code).toBe('TRANSLATION_MISSING');
  });

  it('treats a reply of the wrong shape as UNKNOWN rather than guessing a result', async () => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: { status: 'ok', is_correct: 'yes' }, error: null }),
    );
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(!result.ok && result.error.code).toBe('UNKNOWN');
  });
});

describe('the answer key never passes through the client (07 section 7.2)', () => {
  it('drops any correct-option field from lesson content, even if a reply carried one', async () => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({
        data: {
          status: 'ok',
          lesson: {
            id: 'budgeting-101',
            unit_id: 'budgeting',
            title: 't',
            description: 'd',
            estimated_minutes: 5,
            content_version: 2,
            total_questions: 1,
            language: 'es',
          },
          questions: [
            { id: 'q1', order_index: 0, prompt: 'p', options: ['a', 'b'], correct_option_index: 1, explanation: 'e' },
          ],
        },
        error: null,
      }),
    );
    const result = await getLessonContent('budgeting-101', 'es');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(JSON.stringify(result.data)).not.toMatch(/correct_option_index|explanation/);
    expect(Object.keys(result.data.questions[0] ?? {}).sort()).toEqual(['id', 'options', 'orderIndex', 'prompt']);
  });
});

describe('the correct option after an answer is recorded (DQ-DEC-013)', () => {
  const answered = {
    is_correct: false,
    explanation: 'e',
    attempt_ended: true,
    correct_answers: 0,
    total_questions: 3,
    is_final_question: false,
  };

  it.each([
    ['ok', 2],
    ['already_answered', 0],
  ] as const)('a %s result carries the server-revealed index', async (status, index) => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: { status, ...answered, correct_option_index: index }, error: null }),
    );
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.correctOptionIndex).toBe(index);
  });

  it('a result without the field still parses, with no index', async () => {
    clientModule.getSupabaseClient.mockReturnValue(clientReturning({ data: { status: 'ok', ...answered }, error: null }));
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.correctOptionIndex).toBeNull();
  });

  it('a negative index is not trusted: the reply is treated as malformed', async () => {
    clientModule.getSupabaseClient.mockReturnValue(
      clientReturning({ data: { status: 'ok', ...answered, correct_option_index: -1 }, error: null }),
    );
    const result = await submitAnswer({ attemptId: 'a', questionId: 'q', selectedOptionIndex: 1 });
    expect(result.ok).toBe(false);
  });
});
