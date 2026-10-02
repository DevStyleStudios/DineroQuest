/**
 * Accessibility announcements and focus.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5; `DQ-STATE-185` (screen-reader
 * operation), `DQ-STATE-186` (state-change announcement), whose prohibition is
 * "silent material changes, or repetitive noisy announcements".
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
 * account-bound value. Every current caller passes a localized Copy Deck string,
 * or lesson text the server returned to the signed-in learner.
 */

import { AccessibilityInfo } from 'react-native';

/** Any rendered host element: a `View`, a `TextInput`, a `Text`. */
export type AccessibilityTarget = Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0];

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
/**
 * Announce after whatever is being spoken now, instead of interrupting it (iOS queues;
 * where queuing is unavailable this is a plain announcement). Used for a follow-up such
 * as the energy an answer cost, which must not cut off the result itself.
 */
export function announceAfterCurrent(message: string): void {
  if (message.length === 0 || message === lastAnnounced) return;
  lastAnnounced = message;
  const withOptions = (AccessibilityInfo as { announceForAccessibilityWithOptions?: (m: string, o: { queue: boolean }) => void })
    .announceForAccessibilityWithOptions;
  if (typeof withOptions === 'function') withOptions(message, { queue: true });
  else AccessibilityInfo.announceForAccessibility(message);
}

export function resetAnnouncements(): void {
  lastAnnounced = null;
}

/**
 * Move screen-reader focus to an element.
 *
 * `09` section 5: "Focus order follows visual/reading order; focus moves to a modal
 * title or destructive warning". Used where the content under the reader's cursor is
 * replaced without a navigation — the next question on the same route, a loaded
 * lesson replacing its loading line, the first field that failed validation — so the
 * cursor lands on the new content instead of on nothing.
 *
 * `sendAccessibilityEvent(…, 'focus')` takes the host instance directly, so it works
 * under the new architecture where a numeric node handle is not guaranteed. A missing
 * element is a no-op: focus is an aid, never a condition of anything working.
 */
export function moveAccessibilityFocus(target: AccessibilityTarget | null | undefined): void {
  if (target === null || target === undefined) return;
  AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
}

/**
 * One announcement for every field that failed validation, in reading order.
 *
 * `DQ-STATE-056` requires the learner to learn "which field failed, why, and how to
 * correct it". The messages are already on screen beside each field; this states
 * them once, labelled, so a screen-reader user is not left to discover them by
 * exploring the form. Both parts are localized Copy Deck strings — never the value
 * the learner typed.
 */
export function fieldErrorAnnouncement(errors: ReadonlyArray<{ label: string; message: string }>): string {
  return errors.map(({ label, message }) => `${label}: ${message}`).join(' ');
}

/**
 * Report a failed form submission to assistive technology.
 *
 * `10_DESIGN_HANDOFF.md` `DQ-SCR-005`: "validation focus to first error";
 * `DQ-STATE-056` and `DQ-STATE-186`. Every failing field is announced once, in
 * `order`, and screen-reader focus moves to the first of them. A repeated submission
 * with the same errors is announced again: the learner acted, so silence would read as
 * success.
 */
export function reportFieldErrors<F extends string>(
  order: readonly F[],
  errors: Partial<Record<F, string>>,
  labels: Record<F, string>,
  targets: Partial<Record<F, AccessibilityTarget | null>>,
): void {
  const failing = order.filter((field) => errors[field] !== undefined);
  const first = failing[0];
  if (first === undefined) return;
  resetAnnouncements();
  announce(fieldErrorAnnouncement(failing.map((field) => ({ label: labels[field], message: errors[field] ?? '' }))));
  moveAccessibilityFocus(targets[first]);
}
