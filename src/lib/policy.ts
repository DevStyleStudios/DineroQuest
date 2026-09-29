/**
 * Policy consent versions recorded at registration.
 *
 * Authority: `DQ-CAP-011`; `DQ-DEC-006` development-review boundary;
 * `07_DATABASE_AND_PRIVACY.md` section 5.9.
 *
 * `DQ-CAP-011` acceptance criterion 5 requires the stored version identifier to
 * be sufficient to reconstruct exactly which policy text the learner accepted.
 * These placeholders satisfy that only in the narrow sense that they identify
 * the text as an internal development draft: **no public policy text exists
 * yet** (OWNER_ACTIONS OA-005). `DQ-DEC-006` states plainly that no external
 * tester, beta, or public release may rely on them.
 *
 * The exact string is taken from `supabase/seed.sql`, which records it as the
 * value "for the Step 3 registration flow to reference". Note for review:
 * `docs/supporting/DECISION_LOG.md` writes the same version with an em dash
 * ("DRAFT v0.1 — INTERNAL DEVELOPMENT ONLY") while `seed.sql` uses an ASCII
 * hyphen. They are different strings and therefore different consent records.
 * The seed spelling is used here because it is the machine-readable record that
 * names this flow; reconciling the two is an owner decision, not a code change.
 */

import type { Database } from '@/types/database';

export type PolicyType = Database['public']['Tables']['policy_acceptances']['Row']['policy_type'];

export const POLICY_VERSION_PLACEHOLDER = 'DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY';

/**
 * The policy types whose acceptance is recorded by registration.
 *
 * The database constrains `policy_type` to exactly these two values. The
 * registration surface presents one combined acknowledgement covering both
 * documents, matching the approved Copy Deck entry `DQ-SCR-005.consent`, and
 * records one row per policy type so that each is independently attributable.
 * Consent is never pre-checked and never inferred from continuation
 * (`DQ-STATE-057`, `DQ-CAP-011` acceptance criterion 2).
 */
export const REQUIRED_POLICY_TYPES: readonly PolicyType[] = ['privacy', 'terms'];

export type PolicyAcceptanceRecord = {
  policyType: PolicyType;
  policyVersion: string;
};

export function requiredPolicyAcceptances(): PolicyAcceptanceRecord[] {
  return REQUIRED_POLICY_TYPES.map((policyType) => ({
    policyType,
    policyVersion: POLICY_VERSION_PLACEHOLDER,
  }));
}
