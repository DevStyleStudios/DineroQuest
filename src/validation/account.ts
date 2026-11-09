/**
 * Shared validation for the account surfaces.
 *
 * Authority: `06_ARCHITECTURE.md` section 3 ("a schema-validation library at
 * both the form boundary and the service boundary"); `DQ-FLOW-004` step 6;
 * `DQ-DEC-006` (eight-character minimum password);
 * `07_DATABASE_AND_PRIVACY.md` section 5.1 (display name 1–50 characters).
 *
 * Failures are returned as Copy Deck KEYS, never as messages. `zod`'s own
 * messages are English-only developer strings; surfacing one would break
 * `06` section 10.3 rule 2 (every learner-visible error has approved copy in
 * both languages) and section 11 (no language resolved at a call site).
 *
 * Field names match the form field identifiers so that a surface can associate
 * a message with its input programmatically, which `DQ-STATE-056` requires and
 * `DQ-CAP-004` acceptance criterion 2 restates.
 *
 * These checks are a courtesy. `create_own_profile` re-validates the display
 * name and language server-side and the `profiles` check constraints re-validate
 * them again; `06` principle 3 is that the client boundary is never the
 * guarantee.
 */

import { z } from 'zod';

import { SUPPORTED_LANGUAGES, type Language } from '@/lib/language';
import type { CopyKey } from '@/i18n/copy';

/** `DQ-DEC-006`: an eight-character minimum password is required. */
export const MIN_PASSWORD_LENGTH = 8;

/** `07_DATABASE_AND_PRIVACY.md` section 5.1 and the profiles check constraint. */
export const MAX_DISPLAY_NAME_LENGTH = 50;

export type AccountField = 'displayName' | 'email' | 'password' | 'consent';

export type FieldError = { field: AccountField; messageKey: CopyKey };

/**
 * The display name, trimmed.
 *
 * Trimming happens here rather than in the service layer so that what the
 * learner sees validated is what is sent. `create_own_profile` trims again with
 * `btrim`, so a name of only spaces is rejected in both places.
 */
const displayNameSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => value.length >= 1, { error: 'required' })
  .refine((value) => value.length <= MAX_DISPLAY_NAME_LENGTH, { error: 'tooLong' });

/**
 * The email address.
 *
 * Only presence and shape are checked. `DQ-FLOW-004` and `DQ-FLOW-005` both
 * forbid disclosing whether an address belongs to an account, so nothing here
 * consults the server, and a well-formed address that is already registered is
 * indistinguishable from one that is not until the server answers.
 */
const emailSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => value.length >= 1, { error: 'required' })
  .refine((value) => z.string().email().safeParse(value).success, { error: 'invalid' });

/**
 * The password.
 *
 * Not trimmed: leading and trailing spaces are legitimate password characters
 * and silently removing them would make a password the learner chose
 * unenterable later.
 */
const passwordSchema = z
  .string()
  .refine((value) => value.length >= 1, { error: 'required' })
  .refine((value) => value.length >= MIN_PASSWORD_LENGTH, { error: 'tooShort' });

export const languageSchema = z.enum(SUPPORTED_LANGUAGES);

export type RegistrationInput = {
  displayName: string;
  email: string;
  password: string;
  language: Language;
  consentAccepted: boolean;
};

export type ValidatedRegistration = {
  displayName: string;
  email: string;
  password: string;
  language: Language;
};

export type SignInInput = { email: string; password: string };
export type ValidatedSignIn = { email: string; password: string };

export type ValidationOutcome<T> =
  | { valid: true; value: T }
  | { valid: false; errors: FieldError[] };

function firstErrorCode(result: z.ZodSafeParseResult<string>): string | null {
  if (result.success) return null;
  const issue = result.error.issues[0];
  return issue === undefined ? 'required' : issue.message;
}

function messageKeyFor(field: AccountField, code: string | null): CopyKey {
  if (field === 'displayName' && code === 'tooLong') return 'validation.displayNameTooLong';
  if (field === 'email' && code === 'invalid') return 'validation.invalidEmail';
  if (field === 'password' && code === 'tooShort') return 'validation.passwordTooShort';
  if (field === 'consent') return 'state.057.consentMissing';
  return 'validation.required';
}

/**
 * Validate the whole registration form at once.
 *
 * Every failing field is reported, not just the first. `DQ-FLOW-004` failure
 * path "Missing required input" requires identifying each missing field, and
 * `DQ-STATE-055` prohibits blocking without explaining what remains.
 */
export function validateRegistration(input: RegistrationInput): ValidationOutcome<ValidatedRegistration> {
  const errors: FieldError[] = [];

  const name = displayNameSchema.safeParse(input.displayName);
  if (!name.success) {
    errors.push({ field: 'displayName', messageKey: messageKeyFor('displayName', firstErrorCode(name)) });
  }

  const email = emailSchema.safeParse(input.email);
  if (!email.success) {
    errors.push({ field: 'email', messageKey: messageKeyFor('email', firstErrorCode(email)) });
  }

  const password = passwordSchema.safeParse(input.password);
  if (!password.success) {
    errors.push({ field: 'password', messageKey: messageKeyFor('password', firstErrorCode(password)) });
  }

  // `DQ-STATE-057`: consent is never pre-checked and never inferred from
  // continuation, so an unchecked box is a validation failure rather than a
  // default. `DQ-CAP-011` acceptance criterion 2 restates it.
  if (input.consentAccepted !== true) {
    errors.push({ field: 'consent', messageKey: messageKeyFor('consent', null) });
  }

  if (!languageSchema.safeParse(input.language).success) {
    // Unreachable from the UI, which only offers the two supported options.
    // Checked because `DQ-FLOW-004` lists "Unsupported language" as a failure
    // path and the server rejects it independently.
    errors.push({ field: 'displayName', messageKey: 'validation.required' });
  }

  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    value: {
      displayName: name.success ? name.data : '',
      email: email.success ? email.data : '',
      password: input.password,
      language: input.language,
    },
  };
}

/**
 * Validate a display-name edit (`DQ-SCR-018`, beta WP4). The same rules as registration,
 * so a name that could be registered can be kept and one that could not cannot be saved.
 */
export function validateDisplayName(input: string): ValidationOutcome<string> {
  const name = displayNameSchema.safeParse(input);
  if (name.success) return { valid: true, value: name.data };
  return { valid: false, errors: [{ field: 'displayName', messageKey: messageKeyFor('displayName', firstErrorCode(name)) }] };
}

/**
 * Validate sign-in input.
 *
 * `DQ-FLOW-005` step 3 asks only that both fields be present and the email
 * shape be plausible. The eight-character minimum is deliberately NOT applied
 * here: an existing account may predate a rule change, and rejecting a correct
 * password locally would lock a learner out of their own account.
 */
export function validateSignIn(input: SignInInput): ValidationOutcome<ValidatedSignIn> {
  const errors: FieldError[] = [];

  const email = emailSchema.safeParse(input.email);
  if (!email.success) {
    errors.push({ field: 'email', messageKey: messageKeyFor('email', firstErrorCode(email)) });
  }
  if (input.password.length === 0) {
    errors.push({ field: 'password', messageKey: 'validation.required' });
  }

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true, value: { email: email.success ? email.data : '', password: input.password } };
}
