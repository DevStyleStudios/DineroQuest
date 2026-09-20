/**
 * The learner's own profile read.
 *
 * Authority: `06_ARCHITECTURE.md` section 9.2 (`getProfile`);
 * `08_DATA_FRESHNESS_CONTRACT.md` section 4 (`['profile', userId]`).
 *
 * SCOPE NOTE. This read exists in Slice 01 Step 3 to serve `DQ-CAP-001`
 * acceptance criterion 4 and `DQ-FLOW-005` step 9: after sign-in the account's
 * stored language preference becomes authoritative over the device-local one.
 * It is NOT the profile-management capability `DQ-CAP-008`, which is outside the
 * slice — there is no update path here, and no profile surface exists.
 *
 * The projection is `id, display_name, language` and nothing else. The profile
 * table in this slice has no other learner-facing column, and selecting `*`
 * would silently start returning any column a later migration adds.
 *
 * `userId` is passed in and used in the filter even though RLS already restricts
 * the row to the caller. `06_ARCHITECTURE.md` principle 3 is clear that RLS is
 * the guarantee and the service layer is a convenience; the filter is there so
 * that a mistake in this layer fails closed instead of returning whatever row
 * the policy happened to allow.
 */

import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import { isLanguage, type Language } from '@/lib/language';
import { getSupabaseClient } from './supabaseClient';

import { isNoRowFound, mapPostgrestError, mapThrownRead } from './mapErrors';

export type OwnProfile = {
  userId: string;
  displayName: string;
  language: Language;
};

/**
 * Read the caller's profile.
 *
 * `null` means the account has no profile row yet — a real, expected state
 * between Auth account creation and a successful `create_own_profile`. It is
 * distinguished from a failed read so that the registration reconciliation path
 * can tell "the profile is genuinely missing, create it" from "I could not find
 * out". Guessing here would either create a second profile or strand a learner.
 */
export async function getOwnProfile(userId: string): Promise<ServiceResult<OwnProfile | null>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:profiles:unconfigured' }));
  }

  try {
    const { data, error } = await client
      .from('profiles')
      .select('id, display_name, language')
      .eq('id', userId)
      .maybeSingle();

    if (error !== null) {
      if (isNoRowFound(error)) return ok(null);
      return fail(mapPostgrestError(error, 'db:profiles:select'));
    }
    if (data === null) return ok(null);

    if (!isLanguage(data.language)) {
      // The column is constrained to 'es' | 'en' by a check constraint, so this
      // is unreachable against a schema built from supabase/migrations/. It is
      // handled rather than cast, because silently coercing an unknown language
      // would put the product in a language the learner never chose.
      return fail(errorFor('UNKNOWN', { detail: 'db:profiles:unsupported_language' }));
    }

    return ok({
      userId: data.id,
      displayName: data.display_name,
      language: data.language,
    });
  } catch (thrown) {
    return fail(mapThrownRead(thrown, 'db:profiles:select'));
  }
}
