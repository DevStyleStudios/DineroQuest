/**
 * `DQ-SCR-005` — account registration.
 *
 * Authority: `DQ-FLOW-004`; `DQ-CAP-004`, `DQ-CAP-010`, `DQ-CAP-011`, `DQ-CAP-032`,
 * `DQ-CAP-033`; `DQ-STATE-042`, `055`–`060`, `005`, `006`, `070`–`074`, `090`, `091`,
 * `094`, `095`, `107`, `144`, `145`.
 *
 * All orchestration is in `registerFlow.ts`; this file collects input and renders an
 * outcome. `06_ARCHITECTURE.md` section 5 rule 1 keeps business rules out of routes.
 *
 * THE FIELD SET IS THE WHOLE FIELD SET. `DQ-CAP-033` (minimal data collection) and
 * `07_DATABASE_AND_PRIVACY.md` section 13 permit display name, email, password and
 * language, and nothing else. `DQ-FLOW-004` privacy notes forbid requesting bank
 * credentials, Social Security numbers, balances, contacts, or precise location.
 * There is no date of birth, no phone number, no marketing opt-in, and no analytics
 * consent, because none of those is in the approved inventory.
 *
 * `DQ-STATE-042` prohibits showing validation errors before the learner has
 * attempted entry or submission, which is why `fieldErrors` starts empty and is only
 * populated by a submit. Errors clear as the learner edits the offending field, so a
 * corrected field stops accusing them mid-typing.
 *
 * `DQ-STATE-057` prohibits pre-checking consent or inferring it from continuation, so
 * `consentAccepted` starts false and is a separate deliberate control.
 */

import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { View, type TextInput } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceRow } from '@/components/ChoiceRow';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { FieldError, TextField } from '@/components/TextField';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useRegister } from '@/features/auth/useRegister';
import { useConnectivity } from '@/hooks/useConnectivity';
import { useLanguage } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { reportFieldErrors } from '@/lib/a11y';
import { resolvePolicyResourceEnv } from '@/lib/env';
import { SUPPORTED_LANGUAGES } from '@/lib/language';
import { resolveCopy } from '@/i18n/copy';
import { space } from '@/theme/tokens';
import type { AccountField, RegistrationInput } from '@/validation/account';

