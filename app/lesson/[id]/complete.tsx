/**
 * `DQ-SCR-014` — lesson completion.
 *
 * Authority: `DQ-FLOW-013`; `DQ-CAP-020`, `DQ-CAP-021`, `DQ-CAP-022`, `DQ-CAP-030`;
 * `08_DATA_FRESHNESS_CONTRACT.md` section 7.3 (the completion sequence);
 * `09_DESIGN_SYSTEM.md` section 3 ("Restrained celebration, semantic confirmation, and
 * immediate next-step clarity. Motion never gates navigation"); `DQ-STATE-005`, `006`,
 * `070`, `071`, `073`, `074`, `108`, `160`, `185`–`193`.
 *
 * Section 7.3 step 4: this surface renders from the completion reply itself and does
 * not refetch first — the reply IS the authoritative record — while the path is
 * invalidated and refetched in the background. It only ever says "complete" after the
 * server said so. Before that it shows the pending write (`DQ-STATE-005`), a definite
 * failure with a deliberate retry (`DQ-STATE-071`), or it has already moved to
 * `DQ-SCR-016` because the outcome is unknown.
 *
 * No XP, level, or reward is shown: none exists in Slice 01 (`DQ-DEC-006`).
 *
 * Polish Pass 03 (`DQ-DEC-021`): the title, the mark with its placeholder celebration, and
 * the one action. "Respondiste correctamente todas las preguntas" is retired: under
 * `DQ-DEC-015` it is always true, so it added words without information.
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
import { playSignature } from '@/lib/feedbackSignatures';
import { CompletionCelebration } from '@/components/CompletionCelebration';
import { FeedbackMark } from '@/components/FeedbackMark';
import { fillCopy } from '@/i18n/copy';
import { completionNotRecordedCopyKey } from '@/i18n/copyForms';
import { lessonCopyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { space } from '@/theme/tokens';

/** The celebration's ring: wide enough to rest just outside the 112 pt mark. */
const CELEBRATION_SIZE = 184;

