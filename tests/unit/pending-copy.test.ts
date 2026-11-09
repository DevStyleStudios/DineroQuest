/**
 * Copy that is in the build but NOT yet approved by the owner (`DQ-DEC-022`/`023`).
 * Each pending key must exist in both languages, and the list may only change
 * deliberately: approving a string removes it here and from `PENDING_COPY_KEYS`.
 * An external-tester build may not ship while the list is non-empty
 * (`docs/supporting/BETA_FAST_TRACK_PLAN.md`, beta-candidate criteria).
 */
import { PENDING_COPY_KEYS, copyBundles } from '@/i18n/copy';

describe('pending (unapproved) copy', () => {
  it('is listed explicitly', () => {
    expect([...PENDING_COPY_KEYS].sort()).toEqual(
      [
        'scr014.xpEarned',
        'scr014.xpEarnedA11y',
        'tabs.learn',
        'tabs.profile',
        'profile.title',
        'profile.settings',
        'profile.xpTotal',
        'profile.xpTotalA11y',
        'profile.xpNote',
        'settings.title',
        'settings.language',
        'settings.signOut',
        'settings.signingOut',
      ].sort(),
    );
  });

  it.each(PENDING_COPY_KEYS)('%s exists in Spanish and English', (key) => {
    expect(copyBundles.es[key].length).toBeGreaterThan(0);
    expect(copyBundles.en[key].length).toBeGreaterThan(0);
  });
});
