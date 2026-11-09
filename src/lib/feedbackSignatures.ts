/**
 * Feedback signatures (`src/lib/feedbackSignatures.ts`): the one place that decides how each learner-facing event feels.
 *
 * Authority: `09_DESIGN_SYSTEM.md` v0.7 sections 5.1 (motion) and 5.2 (haptics);
 * `POLISH_PASS_01_PROPOSAL.md` section 4.1; `DQ-DEC-018`.
 *
 * A screen asks for an event — "the answer was incorrect", "energy was spent" — and
 * never picks its own haptic or timing. That keeps the same event feeling the same on
 * every surface, and makes the whole set testable in one place.
 *
 * Every signature is a supplement. The event is always also stated in text, by an
 * icon, and to screen readers (`DQ-STATE-191`, `DQ-STATE-186`); motion is skipped under
 * Reduce Motion (`DQ-STATE-190`); the OS decides whether haptics play.
 *
 * DEDUPLICATION. The learning path stays mounted under the lesson, so two surfaces can
 * observe the same energy change at once. A signature played with a key is played
 * once per key: the second surface to ask for "energy 23 → 21" plays nothing.
 */

import { playHaptic, type HapticPattern } from '@/lib/haptics';
import { LOW_ENERGY_THRESHOLD } from '@/theme/tokens';

export type FeedbackEvent =
  | 'select'
  | 'correct'
  | 'incorrect'
  | 'energySpent'
  | 'energyLow'
  | 'energyEmpty'
  | 'energyRefilled'
  | 'reviewStart'
  | 'lessonComplete';

type Signature = { haptic: HapticPattern; delayMs?: number };

/** `09` v0.7 section 5.2. */
export const SIGNATURES: Record<FeedbackEvent, Signature> = {
  select: { haptic: 'selection' },
  correct: { haptic: 'success' },
  // `DQ-DEC-018` D5: the stronger Error pattern; still a supplement, never the signal.
  incorrect: { haptic: 'error' },
  // Kept apart in time from the result haptic, so the two read as separate events.
  energySpent: { haptic: 'selection', delayMs: 250 },
  energyLow: { haptic: 'warning' },
  energyEmpty: { haptic: 'warning' },
  energyRefilled: { haptic: 'success' },
  reviewStart: { haptic: 'soft' },
  lessonComplete: { haptic: 'success' },
};

const played = new Set<string>();

/**
 * Play an event's signature. With a `key`, the event plays at most once for that key
 * (see the header). Returns whether it played.
 */
export function playSignature(event: FeedbackEvent, key?: string): boolean {
  if (key !== undefined) {
    const id = `${event}:${key}`;
    if (played.has(id)) return false;
    played.add(id);
  }
  const { haptic, delayMs } = SIGNATURES[event];
  if (delayMs === undefined) playHaptic(haptic);
  else setTimeout(() => playHaptic(haptic), delayMs);
  return true;
}

/** For tests: forget which keyed signatures have played. */
export function resetSignatures(): void {
  played.clear();
}

/**
 * The energy events implied by a change in the SERVER's balance. Pure: the client
 * computes no balance — both numbers are values the server returned — it only names
 * what the difference means.
 *
 * - spent: the balance went down (a repeat that spent nothing produces no event);
 * - low: it crossed into the low band (≤ 5) without reaching 0;
 * - empty: it reached 0;
 * - refilled: it rose from 0.
 */
export function energyEvents(previous: number | null, next: number | null): FeedbackEvent[] {
  if (previous === null || next === null || previous === next) return [];
  const events: FeedbackEvent[] = [];
  if (next < previous) events.push('energySpent');
  if (next < previous && next === 0) events.push('energyEmpty');
  else if (next < previous && previous > LOW_ENERGY_THRESHOLD && next <= LOW_ENERGY_THRESHOLD) events.push('energyLow');
  if (previous === 0 && next > 0) events.push('energyRefilled');
  return events;
}
