/**
 * The supported language set.
 *
 * Authority: `DQ-CAP-001`, `DQ-CAP-002`, `DQ-DEC-007`.
 *
 * Spanish and English are peer languages (`DQ-DEC-007`). The order of this
 * array is the order the options are presented in, not a ranking: Spanish is
 * listed first because `DQ-FLOW-002` step 2 requires Spanish to be the initial
 * selection offered on first launch. Neither language is a translation layer
 * over the other, and there is no fallback from one to the other anywhere in
 * the product (`06_ARCHITECTURE.md` section 11 rule 5).
 *
 * This constant lives in `src/lib/` rather than `src/i18n/` because the
 * database and the service boundary both validate against it, and
 * `src/services/` may not import feature or i18n modules.
 */
export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * The language offered as the initial selection on first launch
 * (`DQ-FLOW-002` step 2). It is a presentation default only: nothing is
 * persisted until the learner deliberately continues (`DQ-CAP-001`
 * acceptance criterion 3).
 */
export const FIRST_LAUNCH_DEFAULT_LANGUAGE: Language = 'es';

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
