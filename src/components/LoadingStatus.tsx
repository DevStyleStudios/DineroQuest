/**
 * A loading line: what is loading, stated in text and announced once.
 *
 * Authority: `DQ-STATE-002`, `DQ-STATE-003`; `10_DESIGN_HANDOFF.md` section 1
 * (Loading: "announce pending state; prevent duplicate submit");
 * `09_DESIGN_SYSTEM.md` section 3 (Loading: "announce loading sparingly, and never
 * show a skeleton as empty content"); `DQ-STATE-186`, `DQ-STATE-190`.
 *
 * Text rather than a spinner or skeleton: meaning must survive reduced motion, and a
 * skeleton of a protected surface would outline content the learner is not yet
 * entitled to see. `accessibilityState.busy` tells assistive technology the surface
 * is still working, and the announcement is de-duplicated by `announce`, so a chain of
 * loading surfaces during startup is spoken once rather than once per surface.
 */

import { useEffect, type ReactNode } from 'react';

import { AppText } from './Text';
import { announce } from '@/lib/a11y';

type LoadingStatusProps = {
  /** Visible text, e.g. "Loading…". */
  message: string;
  /** Spoken text, e.g. "Loading content". */
  accessibilityLabel: string;
  testID?: string;
};

export function LoadingStatus({ message, accessibilityLabel, testID }: LoadingStatusProps): ReactNode {
  useEffect(() => {
    announce(accessibilityLabel);
  }, [accessibilityLabel]);

  return (
    <AppText
      variant="body"
      tone="secondary"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      {message}
    </AppText>
  );
}
