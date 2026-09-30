/**
 * `DQ-SCR-010` — lesson start.
 *
 * Authority: `DQ-FLOW-009`; `DQ-CAP-013`, `DQ-CAP-016`, `DQ-CAP-023`, `DQ-CAP-030`,
 * `DQ-CAP-039`; `08_DATA_FRESHNESS_CONTRACT.md` section 5.1 (always re-resolved on
 * entry, never reused from the path); `DQ-STATE-003`, `005`, `006`, `022`, `070`–`072`,
 * `090`, `093`, `095`, `108`, `140`–`142`, `166`, `167`, `185`–`193`.
 *
 * The perfect-score rule is stated here, before it matters (`DQ-FLOW-013`: "The
 * learner must be able to know the rule before it matters ... communicated on
 * `DQ-SCR-010` at lesson start").
 *
 * Leaving from here needs no confirmation: nothing has been answered
 * (`DQ-FLOW-012`, "exit before meaningful interaction").
 *
 * Step 6: the loading line is announced, and when the lesson arrives screen-reader
 * focus moves to its title, because the loading line under the cursor is gone.
 */

import { router } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { LoadingStatus } from '@/components/LoadingStatus';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLessonSession } from '@/features/attempt/LessonSessionProvider';
import { lessonHref, PATH_HREF } from '@/features/attempt/lessonRoutes';
import { useAccessibilityFocus } from '@/hooks/useAccessibilityFocus';
import { useConnectivity } from '@/hooks/useConnectivity';
import { fillCopy } from '@/i18n/copy';
import { minutesCopyKey, questionsCopyKey } from '@/i18n/copyForms';
import { lessonCopyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { space } from '@/theme/tokens';

export default function LessonStartScreen(): ReactNode {
  const { t, language } = useCopy();
  const { isOffline } = useConnectivity();
  const { lessonId, state, actions } = useLessonSession();

  // `08` section 5.1: a fresh read on every entry.
  useEffect(() => {
    void actions.loadContent();
  }, [actions]);

  const content = state.content;
  const titleRef = useRef<View | null>(null);
  useAccessibilityFocus(titleRef, content === null || state.contentStatus === 'error' ? null : `lesson:${content.lessonId}`);
  const starting = state.startStatus === 'submitting';
  const leave = (): void => router.dismissTo(PATH_HREF);

  const onStart = async (): Promise<void> => {
    const route = await actions.start();
    if (route !== null && route !== 'start') router.replace(lessonHref(lessonId, route));
  };

  const loadError = state.contentStatus === 'error' ? state.contentError : null;
  // A load failure is retryable only when nothing is known to be wrong with the lesson.
  const loadRetryable =
    loadError !== null &&
    (loadError.code === 'SERVER_UNAVAILABLE' ||
      loadError.code === 'NETWORK_UNAVAILABLE' ||
      loadError.code === 'UNKNOWN');

  // After `CONTENT_VERSION_MISMATCH` the server keeps refusing this lesson while the
  // old attempt is open (reported in `DQ-AI-009`). Starting again would only fail
  // again, and an enabled control would imply the attempt had been resolved.
  const versionBlocked = state.startStatus === 'failed' && state.startError?.code === 'CONTENT_VERSION_MISMATCH';

  let startBlockedReason: string | null = null;
  if (isOffline) startBlockedReason = t('state.108.offlineLesson');
  else if (versionBlocked) startBlockedReason = t('state.141.versionChanged');
  else if (state.pendingUnresolved) startBlockedReason = t('state.072.stillChecking');

  const footer =
    content === null ? (
      <Button label={t('shared.back')} onPress={leave} variant="secondary" testID="lesson-start-back" />
    ) : (
      <View>
        {state.startStatus === 'unknown' ? (
          // `DQ-STATE-072`. Starting again cannot create a second attempt — the server
          // returns the open one — so the check is the start operation itself.
          <Button
            label={t('scr016.check')}
            onPress={() => void onStart()}
            variant="secondary"
            accessibilityHint={t('state.072.outcomeUnknown')}
            testID="lesson-start-check"
          />
        ) : startBlockedReason !== null ? (
          <Button
            label={t('scr010.start')}
            onPress={() => {}}
            disabled
            disabledReason={startBlockedReason}
            testID="lesson-start"
          />
        ) : (
          <Button
            label={t('scr010.start')}
            loadingLabel={t('state.005.submitting')}
            loading={starting}
            onPress={() => void onStart()}
            testID="lesson-start"
          />
        )}
        <View style={{ height: space.sm }} />
        <Button label={t('shared.back')} onPress={leave} variant="tertiary" testID="lesson-start-back" />
      </View>
    );

  return (
    <Screen variant="content" footer={footer} accessibilityLabel={content?.title ?? t('shared.a11y.loading')}>
      {state.contentStatus === 'loading' || (state.contentStatus === 'idle' && content === null) ? (
        <LoadingStatus
          message={t('shared.loading')}
          accessibilityLabel={t('shared.a11y.loading')}
          testID="lesson-start-loading"
        />
      ) : null}

      {loadError !== null ? (
        <StatusMessage
          // Offline (observed, never inferred from the failure), the read could not
          // happen, and `DQ-SCR-010`'s offline state is `DQ-STATE-108`: starting a
          // lesson needs a connection. Online, the failure's own state is shown.
          message={t(isOffline ? 'state.108.offlineLesson' : lessonCopyKeyForErrorCode(loadError.code, 'lesson'))}
          tone={isOffline ? 'offline' : statusToneForErrorCode(loadError.code)}
          action={loadRetryable ? { label: t('shared.retry'), onPress: () => void actions.loadContent() } : undefined}
          testID="lesson-start-load-error"
        />
      ) : null}

      {content !== null && loadError === null ? (
        <View>
          <View ref={titleRef} accessible accessibilityRole="header" style={{ marginBottom: space.md }}>
            <AppText variant="h1">{content.title}</AppText>
          </View>
          <AppText variant="body" style={{ marginBottom: space.md }}>
            {content.description}
          </AppText>
          <AppText variant="label" tone="secondary" style={{ marginBottom: space.lg }}>
            {`${fillCopy(t(minutesCopyKey(language, content.estimatedMinutes)), {
              minutes: content.estimatedMinutes,
            })} · ${fillCopy(t(questionsCopyKey(language, content.totalQuestions)), {
              total: content.totalQuestions,
            })}`}
          </AppText>

          {/* The perfect-score rule, before it matters (`DQ-CAP-030`). */}
          <StatusMessage message={t('scr010.rule')} tone="info" testID="lesson-start-rule" />

          {isOffline ? (
            <StatusMessage message={t('state.108.offlineLesson')} tone="offline" testID="lesson-start-offline" />
          ) : null}

          {state.pendingUnresolved ? (
            <StatusMessage
              message={t('state.072.stillChecking')}
              tone="uncertain"
              action={{ label: t('scr016.check'), onPress: () => void actions.loadContent() }}
              testID="lesson-start-pending"
            />
          ) : null}

          {state.startStatus === 'unknown' ? (
            <StatusMessage message={t('state.072.outcomeUnknown')} tone="uncertain" testID="lesson-start-unknown" />
          ) : null}

          {state.startStatus === 'failed' && state.startError !== null ? (
            <StatusMessage
              message={t(lessonCopyKeyForErrorCode(state.startError.code, 'lesson'))}
              tone={statusToneForErrorCode(state.startError.code)}
              testID="lesson-start-failed"
            />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
