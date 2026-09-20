/**
 * The Supabase client. This is the product's only outbound edge.
 *
 * Authority: `06_ARCHITECTURE.md` section 4 rule 3 — "The service layer is the only
 * code that imports the Supabase client" — and section 5 rule 2, which requires that
 * to be "enforced by a lint rule, not by convention".
 *
 * WHY THIS LIVES IN `src/services/` AND NOT `src/lib/`. Section 5's directory tree
 * annotates `src/lib/` with "supabase client", but section 4 rule 3 and section 5
 * rule 2 both name `src/services/` as the only directory permitted to import the
 * client, and the `no-restricted-imports` rule written in Step 1 enforces exactly
 * that: it rejects `@supabase/supabase-js` anywhere outside `src/services/`,
 * including from `src/lib/`. Section 5 labels its tree "Intended structure. Not
 * verified as existing", so the rule wins over the annotation. The alternative was
 * to relax the lint rule, which `13_AI_OPERATING_GUIDE.md` section 8.2 rule 9
 * forbids ("Never suppress a type or lint error to make CI pass") and which would
 * have traded a real boundary for a cosmetic one. The lint rule still blocks a
 * `lib/supabase` import for anyone who re-creates the file there.
 *
 * The session is persisted through AsyncStorage, which `06_ARCHITECTURE.md`
 * section 19 rule 8 permits: "the Supabase session material managed by the auth
 * client". The auth client owns those keys; nothing in this repository reads or
 * writes them directly.
 *
 * `detectSessionInUrl` is false because this is a native client, not a web
 * client: there is no URL to read a session out of, and leaving it on would make
 * the client inspect deep links for tokens. `06_ARCHITECTURE.md` section 6.3
 * requires that a deep link never carry a token.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { isProductionEnvironment, resolveSupabaseEnv } from '@/lib/env';
import type { Database } from '@/types/database';

export type DineroQuestClient = SupabaseClient<Database>;

let cached: DineroQuestClient | null = null;
let warnedAboutMissingEnv = false;

/**
 * The client, or null when the environment is not configured.
 *
 * Returning null rather than throwing keeps a misconfigured build presentable:
 * the service layer maps null to `SERVER_UNAVAILABLE` and the learner sees the
 * approved `DQ-STATE-090` treatment instead of a crash. The missing variable
 * NAMES are logged once outside production so the real cause is visible to a
 * developer; no value is ever logged (`06_ARCHITECTURE.md` section 13.3).
 */
export function getSupabaseClient(): DineroQuestClient | null {
  if (cached !== null) return cached;

  const resolved = resolveSupabaseEnv();
  if (!resolved.configured) {
    if (!warnedAboutMissingEnv && !isProductionEnvironment) {
      warnedAboutMissingEnv = true;
      console.warn(
        `[DineroQuest] Supabase is not configured. Missing: ${resolved.missing.join(', ')}. ` +
          'Copy .env.example to .env and fill it in locally. See 06_ARCHITECTURE.md section 13.',
      );
    }
    return null;
  }

  cached = createClient<Database>(resolved.env.url, resolved.env.anonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  return cached;
}
