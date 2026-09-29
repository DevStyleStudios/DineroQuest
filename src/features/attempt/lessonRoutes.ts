/**
 * Lesson route addresses.
 *
 * Authority: `06_ARCHITECTURE.md` section 5 (`lesson/[id]/index` → `DQ-SCR-010`,
 * `question` → `DQ-SCR-011`/`012`, `complete` → `DQ-SCR-014`) and `DQ-DEC-006`
 * ("`attempt-ended` and `reconcile` are approved routes" → `DQ-SCR-015`, `DQ-SCR-016`).
 *
 * The controller returns a `LessonRoute`; this turns it into an address. Screens
 * navigate by replacement (`06` section 6.2 rule 3), so back navigation from a result
 * can never return to a surface that would resubmit.
 */

import type { LessonRoute } from './lessonController';

export type LessonHref =
  | { pathname: '/lesson/[id]'; params: { id: string } }
  | { pathname: '/lesson/[id]/question'; params: { id: string } }
  | { pathname: '/lesson/[id]/attempt-ended'; params: { id: string } }
  | { pathname: '/lesson/[id]/complete'; params: { id: string } }
  | { pathname: '/lesson/[id]/reconcile'; params: { id: string } };

export function lessonHref(lessonId: string, route: LessonRoute): LessonHref {
  const params = { id: lessonId };
  switch (route) {
    case 'start':
      return { pathname: '/lesson/[id]', params };
    case 'question':
      return { pathname: '/lesson/[id]/question', params };
    case 'attemptEnded':
      return { pathname: '/lesson/[id]/attempt-ended', params };
    case 'complete':
      return { pathname: '/lesson/[id]/complete', params };
    case 'reconcile':
      return { pathname: '/lesson/[id]/reconcile', params };
  }
}

/** The learning path, where every lesson exit lands. */
export const PATH_HREF = '/(tabs)/learn' as const;
