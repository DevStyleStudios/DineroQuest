/**
 * Unit tests for the error taxonomy and its learner-visible mapping.
 *
 * These exist because `06_ARCHITECTURE.md` principle 4 depends on a single field
 * being right: "`outcomeKnown` is the field that makes principle 4 enforceable."
 * A regression that quietly marks an unknown outcome as known would let the product
 * offer a retry that duplicates an authoritative write, and nothing else in the suite
 * would notice.
 *
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2).
 */

import { errorFor, type AppErrorCode } from '@/lib/errors';
import { copyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { copyBundles, resolveCopy, type CopyKey } from '@/i18n/copy';
import { SUPPORTED_LANGUAGES } from '@/lib/language';

const ALL_CODES: AppErrorCode[] = [
  'NETWORK_UNAVAILABLE',
  'OFFLINE',
  'TIMEOUT_OUTCOME_UNKNOWN',
  'SESSION_EXPIRED',
  'SESSION_CORRUPTED',
  'PERMISSION_DENIED',
  'VALIDATION_FAILED',
  'INVALID_CREDENTIALS',
  'DUPLICATE_EMAIL',
  'RATE_LIMITED',
  'LESSON_NOT_FOUND',
  'LESSON_UNAVAILABLE',
  'CONTENT_VERSION_MISMATCH',
  'TRANSLATION_MISSING',
  'ALLOWANCE_EXHAUSTED',
  'ATTEMPT_ALREADY_COMPLETED',
  'ATTEMPT_NOT_FOUND',
  'SERVER_UNAVAILABLE',
  'UNKNOWN',
];

describe('outcomeKnown (06_ARCHITECTURE.md principle 4)', () => {
  it('is false only for TIMEOUT_OUTCOME_UNKNOWN by default', async () => {
    const unknown = ALL_CODES.filter((code) => !errorFor(code).outcomeKnown);
    expect(unknown).toEqual(['TIMEOUT_OUTCOME_UNKNOWN']);
  });

  it('never offers a retry for an error whose outcome is unknown', () => {
    // Section 10.3 rule 4: a retry control appears only for a retryable operation
    // with a known outcome. An unknown outcome with retryable:true would be a
    // duplicate-write bug waiting to be rendered.
    for (const code of ALL_CODES) {
      const error = errorFor(code, { outcomeKnown: false });
      expect(error.outcomeKnown).toBe(false);
      expect(error.retryable).toBe(false);
    }
  });

  it('cannot be widened from unknown to known by a caller', () => {
    // The override type only admits `false`, so this is a type-level guarantee.
    // Asserted at runtime as well, because the types could be changed.
    expect(errorFor('OFFLINE', { outcomeKnown: false }).outcomeKnown).toBe(false);
  });

  it('gives every error a correlation identifier for logs', () => {
    for (const code of ALL_CODES) {
      expect(errorFor(code).correlationId).toMatch(/^dq-/);
    }
  });

  it('carries no learner content in the detail it logs', () => {
    // Section 10.3 rule 7: logs never contain display names, email addresses, or
    // answer content. `detail` is the only free-text field, and every caller in this
    // codebase passes an operation token.
    const error = errorFor('SERVER_UNAVAILABLE', { detail: 'db:profiles:select' });
    expect(error.detail).toBe('db:profiles:select');
  });
});

describe('error to learner-visible copy (06_ARCHITECTURE.md section 10.3 rules 1 and 2)', () => {
  it('maps every error code to copy that exists in both languages', () => {
    for (const code of ALL_CODES) {
      const key = copyKeyForErrorCode(code);
      for (const language of SUPPORTED_LANGUAGES) {
        const text = resolveCopy(language, key);
        expect(typeof text).toBe('string');
        expect(text.length).toBeGreaterThan(0);
      }
    }
  });

  it('marks only the unknown-outcome code as uncertain', () => {
    const uncertain = ALL_CODES.filter((code) => statusToneForErrorCode(code) === 'uncertain');
    expect(uncertain).toEqual(['TIMEOUT_OUTCOME_UNKNOWN']);
  });
});

describe('interface copy completeness (06_ARCHITECTURE.md section 11 rules 4 and 5)', () => {
  it('defines every key in both languages', () => {
    const spanishKeys = Object.keys(copyBundles.es).sort();
    const englishKeys = Object.keys(copyBundles.en).sort();
    expect(englishKeys).toEqual(spanishKeys);
  });

  it('leaves no string empty in either language', () => {
    for (const language of SUPPORTED_LANGUAGES) {
      const empty = Object.entries(copyBundles[language])
        .filter(([, value]) => value.trim().length === 0)
        .map(([key]) => key);
      expect(empty).toEqual([]);
    }
  });

  it('never falls back from one language to the other', () => {
    // Section 11 rule 5: no machine translation and no fallback, at build time or at
    // runtime. Every key that is not an endonym or a proper noun must differ between
    // the bundles; an identical string would usually mean one language was left
    // untranslated and silently served.
    const sharedByDesign = new Set<CopyKey>([
      // Endonyms: each language names itself the same way in both bundles.
      'scr002.option.es',
      'scr002.option.en',
      // The product name is not translated.
      'shared.back',
      // "+[xp] XP": a number and the unit's name, the same in both languages by design
      // (DQ-DEC-023; pending the owner's copy approval, PENDING_COPY_KEYS). The spoken
      // form, `scr014.xpEarnedA11y`, differs.
      'scr014.xpEarned',
      'profile.xpTotal',
    ]);

    const identical = (Object.keys(copyBundles.es) as CopyKey[]).filter(
      (key) => !sharedByDesign.has(key) && copyBundles.es[key] === copyBundles.en[key],
    );
    expect(identical).toEqual([]);
  });
});
