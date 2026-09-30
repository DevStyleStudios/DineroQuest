/**
 * `DQ-SCR-006` — sign-in.
 *
 * Authority: `DQ-FLOW-005`; `DQ-CAP-005`, `DQ-CAP-032`, `DQ-CAP-039`;
 * `DQ-STATE-042`, `055`, `056`, `059`, `060`, `005`, `006`, `070`–`072`, `090`, `091`,
 * `094`, `095`, `107`, `125`, `126`, `128`, `133`.
 *
 * Orchestration is in `signInFlow.ts`.
 *
 * WHAT THIS SURFACE DELIBERATELY DOES NOT SAY. `DQ-FLOW-005` failure paths and
 * `06_ARCHITECTURE.md` section 10.3 rule 3: an authentication error must not reveal
 * which credential was wrong or whether the address belongs to an account. So there
 * is one message for every credential rejection, attached to no field. Attaching it
 * to the email field would itself imply the address was the problem.
 *
 * `DQ-FLOW-005` cancellation path: "Unsaved email may be retained for immediate
 * convenience when safe. Password must not persist beyond the active sign-in
 * context." Both are component state and both die with the surface; neither is
 * written to storage. After a failure the email is deliberately left in place
 * ("Invalid credential responses do not erase the entered email") while the password
 * is cleared, so a shoulder-surfed retry does not re-expose it.
 *
 * DELIBERATELY ABSENT: no password-recovery link. See `welcome.tsx`.
 */

import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { View, type TextInput } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useSignIn } from '@/features/auth/useSignIn';
import { useConnectivity } from '@/hooks/useConnectivity';
import { useLanguage } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { reportFieldErrors } from '@/lib/a11y';
import { space } from '@/theme/tokens';
import type { AccountField } from '@/validation/account';

