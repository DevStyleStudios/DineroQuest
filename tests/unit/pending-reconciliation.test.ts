/**
 * Unit tests for the pending-reconciliation reference.
 *
 * `08_DATA_FRESHNESS_CONTRACT.md` section 8.1 rule 7: the reference holds "an attempt
 * identifier and an idempotency key — never a completion, an XP figure, or a
 * correctness value". It is account-bound, so an account change removes it
 * (`DQ-STATE-128`), and it is resolved by a read, never by repeating the write.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { reconcilePendingReference, type ReconcileDeps } from '@/hooks/usePendingReconciliation';
import { errorFor, fail, ok } from '@/lib/errors';
import {
  clearAccountBoundStorage,
  readPendingReconciliation,
  writePendingReconciliation,
  type PendingReconciliation,
} from '@/lib/localStore';

const REF: PendingReconciliation = {
  ownerUserId: 'user-a',
  lessonId: 'budgeting-101',
  attemptId: 'attempt-1',
  idempotencyKey: 'key-1',
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('storage', () => {
  it('stores only the owner, lesson, attempt and key', async () => {
    await writePendingReconciliation({ ...REF, ...({ isCorrect: true, selectedOptionIndex: 2 } as object) });
    const raw = await AsyncStorage.getItem('dq.pendingReconciliation');
    expect(JSON.parse(raw ?? '{}')).toEqual(REF);
  });

  it('is removed with the rest of the account-bound state on an account change', async () => {
    await writePendingReconciliation(REF);
    await clearAccountBoundStorage();
    expect(await readPendingReconciliation()).toBeNull();
  });

  it('treats a malformed stored value as absent rather than trusting it', async () => {
    await AsyncStorage.setItem('dq.pendingReconciliation', '{"attemptId":1}');
    expect(await readPendingReconciliation()).toBeNull();
  });
});

describe('reconcilePendingReference', () => {
  function deps(overrides: Partial<ReconcileDeps> = {}): ReconcileDeps & { cleared: jest.Mock } {
    const cleared = jest.fn(async () => {});
    return {
      readPending: async () => REF,
      clearPending: cleared,
      getAttemptStatus: jest.fn(async () =>
        ok({
          attemptId: 'attempt-1',
          lessonId: 'budgeting-101',
          attemptEnded: true,
          completionRecorded: true,
          thresholdMet: true,
          correctAnswers: 3,
          totalQuestions: 3,
          answeredQuestionIds: ['q1', 'q2', 'q3'],
          answers: [
            { questionId: 'q1', round: 1, isCorrect: true },
            { questionId: 'q2', round: 1, isCorrect: true },
            { questionId: 'q3', round: 1, isCorrect: true },
          ],
          next: null,
          lessonCompleted: true,
          energy: { balance: 22, max: 25, nextRefillAt: '2026-10-01T12:30:00Z', serverNow: '2026-10-01T12:00:00Z' },
          xpAwarded: 10,
          xpTotal: 10,
        }),
      ),
      cleared,
      ...overrides,
    };
  }

  it('resolves by a read and clears the reference', async () => {
    const d = deps();
    const outcome = await reconcilePendingReference(d, 'user-a');
    expect(outcome.kind).toBe('resolved');
    expect(d.getAttemptStatus).toHaveBeenCalledWith('attempt-1');
    expect(d.cleared).toHaveBeenCalled();
  });

  it('keeps the reference while the read cannot be completed', async () => {
    const d = deps({ getAttemptStatus: jest.fn(async () => fail(errorFor('NETWORK_UNAVAILABLE'))) });
    const outcome = await reconcilePendingReference(d, 'user-a');
    expect(outcome.kind).toBe('unresolved');
    expect(d.cleared).not.toHaveBeenCalled();
  });

  it("discards another account's reference without reading it", async () => {
    const d = deps();
    expect((await reconcilePendingReference(d, 'user-b')).kind).toBe('none');
    expect(d.getAttemptStatus).not.toHaveBeenCalled();
    expect(d.cleared).toHaveBeenCalled();
  });

  it('leaves a reference for a different lesson alone when checking one lesson', async () => {
    const d = deps();
    expect((await reconcilePendingReference(d, 'user-a', 'another-lesson')).kind).toBe('none');
    expect(d.getAttemptStatus).not.toHaveBeenCalled();
    expect(d.cleared).not.toHaveBeenCalled();
  });
});
