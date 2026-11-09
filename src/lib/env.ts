/**
 * Public environment access.
 *
 * Authority: `06_ARCHITECTURE.md` section 13.
 *
 * Only `EXPO_PUBLIC_*` variables are read here, and every one of them is
 * embedded in the client bundle. Section 13 rule 3: they must never contain a
 * secret. The service-role key is not named anywhere in this repository
 * (section 13.4), so it is not read, not typed, and not referenced below.
 *
 * `process.env.EXPO_PUBLIC_*` must be accessed with a literal member
 * expression, because the Expo bundler performs a compile-time substitution on
 * exactly that syntax. A computed lookup would resolve to undefined at runtime.
 */

export type SupabaseEnv = {
  url: string;
  anonKey: string;
};

export type PolicyResourceEnv = {
  /** Null when the public URL is not yet published; see OWNER_ACTIONS OA-005. */
  privacyPolicyUrl: string | null;
  termsUrl: string | null;
  /** The support address (`06` section 12, `EXPO_PUBLIC_SUPPORT_EMAIL`); null until OA-005 provides one. */
  supportEmail: string | null;
};

function trimmedOrNull(value: string | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const appEnvironment: string = trimmedOrNull(process.env.EXPO_PUBLIC_APP_ENV) ?? 'development';

export const isProductionEnvironment: boolean = appEnvironment === 'production';

/**
 * The Supabase configuration, or the names of what is missing.
 *
 * A missing variable is a configuration fault, not a server fault, but
 * `06_ARCHITECTURE.md` section 10.1 fixes the error taxonomy and has no
 * configuration code. Rather than invent one, the service layer maps an
 * unconfigured client to `SERVER_UNAVAILABLE` — which is what the learner
 * actually experiences: the product cannot reach its service — and logs the
 * missing variable NAMES so a developer sees the real cause. Names only: a
 * value is never logged (section 13.3).
 */
export function resolveSupabaseEnv():
  | { configured: true; env: SupabaseEnv }
  | { configured: false; missing: string[] } {
  const url = trimmedOrNull(process.env.EXPO_PUBLIC_SUPABASE_URL);
  const anonKey = trimmedOrNull(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

  const missing: string[] = [];
  if (url === null) missing.push('EXPO_PUBLIC_SUPABASE_URL');
  if (anonKey === null) missing.push('EXPO_PUBLIC_SUPABASE_ANON_KEY');

  if (url === null || anonKey === null) return { configured: false, missing };
  return { configured: true, env: { url, anonKey } };
}

/**
 * Policy resource links surfaced at registration (`DQ-CAP-010`, `DQ-SCR-005`).
 *
 * Both may legitimately be absent: no public policy page is published yet
 * (OWNER_ACTIONS OA-005), and `DQ-DEC-006` approves internal placeholder
 * consent versions for Slice 01 development. An absent URL must be surfaced as
 * `DQ-STATE-145` (resource unavailable). It must never be replaced with
 * fabricated policy text, which `DQ-STATE-145` prohibits explicitly.
 */
export function resolvePolicyResourceEnv(): PolicyResourceEnv {
  return {
    privacyPolicyUrl: trimmedOrNull(process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL),
    termsUrl: trimmedOrNull(process.env.EXPO_PUBLIC_TERMS_URL),
    supportEmail: plausibleEmailOrNull(trimmedOrNull(process.env.EXPO_PUBLIC_SUPPORT_EMAIL)),
  };
}

/** A configured address that is not even shaped like one is treated as not configured. */
function plausibleEmailOrNull(value: string | null): string | null {
  return value !== null && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}
