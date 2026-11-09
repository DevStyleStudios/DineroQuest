/**
 * The low-level haptic player. Screens never call this directly: they play a feedback
 * signature (`src/lib/feedbackSignatures.ts`), which decides which haptic an event gets.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 ("Haptics can supplement feedback but
 * never convey required meaning") and section 5.2 (v0.7 signatures, `DQ-DEC-018`).
 *
 * Every event this accompanies is also stated in text, by an icon, and to screen
 * readers, so a missing, disabled, or failed haptic loses nothing. The operating
 * system decides whether haptics play at all (for example, iOS System Haptics), and
 * nothing here overrides that.
 *
 * Failures are swallowed on purpose. A device without a haptic engine, or a module
 * that is unavailable, must never interrupt the lesson.
 */

import * as Haptics from 'expo-haptics';

export type HapticPattern = 'selection' | 'soft' | 'success' | 'warning' | 'error';

export function playHaptic(pattern: HapticPattern): void {
  try {
    switch (pattern) {
      case 'selection':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        return;
      case 'soft':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
        return;
      case 'success':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
        return;
      case 'warning':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
        return;
      case 'error':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
        return;
    }
  } catch {
    // No haptic engine or module: nothing to supplement with.
  }
}
