/**
 * The learner's own profile: read, and the two edits the column grant allows.
 *
 * Authority: `06_ARCHITECTURE.md` section 9.2 (`getProfile`);
 * `08_DATA_FRESHNESS_CONTRACT.md` section 4 (`['profile', userId]`).
 *
 * SCOPE NOTE. The read was added in Slice 01 Step 3 to serve `DQ-CAP-001`
 * acceptance criterion 4 and `DQ-FLOW-005` step 9: after sign-in the account's
 * stored language preference becomes authoritative over the device-local one.
 * BETA (`DQ-DEC-022`, WP4): profile management (`DQ-CAP-008`) adds the language and
 * display-name updates below and the separate XP read; the client can update only
 * `display_name` and `language` (`07` section 6 column grant).
 *
 * The projection is `id, display_name, language` and nothing else. The XP total is
 * read on its own (see `getOwnXpTotal`), and selecting `*`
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

import { isNoRowFound, mapPostgrestError, mapThrownRead, mapThrownWrite } from './mapErrors';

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
/**
 * The account's XP total (`DQ-CAP-024`, `DQ-DEC-023`), read on its own so that a server
 * without the column fails only this read, never the profile the whole app depends on.
 * Null when not available; the Profile tab then shows no figure (criterion 5).
 */
export async function getOwnXpTotal(userId: string): Promise<ServiceResult<number | null>> {
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:profiles:xp:unconfigured' }));
  try {
    const { data, error } = await client.from('profiles').select('xp').eq('id', userId).maybeSingle();
    if (error !== null) return fail(mapPostgrestError(error, 'db:profiles:xp'));
    const xp = (data as { xp?: unknown } | null)?.xp;
    return ok(typeof xp === 'number' && Number.isInteger(xp) && xp >= 0 ? xp : null);
  } catch (thrown) {
    return fail(mapThrownRead(thrown, 'db:profiles:xp'));
  }
}

/**
 * Save the learner's language to their profile (`DQ-FLOW-016`, `DQ-CAP-001`/`008`). The
 * column grant allows exactly `display_name` and `language` (`07` section 6).
 */
export async function updateOwnLanguage(userId: string, language: Language): Promise<ServiceResult<null>> {
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:profiles:language:unconfigured' }));
  try {
    const { error } = await client.from('profiles').update({ language }).eq('id', userId);
    if (error !== null) return fail(mapPostgrestError(error, 'db:profiles:language'));
    return ok(null);
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, 'db:profiles:language'));
  }
}

/**
 * Save the learner's display name (`DQ-FLOW-016`, `DQ-SCR-018`). The caller validates
 * first (`validateDisplayName`); the table's check constraint (1–50 characters) is the
 * authority, and a rejection maps through the usual error taxonomy.
 */
export async function updateOwnDisplayName(userId: string, displayName: string): Promise<ServiceResult<null>> {
  const client = getSupabaseClient();
  if (client === null) return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'db:profiles:display_name:unconfigured' }));
  try {
    const { error } = await client.from('profiles').update({ display_name: displayName }).eq('id', userId);
    if (error !== null) return fail(mapPostgrestError(error, 'db:profiles:display_name'));
    return ok(null);
  } catch (thrown) {
    return fail(mapThrownWrite(thrown, 'db:profiles:display_name'));
  }
}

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
