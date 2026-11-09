/**
 * Copy approval state (`DQ-DEC-023`/`024`). The lists may only change deliberately.
 *
 * - `PENDING_COPY_KEYS`: in the build but not approved even as working copy. An
 *   external-tester build may not ship while it is non-empty. Empty since `DQ-DEC-024`.
 * - `WORKING_COPY_KEYS`: approved as working copy; final review before external beta.
 * - `LEGAL_REVIEW_COPY_KEYS`: consent and policy wording, to be reviewed against the final
 *   privacy policy and terms before external beta.
 */
import { LEGAL_REVIEW_COPY_KEYS, PENDING_COPY_KEYS, WORKING_COPY_KEYS, copyBundles, type CopyKey } from '@/i18n/copy';

describe('copy approval lists', () => {
  it('has no string pending even working-copy approval', () => {
    expect(PENDING_COPY_KEYS).toEqual([]);
  });

  it('lists the working copy explicitly', () => {
    expect([...WORKING_COPY_KEYS].sort()).toEqual(
      [
        'scr014.xpEarned',
        'scr014.xpEarnedA11y',
        'tabs.learn',
        'tabs.profile',
        'profile.title',
        'profile.edit',
        'profile.settings',
        'profile.xpTotal',
        'profile.xpTotalA11y',
        'profile.xpNote',
        'profileEdit.title',
        'profileEdit.nameLabel',
        'profileEdit.save',
        'profileEdit.saved',
        'settings.title',
        'settings.language',
        'settings.policies',
        'settings.signOut',
        'settings.signingOut',
        'resource.title',
        'resource.privacy',
        'resource.terms',
        'resource.support',
        'a11y.opensOutside',
        'scr002.helper',
      ].sort(),
    );
  });

  it('lists the consent and policy wording that needs legal review', () => {
    expect([...LEGAL_REVIEW_COPY_KEYS].sort()).toEqual(
      ['scr005.consent', 'state.057.consentMissing', 'state.145.policyResourceUnavailable', 'resource.privacy', 'resource.terms'].sort(),
    );
  });

  it.each([...WORKING_COPY_KEYS, ...LEGAL_REVIEW_COPY_KEYS])('%s exists in Spanish and English', (key: CopyKey) => {
    expect(copyBundles.es[key].length).toBeGreaterThan(0);
    expect(copyBundles.en[key].length).toBeGreaterThan(0);
  });
});

describe('the named documents (DQ-DEC-024)', () => {
  it('are "Términos de uso" and "Terms of Use" wherever the terms are named', () => {
    for (const key of ['scr005.consent', 'state.057.consentMissing', 'resource.terms'] as const) {
      expect(copyBundles.es[key]).toContain('Términos de uso');
      expect(copyBundles.en[key]).toContain('Terms of Use');
    }
  });

  it('keep the shorter navigation label "Privacidad y términos" / "Privacy and terms"', () => {
    expect(copyBundles.es['settings.policies']).toBe('Privacidad y términos');
    expect(copyBundles.en['settings.policies']).toBe('Privacy and terms');
  });
});
