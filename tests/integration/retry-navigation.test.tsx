/**
 * Regression: "Try again" on `DQ-SCR-015` must go to the new attempt's first question,
 * not back to the lesson start.
 *
 * Found by the Android emulator E2E run (`DQ-AI-013`, flow 05). The retry establishes
 * a new attempt, and the reducer clears `ended` when it does. The attempt-ended
 * screen, still mounted while the controller navigated to the question, read
 * "no ended attempt" and rendered its fallback `<Redirect>` to the lesson start —
 * which then won over the controller's navigation. `DQ-DEC-001` and `DQ-FLOW-013`
 * call the retry immediate; the learner instead had to press "Start lesson" again and
 * was told they were "picking up where they left off" on an attempt with no answers.
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initialLessonState, type LessonState } from '@/features/attempt/lessonState';
import type { LessonContent } from '@/services/lessons';

const mockRedirects: unknown[] = [];
const mockReplace = jest.fn();
let mockLessonState: LessonState = initialLessonState;
let mockRetry: jest.Mock = jest.fn();

jest.mock('expo-router', () => ({
  router: { replace: (href: unknown) => mockReplace(href), dismissTo: jest.fn(), push: jest.fn() },
  Redirect: ({ href }: { href: unknown }) => {
    mockRedirects.push(href);
    return null;
  },
  useLocalSearchParams: () => ({}),
}));
jest.mock('@/hooks/useConnectivity', () => ({ useConnectivity: () => ({ isOffline: false }) }));
jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));
jest.mock('@/features/attempt/LessonSessionProvider', () => ({
  useLessonSession: () => ({ lessonId: 'budgeting-101', state: mockLessonState, actions: { retry: mockRetry } }),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const AttemptEndedScreen = require('../../app/lesson/[id]/attempt-ended').default as () => ReactElement;

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

const CONTENT: LessonContent = {
  lessonId: 'budgeting-101',
  unitId: 'budgeting',
  title: 'Your first budget',
  description: 'd',
  estimatedMinutes: 5,
  contentVersion: 2,
  totalQuestions: 3,
  language: 'en',
  questions: [{ id: 'q1', orderIndex: 0, prompt: 'P?', options: ['A', 'B'] }],
};

const ENDED: LessonState = {
  ...initialLessonState,
  content: CONTENT,
  contentStatus: 'ready',
  attempt: { attemptId: 'old', contentVersion: 2, language: 'en', totalQuestions: 3 },
  ended: { correctAnswers: 0, totalQuestions: 3 },
};

/** The state right after the server established the new attempt (`ended` cleared). */
const NEW_ATTEMPT: LessonState = {
  ...initialLessonState,
  content: CONTENT,
  contentStatus: 'ready',
  attempt: { attemptId: 'new', contentVersion: 2, language: 'en', totalQuestions: 3 },
};

function tree(): ReactElement {
  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <AttemptEndedScreen />
    </SafeAreaProvider>
  );
}

beforeEach(() => {
  mockRedirects.length = 0;
  mockLessonState = ENDED;
});

it('a retry goes to the new attempt\'s question and never redirects to the lesson start', async () => {
  let finishRetry: (route: string) => void = () => {};
  mockRetry = jest.fn(
    () =>
      new Promise<string>((resolve) => {
        finishRetry = resolve;
      }),
  );
  const view = await render(tree());
  await fireEvent.press(screen.getByTestId('ended-retry'));

  // The server has established the new attempt; the reducer cleared `ended`.
  mockLessonState = NEW_ATTEMPT;
  await view.rerender(tree());
  finishRetry('question');
  await view.rerender(tree());

  expect(mockRedirects).toEqual([]);
  expect(mockReplace).toHaveBeenCalledWith({ pathname: '/lesson/[id]/question', params: { id: 'budgeting-101' } });
});

it('still redirects to the start when reached with no ended attempt and no retry (restored route)', async () => {
  mockLessonState = NEW_ATTEMPT;
  await render(tree());
  expect(mockRedirects).toEqual([{ pathname: '/lesson/[id]', params: { id: 'budgeting-101' } }]);
});
