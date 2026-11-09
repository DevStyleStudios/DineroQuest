/**
 * Whether a screen's fixed header and footer stay fixed, or join the scroll content.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 2.2 ("never clip, truncate essential text")
 * and section 4 (fixed CTAs; one scroll owner; "Layout changes at text scale or
 * keyboard appearance must preserve the focused field, its label/error, and the
 * primary action in view"); `DQ-STATE-187`, `DQ-STATE-188`, `DQ-STATE-060`.
 *
 * WHY THIS EXISTS. A fixed header and footer grow with the system text size, and the
 * scroll region between them gets whatever is left. At the largest accessibility
 * sizes — worse with the keyboard open — two wrapped buttons and a wrapped progress
 * line can leave the question, the form field, or the explanation almost no room, or
 * none. `DQ-STATE-188` prohibits exactly that ("Truncating explanations, errors, or
 * destructive warnings"). So when the fixed chrome would take more than half of the
 * space available to the screen, it is placed inside the scroll content instead:
 * header first, footer last. Every control is still present and reachable by
 * scrolling, and the content is never squeezed out of view.
 *
 * At default and moderately large text sizes the chrome is far below the threshold and
 * the section 4 fixed layout is unchanged. The decision uses content heights, which
 * are the same in either placement, so it cannot oscillate between the two.
 */

/** Fixed chrome may use at most this share of the space available to the screen. */
export const MAX_FIXED_CHROME_SHARE = 0.5;

export type ChromeMeasurements = {
  /** Height of the header's content, 0 when there is no header. */
  headerContent: number;
  /** Height of the footer's content, 0 when there is no footer. */
  footerContent: number;
  /** Padding the fixed header adds around its content. */
  headerPadding: number;
  /** Padding the fixed footer adds around its content, including the bottom inset. */
  footerPadding: number;
  /** Height available to header, scroll region, and footer together (keyboard excluded). */
  available: number;
};

export function chromePlacement(m: ChromeMeasurements): 'fixed' | 'inline' {
  // Nothing measured yet: keep the specified fixed layout.
  if (m.available <= 0) return 'fixed';
  const header = m.headerContent > 0 ? m.headerContent + m.headerPadding : 0;
  const footer = m.footerContent > 0 ? m.footerContent + m.footerPadding : 0;
  if (header + footer === 0) return 'fixed';
  return header + footer > m.available * MAX_FIXED_CHROME_SHARE ? 'inline' : 'fixed';
}
