/**
 * Idempotency keys for protected writes.
 *
 * Authority: `06_ARCHITECTURE.md` section 9.1 rule 5 ("Accepts an idempotency key
 * for any function that performs a protected write"); `07_DATABASE_AND_PRIVACY.md`
 * section 7.3; `complete_lesson_attempt(p_attempt_id uuid, p_idempotency_key uuid)`.
 *
 * WHAT THE KEY MUST BE. Unique, not secret. The server stores it in the unique
 * `lesson_attempts.completion_idempotency_key` column and answers a repeat for the
 * same attempt with the stored result; nobody authenticates with it. The platform
 * `crypto.randomUUID` is used when the runtime provides one. React Native's Hermes
 * does not guarantee it, and no crypto dependency is justified for a value that is
 * never a secret, so the fallback builds an RFC 4122 version-4 identifier from
 * `Math.random`. A collision with another learner's key would surface as a definite
 * server failure, not as a wrong result, because the column is unique.
 */

const HEX = '0123456789abcdef';

export function newIdempotencyKey(): string {
  const platform = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (platform !== undefined && typeof platform.randomUUID === 'function') {
    return platform.randomUUID();
  }

  let out = '';
  for (let i = 0; i < 36; i += 1) {
    if (i === 8 || i === 13 || i === 18 || i === 23) {
      out += '-';
    } else if (i === 14) {
      out += '4';
    } else if (i === 19) {
      // Variant bits 10xx.
      out += HEX[8 + Math.floor(Math.random() * 4)];
    } else {
      out += HEX[Math.floor(Math.random() * 16)];
    }
  }
  return out;
}
