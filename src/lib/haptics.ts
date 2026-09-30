/**
 * Haptic feedback that supplements a result.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 ("Haptics can supplement feedback but
 * never convey required meaning"); `DQ-FLOW-011` ("Result announcements must not rely
 * on motion, haptics, or color alone"); `DQ-DEC-012` (Duolingo parity, gap P-22 in
 * `DUOLINGO_PARITY_GAP_ANALYSIS.md`).
 *
 * Every result this accompanies is already stated in text, by a glyph, and to screen
 * readers, so a missing, disabled, or failed haptic loses nothing. The operating
 * system decides whether haptics play at all (for example, iOS System Haptics), and
 * nothing here overrides that.
 *
 * An incorrect answer uses the "warning" pattern, not "error": the feedback is meant
 * to be respectful and educational (`DQ-FLOW-011` step 5), not an alarm.
 *
 * Failures are swallowed on purpose. A device without a haptic engine, or a module
 * that is unavailable, must never interrupt the lesson.
 */

import * as Haptics from 'expo-haptics';

function play(type: Haptics.NotificationFeedbackType): void {
  try {
    void Haptics.notificationAsync(type).catch(() => undefined);
  } catch {
    // No haptic engine or module: nothing to supplement with.
  }
}

/** After the server's evaluation of an answer is shown. */
export function answerResultHaptic(correct: boolean): void {
  play(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
}

/** After a completion the server confirmed. */
export function completionHaptic(): void {
  play(Haptics.NotificationFeedbackType.Success);
}
