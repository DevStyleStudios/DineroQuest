/**
 * Design tokens.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 2. Every value below is transcribed
 * from that document's token tables. Section 7 forbids silently changing a
 * token or shipping a one-off treatment as a new rule, so nothing here may be
 * invented: a value not in `09` does not belong in this file.
 *
 * `DQ-STATE-192` requires every state distinction that survives in light
 * appearance to survive in dark, which is why the palette is expressed as one
 * role map with two values rather than as two unrelated palettes.
 */

export type ColorScheme = 'light' | 'dark';

export type Palette = {
  surfaceCanvas: string;
  surfaceRaised: string;
  surfaceSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderDefault: string;
  /** `09` v0.5: non-interactive lines only (separators, a dialog outline); never a control boundary. */
  borderDivider: string;
  actionPrimary: string;
  actionPrimaryPressed: string;
  actionSecondary: string;
  feedbackError: string;
  feedbackSuccess: string;
  focusRing: string;
};

const light: Palette = {
  surfaceCanvas: '#FAF7F2',
  surfaceRaised: '#FFFFFF',
  surfaceSubtle: '#F0EBE1',
  textPrimary: '#2C2B29',
  textSecondary: '#4A4845',
  textMuted: '#6D6964',
  // `09` v0.4 (2026-09-30, Product Owner): these three were darkened, hue and chroma
  // kept, until they met WCAG 2.2 AA (`tests/unit/contrast.test.ts`).
  borderDefault: '#948F88',
  // `09` v0.5 (`DQ-DEC-014`): the pre-v0.4 light boundary, kept for dividers.
  borderDivider: '#E5E0D8',
  actionPrimary: '#0E8760',
  actionPrimaryPressed: '#0E5B40',
  actionSecondary: '#BC8600',
  feedbackError: '#E05D52',
  // `09` v0.5 (`DQ-DEC-014`): the same green as the primary action.
  feedbackSuccess: '#0E8760',
  focusRing: '#0E5B40',
};

const dark: Palette = {
  surfaceCanvas: '#171715',
  surfaceRaised: '#24231F',
  surfaceSubtle: '#302E29',
  textPrimary: '#F5F1EA',
  textSecondary: '#D1CCC3',
  textMuted: '#ABA59B',
  // `09` v0.5 (`DQ-DEC-014`): lightened, hue and chroma kept, to 3:1 as a boundary.
  borderDefault: '#6F6C65',
  // `09` v0.5: the pre-v0.5 dark boundary, kept for dividers.
  borderDivider: '#48453E',
  actionPrimary: '#56C89A',
  actionPrimaryPressed: '#A0E5C9',
  actionSecondary: '#F1C84B',
  feedbackError: '#F08A80',
  feedbackSuccess: '#56C89A',
  focusRing: '#A0E5C9',
};

export const palettes: Record<ColorScheme, Palette> = { light, dark };

/** `09` section 2.2 `space` scale. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

/** `09` section 2.2 `radius` scale. */
export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

/**
 * `09` section 2.2 type scale, as size/lineHeight/weight triples.
 *
 * Line heights are absolute rather than multipliers because the document states
 * them that way. At a large system font scale these grow with the text: no
 * component sets a fixed container height, and section 2.2 requires intrinsic
 * height with no clipping or truncation of essential text.
 */
export const typeScale = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800' },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '800' },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: '700' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const;

/**
 * Minimum effective touch target, `09` section 3.
 *
 * Applied as `minHeight`/`minWidth` so that it is a floor rather than a fixed
 * size: at a large font scale the control grows past it instead of clipping.
 */
export const MIN_TOUCH_TARGET = 48;

/** `09` section 4: readable content is capped and centred on wide phones. */
export const MAX_CONTENT_WIDTH = 640;

/** `09` section 4: outer gutters are retained on narrow screens. */
export const OUTER_GUTTER = space.lg;
