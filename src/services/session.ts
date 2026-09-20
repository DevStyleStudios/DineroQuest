/**
 * Session reads and subscriptions.
 *
 * Authority: `06_ARCHITECTURE.md` section 7 and section 9.
 *
 * `AuthSessionProvider` lives in `src/features/auth/` and may not import the
 * Supabase client (section 5 rule 2), so the session lifecycle is exposed here
 * as typed service functions. The provider observes; it does not poll
 * (section 3, "Session must be observed, not polled").
 *
 * Nothing in this module returns a token. The only session fact that leaves the
 * service layer is the user identifier, because that is all any caller needs:
 * it keys the cache (`08_DATA_FRESHNESS_CONTRACT.md` section 4 rule 1) and it
 * answers the `DQ-STATE-128` ownership question. Access and refresh tokens stay
 * inside the auth client.
 */

import { errorFor, fail, ok, type ServiceResult } from '@/lib/errors';
import { getSupabaseClient } from './supabaseClient';

import { mapAuthError, mapThrownRead } from './mapErrors';

/** What the provider learns from a session resolution. */
export type ResolvedSession =
  | { kind: 'authenticated'; userId: string }
  | { kind: 'none' };

/**
 * Resolve the current session.
 *
 * A null session is `{ kind: 'none' }`, a real fact. An inability to resolve is
 * an error. `06_ARCHITECTURE.md` section 7.1 is explicit that these must never
 * be merged: doing so tells a learner they are signed out when the product
 * simply could not reach the service.
 */
export async function getCurrentSession(): Promise<ServiceResult<ResolvedSession>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'session:getSession:unconfigured' }));
  }

  try {
    const { data, error } = await client.auth.getSession();
    if (error !== null) return fail(mapAuthError(error, 'signIn'));

    const userId = data.session?.user.id;
    if (typeof userId !== 'string' || userId.length === 0) return ok({ kind: 'none' });
    return ok({ kind: 'authenticated', userId });
  } catch (thrown) {
    return fail(mapThrownRead(thrown, 'session:getSession'));
  }
}

/**
 * The auth events this product acts on, reduced to what the provider needs.
 *
 * `06_ARCHITECTURE.md` section 7.3 fixes the required behaviour per event. The
 * mapping here keeps `TOKEN_REFRESHED` out of the provider entirely, because
 * that event must be silent with no surface change, and a re-render carrying an
 * identical user identifier is the closest thing to silent this layer can offer.
 */
export type AuthChange =
  | { kind: 'signedIn'; userId: string }
  | { kind: 'signedOut' }
  | { kind: 'tokenRefreshed'; userId: string };

export function subscribeToAuthChanges(listener: (change: AuthChange) => void): () => void {
  const client = getSupabaseClient();
  if (client === null) return () => {};

  const { data } = client.auth.onAuthStateChange((event, session) => {
    const userId = session?.user.id;

    if (event === 'SIGNED_OUT') {
      listener({ kind: 'signedOut' });
      return;
    }
    if (typeof userId !== 'string' || userId.length === 0) {
      // USER_DELETED and an expired refresh both arrive without a session.
      // Treated as signed out: `DQ-STATE-131` and `DQ-STATE-126` both require
      // private content to be removed, which is what signedOut triggers.
      if (event === 'INITIAL_SESSION') return;
      listener({ kind: 'signedOut' });
      return;
    }
    if (event === 'TOKEN_REFRESHED') {
      listener({ kind: 'tokenRefreshed', userId });
      return;
    }
    listener({ kind: 'signedIn', userId });
  });

  return () => data.subscription.unsubscribe();
}

/**
 * End the session and let the auth client discard its stored material.
 *
 * Clearing the query cache and account-bound local storage is the caller's
 * responsibility, because this layer must not know about either
 * (`06_ARCHITECTURE.md` section 7.3). `DQ-DEC-006` states a user-facing
 * sign-out surface is not required in Slice 01; this function exists because
 * `DQ-STATE-127` requires a corrupted session to be discardable, and because
 * the two-account QA procedure needs a way to leave an account.
 */
export async function signOut(): Promise<ServiceResult<null>> {
  const client = getSupabaseClient();
  if (client === null) {
    return fail(errorFor('SERVER_UNAVAILABLE', { detail: 'session:signOut:unconfigured' }));
  }
  try {
    const { error } = await client.auth.signOut();
    if (error !== null) return fail(mapAuthError(error, 'signIn'));
    return ok(null);
  } catch (thrown) {
    // A failed sign-out must not leave the learner holding private content.
    // The caller clears local state regardless; this error is informational.
    return fail(mapThrownRead(thrown, 'session:signOut'));
  }
}
