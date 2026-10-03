/**
 * A screen-level status message: offline, unavailable, uncertain, expired, error.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 3 (Empty/error/offline/stale,
 * Uncertain outcome); `06_ARCHITECTURE.md` section 10.2;
 * `DQ-STATE-072`, `090`, `091`, `094`, `095`, `105`, `107`, `126`, `127`, `132`,
 * `145`, `186`, `191`.
 *
 * Section 3: "State includes what happened, what remains available, and a safe
 * next action." The `message` is what happened; `action` is the safe next action,
 * and there is no action when none is safe.
 *
 * THE UNCERTAIN CASE. Section 3: "Uncertain outcome — Never pair with a generic
 * retry that might duplicate a write." A caller renders `tone="uncertain"` and
 * passes a reconciliation action, never a retry. That is not enforced by this
 * component, which cannot know the difference; it is enforced by the flow modules,
 * where an unknown outcome is a distinct variant that only exposes a reconcile
 * path.
 *
 * `DQ-STATE-191` prohibits colour-only encoding. Each tone carries a text marker
 * as well as its colour, and the marker is hidden from assistive technology
 * because the message already says it.
 *
 * `DQ-STATE-186` requires material changes to be announced. The message is
 * announced on mount and whenever it changes, de-duplicated by `announce`.
 *
 * CONTRAST (Step 6). The message is always set in `color.text.primary`. The error
 * token is kept for the marker and the border, where the 3:1 non-text threshold
 * applies; as body text it measures under 4.5:1 in light appearance (see
 * `tests/unit/contrast.test.ts`). No token was changed.
 *
 * TWO WEIGHTS (Polish Pass 02, `DQ-DEC-020` C6). Only states that need attention —
 * error, offline, uncertain — are drawn as a bordered panel. An information message
 * (the lesson rule, all lessons complete, up to date, resumed) is a quiet line: the same
 * marker and text, with no border and no raised surface, so routine information stops
 * reading as a stack of cards. Role, announcement, and action are the same in both.
 */

import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { AppText } from './Text';
import { announce } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius, space } from '@/theme/tokens';

export type StatusTone = 'error' | 'uncertain' | 'offline' | 'info';

type StatusMessageProps = {
  message: string;
  tone: StatusTone;
  action?: { label: string; onPress: () => void };
  /** Set false to suppress the announcement when the caller announces instead. */
  announceOnChange?: boolean;
  testID?: string;
};

const MARKERS: Record<StatusTone, string> = {
  error: '!',
  uncertain: '?',
  offline: '—',
  info: 'i',
};

export function StatusMessage({
  message,
  tone,
  action,
  announceOnChange = true,
  testID,
}: StatusMessageProps): ReactNode {
  const { colors } = useAppTheme();

  useEffect(() => {
    if (announceOnChange) announce(message);
  }, [announceOnChange, message]);

  const accent =
    tone === 'error'
      ? colors.feedbackError
      : tone === 'uncertain'
        ? colors.actionSecondary
        : colors.borderDefault;

  const quiet = tone === 'info';

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={
        quiet
          ? styles.quiet
          : [styles.container, { backgroundColor: colors.surfaceRaised, borderColor: accent }]
      }
    >
      <View style={styles.row}>
        <AppText
          variant="bodyStrong"
          tone={tone === 'error' ? 'error' : 'secondary'}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={styles.marker}
        >
          {MARKERS[tone]}
        </AppText>
        <AppText variant="body" tone="primary" style={styles.message}>
          {message}
        </AppText>
      </View>

      {action === undefined ? null : (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} variant="secondary" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderRadius: radius.md,
    padding: space.lg,
    marginBottom: space.lg,
  },
  row: { flexDirection: 'row' },
  marker: { width: space.xl },
  message: { flex: 1 },
  action: { marginTop: space.md },
  quiet: { paddingVertical: space.xs, marginBottom: space.lg },
});
