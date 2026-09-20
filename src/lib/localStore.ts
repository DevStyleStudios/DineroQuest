/**
 * Device-local storage.
 *
 * Authority: `06_ARCHITECTURE.md` section 8 (state ownership) and section 19
 * rule 8, which fixes the permitted contents exactly:
 *
 *   "Local storage holds only the language preference, the onboarding marker,
 *    and the Supabase session material managed by the auth client. It never
 *    holds progress, XP, the allowance, answers, or any value presented as
 *    authoritative."
 *
 * The three keys below are the language preference, the onboarding marker, and
 * one marker recording which account the in-memory account-bound state belongs
 * to. That last key holds a user identifier and nothing else; it exists so that
 * startup can satisfy `DQ-STATE-128` — see `06_ARCHITECTURE.md` section 7.2
 * step 7, which requires comparing the resolved account against the owner of
 * retained account-bound state and clearing on mismatch BEFORE any protected
 * surface mounts.
 *
 * Nothing here is authoritative. The profile row is authoritative for language
 * (`06` section 8); local storage is a startup convenience so the first frame
 * can be rendered in the right language without a network round trip.
 *
 * Every read is failure-tolerant. A storage read that throws, or returns a
 * value this module does not recognise, is treated as absent rather than
 * trusted: `DQ-STATE-127` prohibits guessing account ownership from unusable
 * local material.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { isLanguage, type Language } from './language';

const KEY_LANGUAGE = 'dq.language';
const KEY_ONBOARDING_COMPLETE = 'dq.onboardingComplete';
const KEY_ACCOUNT_STATE_OWNER = 'dq.accountStateOwner';

/** Keys that belong to a specific account and must be cleared on any account change. */
const ACCOUNT_BOUND_KEYS = [KEY_ACCOUNT_STATE_OWNER];

async function readRaw(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    // An unreadable store is treated as empty. It must not become an error the
    // learner sees, and it must never be interpreted as a specific value.
    return null;
  }
}

async function writeRaw(key: string, value: string): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * The stored language preference, or null when none has ever been saved.
 *
 * Null is the signal that routes a learner to `DQ-SCR-002`
 * (`DQ-CAP-001` acceptance criterion 1). An unrecognised stored value is
 * treated as null rather than coerced, so a corrupted preference sends the
 * learner back to a deliberate choice instead of silently picking one.
 */
export async function readStoredLanguage(): Promise<Language | null> {
  const raw = await readRaw(KEY_LANGUAGE);
  return isLanguage(raw) ? raw : null;
}

/** Returns false when the write did not land, so the caller can retry rather than assume. */
export async function writeStoredLanguage(language: Language): Promise<boolean> {
  return writeRaw(KEY_LANGUAGE, language);
}

/**
 * Whether informational onboarding has been completed.
 *
 * `06_ARCHITECTURE.md` section 8: informational only. It gates nothing
 * protected, and `DQ-FLOW-003` recovery rules state that completing onboarding
 * is never equivalent to accepting a policy.
 */
export async function readOnboardingComplete(): Promise<boolean> {
  return (await readRaw(KEY_ONBOARDING_COMPLETE)) === '1';
}

export async function writeOnboardingComplete(): Promise<boolean> {
  return writeRaw(KEY_ONBOARDING_COMPLETE, '1');
}

/**
 * The account that owns whatever account-bound state is currently retained.
 *
 * Read during startup resolution and compared against the resolved session
 * (`06_ARCHITECTURE.md` section 7.2 step 7).
 */
export async function readAccountStateOwner(): Promise<string | null> {
  const raw = await readRaw(KEY_ACCOUNT_STATE_OWNER);
  return raw !== null && raw.length > 0 ? raw : null;
}

export async function writeAccountStateOwner(userId: string): Promise<boolean> {
  return writeRaw(KEY_ACCOUNT_STATE_OWNER, userId);
}

/**
 * Remove every account-bound key.
 *
 * Called on sign-out, on expiry, on a corrupted session, and on a detected
 * account change. The language preference and the onboarding marker are
 * deliberately NOT removed: they are device preferences rather than account
 * data, they contain nothing private, and `06_ARCHITECTURE.md` section 8 lists
 * their owner as local storage rather than the account. The account's own
 * language preference still wins after sign-in, because the profile row is
 * authoritative and reconciliation re-reads it (`DQ-FLOW-005` step 9).
 */
export async function clearAccountBoundStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(ACCOUNT_BOUND_KEYS);
  } catch {
    // Best effort. The guarantee is the account-scoped cache key structure in
    // 08_DATA_FRESHNESS_CONTRACT.md section 4 rule 1, not this removal.
  }
}