export default function LessonCompleteScreen(): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const { isOffline } = useConnectivity();
  const { lessonId, state, actions } = useLessonSession();

  const confirmed = state.completion === 'confirmed' && state.completionResult?.thresholdMet === true;
  const xpAwarded = state.completionResult?.xpAwarded ?? null;

  // Focus lands on the result, not on whatever the pending surface left under it.
  const titleRef = useRef<View | null>(null);
  useAccessibilityFocus(titleRef, confirmed ? 'lesson-complete' : null);

  // `DQ-FLOW-013`: "Completion must be announced accessibly without relying on animation."
  useEffect(() => {
    if (confirmed) announce(t('a11y.lessonComplete'));
  }, [confirmed, t]);

  // Step 7 (`DQ-DEC-012`, gap P-15), now the `lessonComplete` signature (Polish Pass 01):
  // a success haptic once the server has confirmed the completion — a supplement to the
  // announced, written, and marked confirmation, never a substitute (`09` section 5).
  const hapticPlayed = useRef(false);
  useEffect(() => {
    if (!confirmed || hapticPlayed.current) return;
    hapticPlayed.current = true;
    playSignature('lessonComplete');
  }, [confirmed]);

  // Once confirmed, back leaves to the path; it can never resubmit (`06` 6.2 rule 3).
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      router.dismissTo(PATH_HREF);
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (state.attempt === null) return <Redirect href={lessonHref(lessonId, 'start')} />;

  const onComplete = async (): Promise<void> => {
    const route = await actions.complete();
    if (route !== null && route !== 'complete') router.replace(lessonHref(lessonId, route));
  };

  if (confirmed) {
    return (
      <Screen
        variant="content"
        accessibilityLabel={t('scr014.title')}
        footer={
          <Button label={t('scr014.next')} onPress={() => router.dismissTo(PATH_HREF)} testID="complete-next" />
        }
      >
        {/* The completion moment (Polish Pass 01): the feedback mark with its check, drawn
            in code as a placeholder (`DQ-DEC-018` D10, OA-008 open). It scales in, and
            under Reduce Motion is simply shown; the title carries the meaning.
            Polish Pass 03 (`DQ-DEC-021` D5): the placeholder celebration spreads from
            behind it and comes to rest; the body line is retired (copy checkpoint C3). */}
        <View style={{ alignItems: 'center', justifyContent: 'center', height: CELEBRATION_SIZE, marginTop: space.lg, marginBottom: space.md }}>
          <CompletionCelebration size={CELEBRATION_SIZE} testID="complete-celebration" />
          <FeedbackMark state="complete" size={112} testID="complete-mark" />
        </View>
        <View ref={titleRef} accessible accessibilityRole="header" style={{ marginBottom: space.md }} testID="complete-title">
          <AppText variant="display" style={{ color: colors.successText, textAlign: 'center' }}>
            {t('scr014.title')}
          </AppText>
        </View>
        {/* XP (DQ-CAP-024, DQ-DEC-023): only the server's recorded award, only when it is
            more than 0 (a repeat completion earns 0 and says nothing). A null award was not
            reported, so nothing is claimed (criterion 5). Copy pending the owner. */}
        {xpAwarded !== null && xpAwarded > 0 ? (
          <View
            accessible
            accessibilityLabel={fillCopy(t('scr014.xpEarnedA11y'), { xp: xpAwarded })}
            style={{ alignItems: 'center', marginBottom: space.md }}
            testID="complete-xp"
          >
            <AppText variant="bodyStrong" style={{ textAlign: 'center' }}>
              {fillCopy(t('scr014.xpEarned'), { xp: xpAwarded })}
            </AppText>
          </View>
        ) : null}
        {state.completionReconciled || state.completionResult?.repeat === true ? (
          <StatusMessage message={t('state.074.resultConfirmed')} tone="info" testID="complete-reconciled" />
        ) : null}
      </Screen>
    );
  }

  // An unknown outcome is resolved on `DQ-SCR-016`, never retried from here.
  if (state.completion === 'unknown') return <Redirect href={lessonHref(lessonId, 'reconcile')} />;

  const submitting = state.completion === 'submitting' || state.completion === 'reconciling';
  const failed = state.completion === 'failed' || state.completionNotRecorded;
  const label = failed ? t('shared.retry') : t('shared.continue');

  const footer = submitting ? (
    <Button label={label} loadingLabel={t('state.005.submitting')} loading onPress={() => {}} testID="complete-pending" />
  ) : isOffline ? (
    <Button label={label} onPress={() => {}} disabled disabledReason={t('state.108.offlineLesson')} testID="complete-retry" />
  ) : (
    // A deliberate send. After a definite failure nothing changed; after a proven
    // "not recorded" the controller uses a fresh idempotency key (`08` 8.1 rule 5).
    <Button label={label} onPress={() => void onComplete()} testID="complete-retry" />
  );

  return (
    <Screen variant="content" footer={footer} accessibilityLabel={t('scr016.title')}>
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.lg }}>
        {t('scr016.title')}
      </AppText>

      {submitting ? (
        <AppText variant="body" tone="secondary" testID="complete-submitting">
          {t('state.005.submitting')}
        </AppText>
      ) : null}

      {isOffline ? (
        <StatusMessage message={t('state.108.offlineLesson')} tone="offline" testID="complete-offline" />
      ) : null}

      {/* Set only by reconciliation after `get_attempt_status` read every answer as
          recorded and no completion — so "your answers are still saved" is the
          server's statement, not the client's assumption. */}
      {state.completionNotRecorded ? (
        <StatusMessage
          message={t(completionNotRecordedCopyKey(true))}
          tone="info"
          testID="complete-not-recorded"
        />
      ) : null}

      {/* A definite failure the client observed: nothing is claimed about the answers. */}
      {state.completion === 'failed' && state.completionError !== null && state.completionError.code !== 'OFFLINE' ? (
        <StatusMessage
          message={t(
            state.completionError.code === 'SERVER_UNAVAILABLE' || state.completionError.code === 'NETWORK_UNAVAILABLE'
              ? completionNotRecordedCopyKey(false)
              : lessonCopyKeyForErrorCode(state.completionError.code, 'lesson'),
          )}
          tone={statusToneForErrorCode(state.completionError.code)}
          testID="complete-failed"
        />
      ) : null}
    </Screen>
  );
}
