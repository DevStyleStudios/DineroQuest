/**
 * Automated WCAG contrast check over the token pairs the interface actually uses.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 2.1 ("All text/background and control states
 * must meet WCAG 2.2 AA"); `11_TEST_STRATEGY.md` section 5.3 (Contrast: "WCAG 2.2 AA in
 * light and dark appearance"); `DQ-STATE-192`.
 *
 * WHAT THIS PROVES. The ratio of each listed foreground/background token pair, in both
 * appearances, computed with the WCAG 2.x relative-luminance formula. It does not prove
 * how a device renders those colours, and it is not the accessibility QA of section 5.3,
 * which needs physical devices and a named human.
 *
 * THRESHOLDS (WCAG 2.2): 4.5:1 for body text; 3:1 for large text (at least 18.66px bold
 * or 24px regular — `type.h2` 22/700 and `type.display` 32/800 qualify, 16px bold does
 * not) and for non-text marks and component boundaries that carry meaning (1.4.11).
 *
 * ENFORCED. Every pair below must meet its threshold in both appearances; a failing pair
 * fails this suite. `DQ-DEC-009` (2026-09-30, Product Owner) darkened three light tokens
 * so that the pairs recorded here as failures in `DQ-AI-012` now pass: white on
 * `color.action.primary` (4.5:1), and `color.border.default` and the uncertain-status
 * border `color.action.secondary` against the page and their own fill (3:1, WCAG
 * 1.4.11). Those requirements are also asserted by name below.
 *
 * OPEN. `09` section 7 forbids changing a token without an approving human. The one
 * pair still under its threshold — the dark-appearance default boundary, which
 * `DQ-DEC-009` did not cover — is listed in OPEN_OWNER_DECISIONS and asserted to STILL
 * fail, so when the owner changes that token this test forces the record to be removed
 * rather than going stale. No light-appearance pair may be listed there.
 */

import { palettes, type ColorScheme, type Palette } from '@/theme/tokens';

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const BODY_TEXT = 4.5;
const LARGE_OR_NON_TEXT = 3;

type Role = keyof Palette | 'onAction';

type UsedPair = {
  foreground: Role;
  background: keyof Palette;
  threshold: number;
  /** Where the pair appears, so a failure names the surface it affects. */
  usedBy: string;
};

/** `AppText` tone `onAction`: raised in light, canvas in dark (`src/components/Text.tsx`). */
function resolve(role: Role, scheme: ColorScheme): string {
  const p = palettes[scheme];
  if (role === 'onAction') return scheme === 'dark' ? p.surfaceCanvas : p.surfaceRaised;
  return p[role];
}

const SURFACES: Array<keyof Palette> = ['surfaceCanvas', 'surfaceRaised', 'surfaceSubtle'];

const USED_PAIRS: UsedPair[] = [
  // Text roles on every surface they are placed on.
  ...SURFACES.map((background) => ({
    foreground: 'textPrimary' as const,
    background,
    threshold: BODY_TEXT,
    usedBy: 'all body copy, titles, status and field-error messages, option labels',
  })),
  ...SURFACES.map((background) => ({
    foreground: 'textSecondary' as const,
    background,
    threshold: BODY_TEXT,
    usedBy: 'supporting copy, captions, field labels, path status labels',
  })),
  ...SURFACES.map((background) => ({
    foreground: 'textMuted' as const,
    background,
    threshold: BODY_TEXT,
    usedBy: 'unselected option marks, unavailable path rows, disabled button labels',
  })),
  // Filled primary action.
  {
    foreground: 'onAction',
    background: 'actionPrimary',
    threshold: BODY_TEXT,
    usedBy: 'primary button label (16/700) — every screen’s main action',
  },
  {
    foreground: 'onAction',
    background: 'actionPrimaryPressed',
    threshold: BODY_TEXT,
    usedBy: 'primary button label while pressed',
  },
  // Feedback marks: large glyphs or non-text meaning carriers.
  {
    foreground: 'feedbackError',
    background: 'surfaceRaised',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'incorrect-result glyph (h2), error "!" marker, error borders, destructive border',
  },
  {
    foreground: 'feedbackError',
    background: 'surfaceCanvas',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'field-error "!" marker, error input border',
  },
  {
    foreground: 'feedbackError',
    background: 'surfaceSubtle',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'destructive button border while pressed; ✗ mark and border on a chosen, checked option (Step 7)',
  },
  {
    foreground: 'feedbackSuccess',
    background: 'surfaceCanvas',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'completion check mark (display)',
  },
  {
    foreground: 'feedbackSuccess',
    background: 'surfaceRaised',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'correct-result border',
  },
  {
    foreground: 'feedbackSuccess',
    background: 'surfaceSubtle',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'border of a chosen option checked as correct (Step 7, DQ-DEC-012 P-06)',
  },
  {
    foreground: 'actionPrimary',
    background: 'surfaceRaised',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'selected option border, secondary button border',
  },
  {
    foreground: 'actionPrimary',
    background: 'surfaceSubtle',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'selected option border, recommended path row border, lesson progress fill on its track (Step 7)',
  },
  ...SURFACES.map((background) => ({
    foreground: 'focusRing' as const,
    background,
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'focused field border, pressed borders',
  })),
  // Boundaries. WCAG 1.4.11 asks 3:1 of the visual information needed to identify a
  // component; `DQ-DEC-009` applies it to these boundaries even though every such
  // control also has a persistent text label. A disabled button's border is not listed:
  // 1.4.11 does not apply to inactive components.
  {
    foreground: 'borderDefault',
    background: 'surfaceCanvas',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'unfocused text-field and option boundary against the page',
  },
  {
    foreground: 'borderDefault',
    background: 'surfaceRaised',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'unselected option and path-row boundary on its own surface',
  },
  {
    foreground: 'actionSecondary',
    background: 'surfaceRaised',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'uncertain-outcome status border against its own fill (DQ-STATE-072)',
  },
  {
    foreground: 'actionSecondary',
    background: 'surfaceCanvas',
    threshold: LARGE_OR_NON_TEXT,
    usedBy: 'uncertain-outcome status border against the page (DQ-STATE-072)',
  },
];

