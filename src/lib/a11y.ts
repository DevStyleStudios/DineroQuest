/**
 * Accessibility announcements.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5; `DQ-STATE-186`
 * (state-change announcement), whose prohibition is "silent material changes,
 * or repetitive noisy announcements".
 *
 * Both halves of that prohibition matter. A validation failure or a session
 * expiry that changes nothing a screen reader notices is a silent material
 * change. An announcement fired on every render is the noisy failure. So this
 * module de-duplicates: announcing the same message twice in a row is a no-op,
 * which lets a surface call it from an effect keyed on its state without
 * guarding every path by hand.
 *
 * `DQ-STATE-185` prohibits "announcing private data before access is confirmed",
 * so nothing here should ever be handed a display name, an email address, or any
 * account-bound value. Every current caller passes a localized Copy Deck string.
 */

import { AccessibilityInfo } from 'react-native';

let lastAnnounced: string | null = null;

export function announce(message: string): void {
  if (message.length === 0 || message === lastAnnounced) return;
  lastAnnounced = message;
  AccessibilityInfo.announceForAccessibility(message);
}

/**
 * Forget the last announcement so the next identical message is spoken again.
 * Called when a surface unmounts, so that re-entering it and hitting the same
 * error is still announced.
 */
export function resetAnnouncements(): void {
  lastAnnounced = null;
}
