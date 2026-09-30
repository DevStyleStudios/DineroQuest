/**
 * `DQ-SCR-015` — the attempt ended on an incorrect answer; immediate retry.
 *
 * Authority: `DQ-DEC-001` (the first incorrect answer ends that attempt; a retry is a
 * new attempt with a fresh allowance of one), `DQ-DEC-002` ("`DQ-SCR-015`
 * communicates retry rather than refill"), `DQ-FLOW-013` "threshold not met"
 * (steps 2, 3, 5–7); `DQ-STATE-108`, `161`, `185`–`193`.
 *
 * `DQ-FLOW-013` step 2: "The learner is told what they got right, not only what they
 * got wrong" — the count comes from the server's reply. Step 7: "Neither choice is
 * presented as the better one", so retrying now and returning to the path are two
 * controls of equal weight. There is no waiting period, refill, payment, or penalty.
 *
 * Step 6: arriving here is announced — the title and the score, in that order — and
 * focus moves to the title (`DQ-STATE-186`: "attempt ended" is a material change).
 */

import { router, Redirect } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { BackHandler, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLessonSession } from '@/features/attempt/LessonSessionProvider';
import { lessonHref, PATH_HREF } from '@/features/attempt/lessonRoutes';
import { useAccessibilityFocus } from '@/hooks/useAccessibilityFocus';
import { useConnectivity } from '@/hooks/useConnectivity';
import { announce } from '@/lib/a11y';
import { fillCopy } from '@/i18n/copy';
import { endedScoreCopyKey } from '@/i18n/copyForms';
import { lessonCopyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { space } from '@/theme/tokens';

export default function AttemptEndedScreen(): ReactNode {
  const { t } = useCopy();
  const { isOffline } = useConnectivity();
  const { lessonId, state, actions } = useLessonSession();

  const toPath = (): void => router.dismissTo(PATH_HREF);

  const ended = state.ended;
  const title = t('scr015.title');
  const score =
    ended === null
      ? null
      : fillCopy(t(endedScoreCopyKey(ended.correctAnswers)), {
          correct: ended.correctAnswers,
          total: ended.totalQuestions,
        });
  const titleRef = useRef<View | null>(null);
  useAccessibilityFocus(titleRef, score === null ? null : 'attempt-ended');
  useEffect(() => {
    if (score !== null) announce(`${title}. ${score}`);
  }, [title, score]);

  // Back from here returns to the path; the ended attempt cannot be resumed.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      router.dismissTo(PATH_HREF);
      return true;
    });
    return () => subscription.remove();
  }, []);

  // Set while "Try again" is under way. Establishing the new attempt clears `ended`,
  // and the controller then navigates to its first question. Without this, the
  // fallback redirect below would fire in between and send the learner back to the
  // lesson start instead (found by the emulator E2E run, `DQ-AI-013`).
  const retryStarted = useRef(false);

  if (ended === null || score === null) {
    if (retryStarted.current) return null;
    // Reached with no ended attempt at all (for example, a restored route).
    return <Redirect href={lessonHref(lessonId, 'start')} />;
  }

  const retrying = state.startStatus === 'submitting' || state.contentStatus === 'loading';

  const onRetry = async (): Promise<void> => {
    retryStarted.current = true;
    const route = await actions.retry();
    if (route !== null && route !== 'attemptEnded') {
      router.replace(lessonHref(lessonId, route));
      return;
    }
    // The retry did not start (offline, a failure, or an unknown outcome): this
    // surface stays, with its message, and `ended` is still set.
    retryStarted.current = false;
  };

  const footer = (
    <View>
      {isOffline ? (
        <Button
          label={t('scr015.retry')}
          onPress={() => {}}
          variant="secondary"
          disabled
          disabledReason={t('state.108.offlineLesson')}
          testID="ended-retry"
        />
      ) : (
        <Button
          label={t('scr015.retry')}
          loadingLabel={t('state.005.submitting')}
          loading={retrying}
          onPress={() => void onRetry()}
          variant="secondary"
          testID="ended-retry"
        />
      )}
      <View style={{ height: space.sm }} />
      <Button label={t('scr015.backToPath')} onPress={toPath} variant="secondary" testID="ended-path" />
    </View>
  );

  return (
    <Screen variant="content" footer={footer} accessibilityLabel={t('scr015.title')}>
      <View ref={titleRef} accessible accessibilityRole="header" style={{ marginBottom: space.md }}>
        <AppText variant="h1">{title}</AppText>
      </View>
      <AppText variant="body" style={{ marginBottom: space.md }} testID="ended-score">
        {score}
      </AppText>
      {/* With zero correct the score line already says the learner can try again, so
          the body's "start again" would repeat it (Product Owner, 2026-09-30). */}
      {ended.correctAnswers > 0 ? (
        <AppText variant="body" style={{ marginBottom: space.lg }} testID="ended-body">
          {t('scr015.body')}
        </AppText>
      ) : null}

      {isOffline ? (
        <StatusMessage message={t('state.108.offlineLesson')} tone="offline" testID="ended-offline" />
      ) : null}

      {state.startStatus === 'failed' && state.startError !== null ? (
        <StatusMessage
          message={t(lessonCopyKeyForErrorCode(state.startError.code, 'lesson'))}
          tone={statusToneForErrorCode(state.startError.code)}
          testID="ended-retry-failed"
        />
      ) : null}
      {state.contentStatus === 'error' && state.contentError !== null ? (
        <StatusMessage
          message={t(lessonCopyKeyForErrorCode(state.contentError.code, 'lesson'))}
          tone={statusToneForErrorCode(state.contentError.code)}
          testID="ended-content-failed"
        />
      ) : null}
      {state.startStatus === 'unknown' ? (
        <StatusMessage
          message={t('state.072.outcomeUnknown')}
          tone="uncertain"
          action={{ label: t('scr016.check'), onPress: () => void onRetry() }}
          testID="ended-retry-unknown"
        />
      ) : null}
    </Screen>
  );
}