export default function RegisterScreen(): ReactNode {
  const { t, active, saveLanguage, adoptAccountLanguage } = useLanguage();
  const { isOffline } = useConnectivity();
  const { status } = useAuthSession();
  const register = useRegister();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AccountField, string>>>({});

  const nameRef = useRef<TextInput | null>(null);
  const emailRef = useRef<TextInput | null>(null);
  const passwordRef = useRef<TextInput | null>(null);
  const consentRef = useRef<View | null>(null);

  const policy = resolvePolicyResourceEnv();
  const submitting = register.phase === 'submitting';
  const input: RegistrationInput = {
    displayName,
    email,
    password,
    language: active,
    consentAccepted,
  };

  /** Clear one field's error as soon as the learner edits it. */
  const edit = (field: AccountField, setter: (value: string) => void) => (value: string) => {
    setter(value);
    if (fieldErrors[field] !== undefined) {
      setFieldErrors((previous) => {
        const next = { ...previous };
        delete next[field];
        return next;
      });
    }
  };

  const onSubmit = async (): Promise<void> => {
    setFieldErrors({});
    const outcome = await register.submit(input);

    if (outcome.kind === 'fieldErrors') {
      // Every failing field at once, per `DQ-FLOW-004` step 7 and `DQ-STATE-055`.
      const next: Partial<Record<AccountField, string>> = {};
      for (const error of outcome.errors) next[error.field] = t(error.messageKey);
      setFieldErrors(next);
      // `DQ-STATE-056`/`186`: announced in reading order, focus to the first one.
      reportFieldErrors(
        ['displayName', 'email', 'password', 'consent'] as const,
        next,
        {
          displayName: t('scr005.name'),
          email: t('scr005.email'),
          password: t('scr005.password'),
          consent: t('scr005.consent'),
        },
        {
          displayName: nameRef.current,
          email: emailRef.current,
          password: passwordRef.current,
          consent: consentRef.current,
        },
      );
      return;
    }

    if (outcome.kind === 'sessionUnavailable') {
      // `DQ-CAP-004` acceptance criterion 7: route to sign-in with an accurate
      // explanation, never an error implying no account exists. The notice is a
      // literal flag, not an account identifier — `06` section 6.3 forbids a
      // parameter carrying a protected value.
      router.replace('/(auth)/sign-in?notice=account-created');
      return;
    }

    if (outcome.kind === 'registered') {
      // The account's stored preference is authoritative from here
      // (`06` section 8). `(auth)/_layout` performs the redirect out once the
      // provider reports the session AND that account-bound state is clear, so this
      // surface does not navigate into the protected group itself.
      await adoptAccountLanguage(outcome.language);
    }

    if (outcome.kind === 'outcomeUnknown') {
      // `08_DATA_FRESHNESS_CONTRACT.md` section 8.2: one authoritative check
      // immediately after the uncertain response. Never a resend.
      await onReconcile();
    }
  };

  const onReconcile = async (): Promise<void> => {
    const outcome = await register.reconcile(input);
    // Reconciliation never routes to sign-in with the "account created" notice: it
    // either confirms the account (and finishes registration), confirms no account
    // these details open, or stays unknown. See `reconcileRegistration`.
    if (outcome.kind === 'registered') await adoptAccountLanguage(outcome.language);
  };

  const openPolicy = async (url: string | null): Promise<void> => {
    // `DQ-STATE-145` prohibits fabricating policy content in place of the real
    // resource, so an unpublished document is reported as unavailable and nothing is
    // substituted. The unavailable message is rendered inline below, not here.
    if (url === null) return;
    // `DQ-STATE-144` prohibits implying the resource is part of the authenticated
    // session. It opens in the system browser, outside the app, which is the
    // strongest available signal that it is a separate document.
    await Linking.openURL(url);
  };

  const outcome = register.outcome;
  const missingRequired =
    displayName.trim().length === 0 ||
    email.trim().length === 0 ||
    password.length === 0 ||
    !consentAccepted;

  // `DQ-STATE-059`: a disabled control always states why, legibly.
  const disabledReason = isOffline
    ? t('state.105.offlineUnauthenticated')
    : t('state.059.submissionUnavailable');
  const submitDisabled = isOffline || missingRequired;

  return (
    <Screen
      variant="form"
      accessibilityLabel={t('scr005.title')}
      footer={
        <View>
          {register.awaitingReconciliation ? (
            // `DQ-STATE-072`. NOT a retry: repeating the write could create a second
            // account, which `DQ-FLOW-004` forbids. This action performs an
            // authoritative read instead.
            <Button
              label={t('scr016.check')}
              loadingLabel={t('state.005.submitting')}
              loading={submitting}
              onPress={() => void onReconcile()}
              variant="secondary"
              accessibilityHint={t('state.072.outcomeUnknown')}
              testID="register-reconcile"
            />
          ) : submitDisabled ? (
            <Button
              label={t('scr004.register')}
              onPress={() => {}}
              variant="primary"
              disabled
              disabledReason={disabledReason}
              showReason={!isOffline}
              testID="register-submit"
            />
          ) : (
            <Button
              label={t('scr004.register')}
              loadingLabel={t('state.005.submitting')}
              loading={submitting}
              onPress={() => void onSubmit()}
              variant="primary"
              testID="register-submit"
            />
          )}
          <View style={{ height: space.sm }} />
          <Button
            label={t('scr004.signin')}
            onPress={() => router.replace('/(auth)/sign-in')}
            variant="tertiary"
            testID="register-go-signin"
          />
        </View>
      }
    >
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('scr005.title')}
      </AppText>

      {isOffline ? (
        <StatusMessage
          message={t('state.107.offlineWriteBlocked')}
          tone="offline"
          testID="register-offline"
        />
      ) : null}

      {/* `DQ-STATE-126`: an expiry detected while this surface is open is stated. */}
      {status.kind === 'expired' ? (
        <StatusMessage message={t('state.126.sessionExpired')} tone="info" />
      ) : null}

      {outcome !== null && outcome.kind === 'outcomeUnknown' ? (
        <StatusMessage
          // A rate-limited check is stated as one (`DQ-STATE-091`); the outcome is
          // still unknown and the only action offered is another check.
          message={t(outcome.error.code === 'RATE_LIMITED' ? 'state.091.rateLimited' : 'state.072.outcomeUnknown')}
          tone="uncertain"
          testID="register-uncertain"
        />
      ) : null}

      {/* Reached only after the account check found no account these details open.
          Neutral by design: it neither says an account was created nor whether the
          email address has one. A new submission is enabled again. */}
      {outcome !== null && outcome.kind === 'accountNotConfirmed' ? (
        <StatusMessage
          message={t('state.071.registrationNotConfirmed')}
          tone="info"
          testID="register-not-confirmed"
        />
      ) : null}

      {outcome !== null && outcome.kind === 'failed' ? (
        <StatusMessage
          message={t(copyKeyForErrorCode(outcome.error.code))}
          tone={statusToneForErrorCode(outcome.error.code)}
          testID="register-failed"
        />
      ) : null}

      <TextField
        label={t('scr005.name')}
        value={displayName}
        onChangeText={edit('displayName', setDisplayName)}
        error={fieldErrors.displayName ?? null}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        returnKeyType="next"
        inputRef={nameRef}
        onSubmitEditing={() => emailRef.current?.focus()}
        testID="register-name"
      />

      <TextField
        label={t('scr005.email')}
        value={email}
        onChangeText={edit('email', setEmail)}
        error={fieldErrors.email ?? null}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        returnKeyType="next"
        inputRef={emailRef}
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="register-email"
      />

      <TextField
        label={t('scr005.password')}
        value={password}
        onChangeText={edit('password', setPassword)}
        error={fieldErrors.password ?? null}
        hint={t('validation.passwordGuidance')}
        secure
        showPasswordLabel={t('a11y.passwordShow')}
        hidePasswordLabel={t('a11y.passwordHide')}
        autoComplete="new-password"
        textContentType="newPassword"
        autoCapitalize="none"
        returnKeyType="done"
        inputRef={passwordRef}
        testID="register-password"
      />

      {/* `DQ-FLOW-004` step 2 lists the current language as part of registration, and
          its alternate path allows changing it before submission. Changing it here
          updates the device preference immediately and is the value written to the
          profile by `create_own_profile`. */}
      <AppText variant="label" tone="secondary" style={{ marginBottom: space.xs }}>
        {t('a11y.languageControl')}
      </AppText>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('a11y.languageControl')}
        style={{ marginBottom: space.lg }}
      >
        {SUPPORTED_LANGUAGES.map((language) => (
          <ChoiceRow
            key={language}
            role="radio"
            label={resolveCopy(language, language === 'es' ? 'scr002.option.es' : 'scr002.option.en')}
            selected={active === language}
            onPress={() => void saveLanguage(language)}
            testID={`register-language-${language}`}
          />
        ))}
      </View>

      {/* `DQ-CAP-010`: policy information is reachable at the point of consent.
          `DQ-STATE-145`: when the document is not published, that is stated and
          nothing is fabricated in its place. */}
      {policy.privacyPolicyUrl === null && policy.termsUrl === null ? (
        <StatusMessage
          message={t('state.145.policyResourceUnavailable')}
          tone="info"
          announceOnChange={false}
          testID="register-policy-unavailable"
        />
      ) : (
        <View style={{ marginBottom: space.lg }}>
          {policy.privacyPolicyUrl === null ? null : (
            <Button
              label={t('resource.privacy')}
              accessibilityHint={t('a11y.opensOutside')}
              onPress={() => void openPolicy(policy.privacyPolicyUrl)}
              variant="tertiary"
              testID="register-policy-link"
            />
          )}
          {policy.termsUrl === null ? null : (
            <Button
              label={t('resource.terms')}
              accessibilityHint={t('a11y.opensOutside')}
              onPress={() => void openPolicy(policy.termsUrl)}
              variant="tertiary"
              testID="register-terms-link"
            />
          )}
        </View>
      )}

      {/* `DQ-STATE-057`. Starts unchecked; consent is never inferred. */}
      <ChoiceRow
        role="checkbox"
        label={t('scr005.consent')}
        selected={consentAccepted}
        targetRef={consentRef}
        onPress={() => {
          setConsentAccepted((previous) => !previous);
          if (fieldErrors.consent !== undefined) {
            setFieldErrors((previous) => {
              const next = { ...previous };
              delete next.consent;
              return next;
            });
          }
        }}
        testID="register-consent"
      />
      {fieldErrors.consent === undefined ? null : (
        <FieldError message={fieldErrors.consent} testID="register-consent-error" />
      )}
    </Screen>
  );
}