export default function SignInScreen(): ReactNode {
  const { t, adoptAccountLanguage } = useLanguage();
  const { isOffline } = useConnectivity();
  const { status, clearedPreviousAccount } = useAuthSession();
  const signInState = useSignIn();

  // Set by registration when the account exists but no session could be
  // established (`DQ-STATE-074`). A literal flag; it carries no account value.
  const { notice } = useLocalSearchParams<{ notice?: string }>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AccountField, string>>>({});

  const emailRef = useRef<TextInput | null>(null);
  const passwordRef = useRef<TextInput | null>(null);
  const submitting = signInState.phase === 'submitting';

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

  const applyOutcome = async (outcome: Awaited<ReturnType<typeof signInState.submit>>): Promise<void> => {
    if (outcome.kind === 'fieldErrors') {
      const next: Partial<Record<AccountField, string>> = {};
      for (const error of outcome.errors) next[error.field] = t(error.messageKey);
      setFieldErrors(next);
      // `DQ-STATE-056`/`186`: announced in reading order, focus to the first one.
      reportFieldErrors(
        ['email', 'password'] as const,
        next,
        { email: t('scr005.email'), password: t('scr005.password') },
        { email: emailRef.current, password: passwordRef.current },
      );
      return;
    }
    if (outcome.kind === 'failed' || outcome.kind === 'outcomeUnknown') {
      // The password does not survive a failed attempt.
      setPassword('');
      return;
    }
    if (outcome.kind === 'authenticated' && outcome.language !== null) {
      // `DQ-FLOW-005` step 9 / `DQ-CAP-001` acceptance criterion 4: the account's
      // preference becomes authoritative. A null language means the profile read did
      // not succeed; the session stays valid and the device preference keeps
      // rendering, per the flow's progress-load-failure recovery rule.
      await adoptAccountLanguage(outcome.language);
    }
    // No navigation on success: `(auth)/_layout` redirects out once the provider
    // reports both a session and cleared account-bound state. Navigating here would
    // race that gate and could mount a protected surface first (`DQ-STATE-128`).
  };

  const onSubmit = async (): Promise<void> => {
    setFieldErrors({});
    await applyOutcome(await signInState.submit({ email, password }));
  };

  const onReconcile = async (): Promise<void> => {
    await applyOutcome(await signInState.reconcile());
  };

  const outcome = signInState.outcome;
  const missingRequired = email.trim().length === 0 || password.length === 0;
  const submitDisabled = isOffline || missingRequired;
  const disabledReason = isOffline
    ? t('state.105.offlineUnauthenticated')
    : t('state.059.submissionUnavailable');

  return (
    <Screen
      variant="form"
      accessibilityLabel={t('scr006.title')}
      footer={
        <View>
          {signInState.awaitingReconciliation ? (
            // `DQ-STATE-072`. Resolves the session rather than re-sending
            // credentials, per `DQ-FLOW-005` recovery rules.
            <Button
              label={t('shared.retry')}
              loadingLabel={t('state.005.submitting')}
              loading={submitting}
              onPress={() => void onReconcile()}
              variant="secondary"
              accessibilityHint={t('state.072.outcomeUnknown')}
              testID="signin-reconcile"
            />
          ) : submitDisabled ? (
            <Button
              label={t('scr004.signin')}
              onPress={() => {}}
              variant="primary"
              disabled
              disabledReason={disabledReason}
              showReason={!isOffline}
              testID="signin-submit"
            />
          ) : (
            <Button
              label={t('scr004.signin')}
              loadingLabel={t('state.005.submitting')}
              loading={submitting}
              onPress={() => void onSubmit()}
              variant="primary"
              testID="signin-submit"
            />
          )}
          <View style={{ height: space.sm }} />
          <Button
            label={t('scr004.register')}
            onPress={() => router.replace('/(auth)/register')}
            variant="tertiary"
            testID="signin-go-register"
          />
        </View>
      }
    >
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('scr006.title')}
      </AppText>

      {/* `DQ-STATE-074`. Arrives here from registration; it is not an error. */}
      {notice === 'account-created' ? (
        <StatusMessage
          message={t('state.074.accountCreatedSessionUnavailable')}
          tone="info"
          testID="signin-account-created"
        />
      ) : null}

      {status.kind === 'expired' ? (
        <StatusMessage message={t('state.126.sessionExpired')} tone="info" />
      ) : null}
      {status.kind === 'corrupted' ? (
        <StatusMessage message={t('state.127.sessionCorrupted')} tone="error" />
      ) : null}

      {/* `DQ-STATE-128`. Signing in as a different account discarded the previous
          account's state; that is stated rather than done silently. */}
      {clearedPreviousAccount ? (
        <StatusMessage
          message={t('state.132.privateStateCleared')}
          tone="info"
          testID="signin-cleared-notice"
        />
      ) : null}

      {isOffline ? (
        <StatusMessage
          message={t('state.107.offlineWriteBlocked')}
          tone="offline"
          testID="signin-offline"
        />
      ) : null}

      {outcome !== null && outcome.kind === 'outcomeUnknown' ? (
        <StatusMessage
          message={t('state.072.outcomeUnknown')}
          tone="uncertain"
          testID="signin-uncertain"
        />
      ) : null}

      {/* One message for every credential rejection, attached to no field. */}
      {outcome !== null && outcome.kind === 'failed' ? (
        <StatusMessage
          message={t(copyKeyForErrorCode(outcome.error.code))}
          tone={statusToneForErrorCode(outcome.error.code)}
          testID="signin-failed"
        />
      ) : null}

      {/* The specification gap described in `signInFlow.ts`: authenticated with no
          profile row. No approved surface exists, so the learner is told something
          went wrong rather than shown an invented one or dropped into a protected
          surface with no profile. */}
      {outcome !== null && outcome.kind === 'profileSetupIncomplete' ? (
        <StatusMessage
          message={t('state.094.genericError')}
          tone="error"
          testID="signin-profile-incomplete"
        />
      ) : null}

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
        testID="signin-email"
      />

      <TextField
        label={t('scr005.password')}
        value={password}
        onChangeText={edit('password', setPassword)}
        error={fieldErrors.password ?? null}
        secure
        showPasswordLabel={t('a11y.passwordShow')}
        hidePasswordLabel={t('a11y.passwordHide')}
        autoComplete="password"
        textContentType="password"
        autoCapitalize="none"
        returnKeyType="done"
        inputRef={passwordRef}
        testID="signin-password"
      />
    </Screen>
  );
}
