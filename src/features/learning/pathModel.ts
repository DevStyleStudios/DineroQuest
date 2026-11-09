/**
 * The learning-path view model, as a pure function of authoritative data.
 *
 * Authority: `DQ-FLOW-008` steps 4–7; `DQ-CAP-012` criteria 1 and 3, `DQ-CAP-013`
 * criteria 1 and 5, `DQ-CAP-014` criteria 1, 2 and 4, `DQ-CAP-015` criteria 1–3;
 * `DQ-STATE-023`–`027`, `040`, `041`, `142`.
 *
 * Every status here is read, not decided. "Completed" is `lesson_progress
 * .is_completed` exactly as the server recorded it (`08_DATA_FRESHNESS_CONTRACT.md`
 * section 3: completion — client may compute: never). The recommendation is the
 * first lesson, in the published order, that the server has not recorded as
 * complete — `DQ-CAP-014` criterion 2 limits it to "published availability and
 * accepted progress", and that is all it reads.
 *
 * A completion recorded under an earlier content version stays completed.
 * `DQ-CAP-023` criterion 4 requires existing completions to remain interpretable
 * after a revision "or [be] explicitly invalidated by an approved rule", and no such
 * rule exists.
 */

import type { LearningPathData, PathLesson, PathUnit } from '@/services/lessons';

export type PathLessonStatus =
  /** Recorded complete by the server. */
  | 'completed'
  /** The single recommended next lesson (`DQ-STATE-027`). */
  | 'recommended'
  /** Published, not complete, not the recommendation. */
  | 'available'
  /** Published but with no text in the learner's language (`DQ-STATE-142`). */
  | 'unavailable';

export type PathLessonView = { lesson: PathLesson; status: PathLessonStatus };
export type PathUnitView = { unit: PathUnit; lessons: PathLessonView[] };

export type PathView =
  /** `DQ-STATE-041`: a confirmed read with no published lesson. */
  | { kind: 'empty' }
  | {
      kind: 'ready';
      units: PathUnitView[];
      recommendedLessonId: string | null;
      /** `DQ-STATE-040`: nothing recorded complete yet. */
      firstTime: boolean;
      /** `DQ-STATE-025`: every available lesson is recorded complete. */
      allComplete: boolean;
    };

export function buildPathView(data: LearningPathData): PathView {
  const completed = new Set(data.progress.filter((p) => p.isCompleted).map((p) => p.lessonId));

  const units = [...data.units]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((unit) => ({ unit, lessons: [...unit.lessons].sort((a, b) => a.orderIndex - b.orderIndex) }))
    // A unit with no published lesson is not shown: `DQ-DEC-006` prohibits empty units.
    .filter((u) => u.lessons.length > 0);

  if (units.length === 0) return { kind: 'empty' };

  let recommendedLessonId: string | null = null;
  let availableCount = 0;
  let completedCount = 0;

  const unitViews: PathUnitView[] = units.map(({ unit, lessons }) => ({
    unit,
    lessons: lessons.map((lesson): PathLessonView => {
      if (lesson.title.length === 0) return { lesson, status: 'unavailable' };
      availableCount += 1;
      if (completed.has(lesson.id)) {
        completedCount += 1;
        return { lesson, status: 'completed' };
      }
      if (recommendedLessonId === null) {
        recommendedLessonId = lesson.id;
        return { lesson, status: 'recommended' };
      }
      return { lesson, status: 'available' };
    }),
  }));

  return {
    kind: 'ready',
    units: unitViews,
    recommendedLessonId,
    firstTime: completedCount === 0,
    allComplete: availableCount > 0 && completedCount === availableCount,
  };
}

/**
 * What the learner can see of a path, as one comparable string.
 *
 * Covers exactly what is displayed and carries meaning — which lessons exist, in what
 * order, with what title and status — so two reads with the same fingerprint look the
 * same on screen, and two with different fingerprints do not. Used only to tell
 * `DQ-STATE-117` from `DQ-STATE-118` after a refresh; it decides nothing about
 * progress.
 */
export function pathFingerprint(view: PathView): string {
  if (view.kind === 'empty') return 'empty';
  return view.units
    .map((u) => `${u.unit.id}:${u.unit.title}[${u.lessons.map((l) => `${l.lesson.id}:${l.lesson.title}:${l.status}`).join(',')}]`)
    .join('|');
}

/**
 * The result of a completed refresh, as the learner should hear it.
 *
 * `DQ-STATE-117` (updated after refresh) prohibits "replacing content without any
 * perceivable indication that it changed", so any change is reported, whatever
 * started the refresh — a completion recorded on another device (`DQ-STATE-119`)
 * arrives this way. `DQ-STATE-118` (unchanged after refresh) prohibits presenting a
 * no-change refresh as a failure; it is reported only when the learner asked for the
 * refresh, because confirming every silent background re-read would be the "noisy
 * announcement" `DQ-STATE-186` prohibits. A failed refresh is not an outcome here: it
 * is `DQ-STATE-115`, reported by the surface.
 */
export function refreshOutcome(
  before: string | null,
  after: string | null,
  requestedByLearner: boolean,
): 'updated' | 'unchanged' | null {
  if (before === null || after === null) return null;
  if (before !== after) return 'updated';
  return requestedByLearner ? 'unchanged' : null;
}
