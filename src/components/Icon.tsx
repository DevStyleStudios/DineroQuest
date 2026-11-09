/**
 * Vector icons for the lesson surfaces (Polish Pass 01, `DQ-DEC-018`).
 *
 * Authority: `09_DESIGN_SYSTEM.md` v0.7 sections 3 and 6. These replace the text glyphs
 * (✓ ✗ ✕ ⚡) that rendered differently by platform and font. They are simple original
 * geometry drawn in code — not taken from any other product — and they are always
 * decorative: every icon sits beside text that says the same thing, so each is hidden
 * from assistive technology.
 *
 * PLACEHOLDER. The energy bolt is a temporary symbol (`DQ-DEC-018` D10); the final
 * energy treatment is `OWNER_ACTIONS.md` OA-008 and remains open.
 */

import type { ReactNode } from 'react';
import Svg, { Path } from 'react-native-svg';

export type IconName = 'check' | 'cross' | 'close' | 'bolt' | 'review' | 'info';

type IconProps = { name: IconName; size?: number; color: string; strokeWidth?: number };

export function Icon({ name, size = 24, color, strokeWidth = 3 }: IconProps): ReactNode {
  const common = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`icon-${name}`}
    >
      {name === 'check' ? <Path d="M5 12.5l4.5 4.5L19 7.5" {...common} /> : null}
      {name === 'cross' ? <Path d="M7 7l10 10M17 7L7 17" {...common} /> : null}
      {name === 'close' ? <Path d="M6 6l12 12M18 6L6 18" {...common} /> : null}
      {name === 'bolt' ? (
        // Placeholder energy symbol (OA-008 open).
        <Path d="M13.5 2L5 13.5h6L10 22l9-12h-6l.5-8z" fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round" />
      ) : null}
      {name === 'review' ? (
        <>
          <Path d="M19 12a7 7 0 1 1-2.05-4.95" {...common} />
          <Path d="M19 4v4h-4" {...common} />
        </>
      ) : null}
      {name === 'info' ? (
        // Polish Pass 02: the details control ("¿Por qué?"). A circle with an "i".
        <>
          <Path d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z" {...common} />
          <Path d="M12 11v6M12 7.5v.01" {...common} />
        </>
      ) : null}
    </Svg>
  );
}
