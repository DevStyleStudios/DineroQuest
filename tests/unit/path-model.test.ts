/**
 * Unit tests for the learning-path view model.
 *
 * `08_DATA_FRESHNESS_CONTRACT.md` section 3: lesson completion — client may compute:
 * never. `DQ-CAP-014` criterion 2: the recommendation "derives only from published
 * availability and accepted progress". These tests show both: every status is read
 * from the server's progress rows, and nothing else feeds the recommendation.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import { buildPathView } from '@/features/learning/pathModel';
import type { LearningPathData, PathLesson } from '@/services/lessons';

function lesson(id: string, orderIndex: number, overrides: Partial<PathLesson> = {}): PathLesson {
  return {
    id,
    unitId: 'budgeting',
    orderIndex,
    title: `Title ${id}`,
    description: 'd',
    estimatedMinutes: 5,
    contentVersion: 2,
    ...overrides,
  };
}

function data(lessons: PathLesson[], completed: string[] = []): LearningPathData {
  return {
    units: [{ id: 'budgeting', orderIndex: 0, title: 'Presupuesto', description: 'd', lessons }],
    progress: completed.map((lessonId) => ({ lessonId, isCompleted: true, completedContentVersion: 2 })),
  };
}

it('recommends the first lesson to a first-time learner (DQ-STATE-040, DQ-STATE-027)', () => {
  const view = buildPathView(data([lesson('b', 1), lesson('a', 0)]));
  expect(view.kind).toBe('ready');
  if (view.kind !== 'ready') return;
  expect(view.firstTime).toBe(true);
  expect(view.recommendedLessonId).toBe('a');
  expect(view.units[0]?.lessons.map((l) => [l.lesson.id, l.status])).toEqual([
    ['a', 'recommended'],
    ['b', 'available'],
  ]);
});

it('shows a lesson complete only when the server recorded it complete', () => {
  const view = buildPathView(data([lesson('a', 0), lesson('b', 1)], ['a']));
  if (view.kind !== 'ready') throw new Error('expected ready');
  expect(view.units[0]?.lessons.map((l) => l.status)).toEqual(['completed', 'recommended']);
  expect(view.firstTime).toBe(false);
});

it('does not treat an attempted-but-incomplete lesson as complete', () => {
  const view = buildPathView({
    ...data([lesson('a', 0)]),
    progress: [{ lessonId: 'a', isCompleted: false, completedContentVersion: null }],
  });
  if (view.kind !== 'ready') throw new Error('expected ready');
  expect(view.units[0]?.lessons[0]?.status).toBe('recommended');
});

it('reports all available content complete, with no recommendation (DQ-STATE-025)', () => {
  const view = buildPathView(data([lesson('a', 0)], ['a']));
  if (view.kind !== 'ready') throw new Error('expected ready');
  expect(view.allComplete).toBe(true);
  expect(view.recommendedLessonId).toBeNull();
});

it('keeps a completion recorded under an earlier content version (DQ-CAP-023 criterion 4)', () => {
  const view = buildPathView({
    ...data([lesson('a', 0, { contentVersion: 3 })]),
    progress: [{ lessonId: 'a', isCompleted: true, completedContentVersion: 2 }],
  });
  if (view.kind !== 'ready') throw new Error('expected ready');
  expect(view.units[0]?.lessons[0]?.status).toBe('completed');
});

it('marks a lesson with no text in this language unavailable and never recommends it (DQ-STATE-142)', () => {
  const view = buildPathView(data([lesson('a', 0, { title: '' }), lesson('b', 1)]));
  if (view.kind !== 'ready') throw new Error('expected ready');
  expect(view.units[0]?.lessons.map((l) => l.status)).toEqual(['unavailable', 'recommended']);
});

it('reports a confirmed read with no published lesson as empty, not as an error (DQ-STATE-041)', () => {
  expect(buildPathView({ units: [], progress: [] })).toEqual({ kind: 'empty' });
  // A unit with no published lesson is not shown at all (DQ-DEC-006: no empty units).
  expect(buildPathView(data([]))).toEqual({ kind: 'empty' });
});

// ---------------------------------------------------------------------------
// Beta WP5: six units, one per subject (`02` section 6; `DQ-DEC-023` item 4). The read
// returns published rows only (RLS); the model orders them and never invents a unit.
// ---------------------------------------------------------------------------

const SUBJECTS = ['budgeting', 'credit', 'banking', 'taxes', 'investing', 'remittances'] as const;

function sixUnits(completed: string[] = [], options: { reversed?: boolean; withoutLessons?: string[] } = {}): LearningPathData {
  const units = SUBJECTS.map((subject, index) => ({
    id: subject,
    orderIndex: index,
    title: `Unit ${subject}`,
    description: 'd',
    lessons: options.withoutLessons?.includes(subject) ? [] : [lesson(`${subject}-101`, 0, { unitId: subject })],
  }));
  return {
    units: options.reversed ? [...units].reverse() : units,
    progress: completed.map((lessonId) => ({ lessonId, isCompleted: true, completedContentVersion: 2 })),
  };
}

function ready(view: ReturnType<typeof buildPathView>): Extract<ReturnType<typeof buildPathView>, { kind: 'ready' }> {
  if (view.kind !== 'ready') throw new Error('expected a ready path');
  return view;
}

describe('six-unit path (beta WP5)', () => {
  it('orders units by the server order, whatever order the rows arrive in', () => {
    const view = ready(buildPathView(sixUnits([], { reversed: true })));
    expect(view.units.map((u) => u.unit.id)).toEqual([...SUBJECTS]);
  });

  it('recommends the first lesson of the next unit once a unit is complete', () => {
    const view = ready(buildPathView(sixUnits(['budgeting-101'])));
    expect(view.recommendedLessonId).toBe('credit-101');
    expect(view.firstTime).toBe(false);
  });

  it('recommends the earliest incomplete lesson when later units were completed first', () => {
    const view = ready(buildPathView(sixUnits(['credit-101', 'taxes-101'])));
    expect(view.recommendedLessonId).toBe('budgeting-101');
    const statuses = view.units.map((u) => u.lessons[0]?.status);
    expect(statuses).toEqual(['recommended', 'completed', 'available', 'completed', 'available', 'available']);
  });

  it('never shows a unit with no published lesson (DQ-DEC-006: no empty units)', () => {
    const view = ready(buildPathView(sixUnits([], { withoutLessons: ['taxes', 'investing', 'remittances'] })));
    expect(view.units.map((u) => u.unit.id)).toEqual(['budgeting', 'credit', 'banking']);
  });

  it('reports all complete only when every unit is complete', () => {
    expect(ready(buildPathView(sixUnits(SUBJECTS.slice(0, 5).map((s) => `${s}-101`)))).allComplete).toBe(false);
    const done = ready(buildPathView(sixUnits(SUBJECTS.map((s) => `${s}-101`))));
    expect(done.allComplete).toBe(true);
    expect(done.recommendedLessonId).toBeNull();
  });
});