/**
 * Pairs still under AA, recorded for the Product Owner. Changing a token is a
 * design-system decision (`09` section 7), not Claude Code's.
 */
const OPEN_OWNER_DECISIONS: Array<{ scheme: ColorScheme; foreground: Role; background: keyof Palette }> = [
  // Dark `color.border.default` #48453E as a control boundary is 1.88:1 on the canvas and
  // 1.64:1 on raised surfaces. `DQ-DEC-009` approved darkening the LIGHT boundary only;
  // the dark value needs its own decision.
  { scheme: 'dark', foreground: 'borderDefault', background: 'surfaceCanvas' },
  { scheme: 'dark', foreground: 'borderDefault', background: 'surfaceRaised' },
];

function isOpenDecision(scheme: ColorScheme, pair: UsedPair): boolean {
  return OPEN_OWNER_DECISIONS.some(
    (f) => f.scheme === scheme && f.foreground === pair.foreground && f.background === pair.background,
  );
}

describe('the ratio formula', () => {
  it('matches the WCAG reference points', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
    // #767676 on white is the well-known 4.54:1 grey.
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
  });
});

describe.each<ColorScheme>(['light', 'dark'])('%s appearance', (scheme) => {
  const passing = USED_PAIRS.filter((pair) => !isOpenDecision(scheme, pair));

  it.each(passing.map((pair) => [`${pair.foreground} on ${pair.background}`, pair] as const))(
    '%s meets its WCAG AA threshold',
    (_name, pair) => {
      const ratio = contrastRatio(resolve(pair.foreground, scheme), resolve(pair.background, scheme));
      expect({ pair: `${pair.foreground}/${pair.background}`, usedBy: pair.usedBy, ratio: Number(ratio.toFixed(2)), pass: ratio >= pair.threshold }).toEqual(
        expect.objectContaining({ pass: true }),
      );
    },
  );
});

describe('pairs open for an owner decision', () => {
  it.each(OPEN_OWNER_DECISIONS.map((f) => [`${f.scheme}: ${f.foreground} on ${f.background}`, f] as const))(
    '%s still fails, so the record is still true',
    (_name, failure) => {
      const pair = USED_PAIRS.find((p) => p.foreground === failure.foreground && p.background === failure.background);
      expect(pair).toBeDefined();
      const ratio = contrastRatio(resolve(failure.foreground, failure.scheme), resolve(failure.background, failure.scheme));
      expect(ratio).toBeLessThan(pair?.threshold ?? 0);
    },
  );
});

describe('DQ-DEC-009 light-appearance requirements', () => {
  const light = palettes.light;

  it('white labels on the primary fill meet 4.5:1 (4.51:1 at #0E8760)', () => {
    const ratio = contrastRatio(light.surfaceRaised, light.actionPrimary);
    expect(ratio).toBeGreaterThanOrEqual(BODY_TEXT);
    expect(Number(ratio.toFixed(2))).toBe(4.51);
  });

  it.each(['surfaceCanvas', 'surfaceRaised'] as const)('the default boundary meets 3:1 on %s', (background) => {
    expect(contrastRatio(light.borderDefault, light[background])).toBeGreaterThanOrEqual(LARGE_OR_NON_TEXT);
  });

  it.each(['surfaceCanvas', 'surfaceRaised'] as const)('the uncertain-status boundary meets 3:1 on %s', (background) => {
    expect(contrastRatio(light.actionSecondary, light[background])).toBeGreaterThanOrEqual(LARGE_OR_NON_TEXT);
  });

  it('no light-appearance pair is exempted', () => {
    expect(OPEN_OWNER_DECISIONS.filter((entry) => entry.scheme === 'light')).toEqual([]);
  });
});

describe('the error token is not used as body text', () => {
  // This is why error messages moved to `color.text.primary`: in light appearance the
  // error token reads under 4.5:1 on every surface it could sit on. It remains correct
  // for the large glyph, the marker, and borders (3:1), which the pairs above cover.
  it.each(SURFACES)('light: feedbackError on %s is under 4.5:1', (background) => {
    expect(contrastRatio(palettes.light.feedbackError, palettes.light[background])).toBeLessThan(BODY_TEXT);
  });
});
