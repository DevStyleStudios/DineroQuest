/**
 * `DQ-SCR-011` lesson question, `DQ-SCR-012` answer feedback, and `DQ-SCR-013` exit
 * confirmation.
 *
 * Authority: `DQ-FLOW-010`, `DQ-FLOW-011`, `DQ-FLOW-012`; `DQ-CAP-016`–`DQ-CAP-019`,
 * `DQ-CAP-034`, `DQ-CAP-037`; `09_DESIGN_SYSTEM.md` section 3 (Answer choice; Lesson
 * UI: "Fixed progress context and primary action; question body is the sole vertical
 * scroll owner"); `DQ-STATE-005`, `006`, `026`, `043`, `059`, `070`–`073`, `107`,
 * `155`, `156`, `166`, `167`, `176`, `185`–`193`.
 *
 * `04_SCREEN_STATE_MATRIX.md` assumption 2 allows feedback to be a state of the
 * question surface; it is one here, on the same route, so the question the learner
 * answered stays visible above the result.
 *
 * SELECTION IS NOT SUBMISSION. Choosing an option only records a local selection.
 * The separate "Check answer" control sends it, and it is unavailable — with a stated
 * reason — until something is selected (`DQ-STATE-043`, `DQ-STATE-059`). The result
 * shown is whatever `submit_answer` returned; this screen has no way to know the
 * correct option and makes no judgement of its own.
 *
 * No timer, countdown, or time limit exists anywhere on this surface (`DQ-CAP-016`
 * criterion 4).
 *
 * Step 6: `DQ-FLOW-011` — after continuing, screen-reader focus moves to the next
 * question's prompt (it stayed on the continue control before). The progress header
 * wraps at large text sizes instead of squeezing the exit control, and the options
 * are a labelled radio group.
 */

import { router, Redirect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackHandler, View } from 'react-native';

import { AnswerResult } from '@/components/AnswerResult';
import { Button } from '@/components/Button';
import { ChoiceRow } from '@/components/ChoiceRow';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLessonSession } from '@/features/attempt/LessonSessionProvider';
import { lessonHref, PATH_HREF } from '@/features/attempt/lessonRoutes';
import { useAccessibilityFocus } from '@/hooks/useAccessibilityFocus';
import { useConnectivity } from '@/hooks/useConnectivity';
import { fillCopy } from '@/i18n/copy';
import { lessonCopyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { space } from '@/theme/tokens';

export default function LessonQuestionScreen(): ReactNode {
  const { t } = useCopy();
  const { isOffline } = useConnectivity();
  const { lessonId, state, actions } = useLessonSession();
  const [confirmingExit, setConfirmingExit] = useState(false);

  const content = state.content;
  const question = content?.questions[state.currentQuestionIndex];
  const result = state.lastResult;

  // Focus follows the question, not the render: it moves once per new question, and
  // not while a result is shown, because `AnswerResult` takes focus then.
  const promptRef = useRef<View | null>(null);
  useAccessibilityFocus(promptRef, question === undefined || result !== null ? null : `question:${question.id}`);

  // `DQ-FLOW-012`: confirmation only after meaningful interaction.
  const interacted =
    state.selectedOptionIndex !== null || state.answeredQuestionIds.length > 0 || result !== null;

  const leave = useCallback((): void => {
    setConfirmingExit(false);
    router.dismissTo(PATH_HREF);
  }, []);

  const requestExit = useCallback((): void => {
    if (interacted) setConfirmingExit(true);
    else leave();
  }, [interacted, leave]);

  // `06` section 6.2 rule 9: the Android back control follows the visible exit.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      requestExit();
      return true;
    });
    return () => subscription.remove();
  }, [requestExit]);

  // Reached without an attempt (for example, a restored route): start over safely.
  if (state.attempt === null || content === null || question === undefined) {
    return <Redirect href={lessonHref(lessonId, 'start')} />;
  }

  const go = (route: Awaited<ReturnType<typeof actions.submit>>): void => {
    if (route !== null && route !== 'question') router.replace(lessonHref(lessonId, route));
  };

  const current = state.currentQuestionIndex + 1;
  const total = content.questions.length;
  const submitting = state.submission === 'submitting';
  const uncertain = state.submission === 'unknown' || state.submission === 'reconciling';

  const header = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm }}>
      <AppText
        variant="label"
        style={{ flexGrow: 1, flexShrink: 1 }}
        accessibilityLabel={fillCopy(t('a11y.lessonProgress'), { current, total })}
        testID="question-progress"
      >
        {fillCopy(t('scr011.progress'), { current, total })}
      </AppText>
      <View>
        <Button label={t('scr013.leave')} onPress={requestExit} variant="tertiary" testID="question-exit" />
      </View>
    </View>
  );

  let footer: ReactNode;
  if (result !== null) {
    footer = (
      <Button
        label={t('scr012.continue')}
        loadingLabel={t('state.005.submitting')}
        // Continuing from the final answer sends the completion (`DQ-STATE-005`).
        loading={state.completion === 'submitting' || state.completion === 'reconciling'}
        onPress={() => void actions.continueAfterFeedback().then(go)}
        testID="question-continue"
      />
    );
  } else if (uncertain) {
    // `DQ-STATE-072`: never a plain resubmit. Only an authoritative check.
    footer = (
      <Button
        label={t('scr016.check')}
        loadingLabel={t('state.005.submitting')}
        loading={state.submission === 'reconciling'}
        onPress={() => void actions.reconcileAnswer().then(go)}
        variant="secondary"
        accessibilityHint={t('state.072.outcomeUnknown')}
        testID="question-check"
      />
    );
  } else if (state.selectedOptionIndex === null || isOffline) {
    footer = (
      <Button
        label={t('scr011.submit')}
        onPress={() => {}}
        disabled
        disabledReason={isOffline ? t('state.107.offlineWriteBlocked') : t('state.043.noSelection')}
        // Offline, the visible reason is the offline status message on the screen.
        showReason={!isOffline}
        testID="question-submit"
      />
    );
  } else {
    footer = (
      <Button
        label={t('scr011.submit')}
        loadingLabel={t('state.005.submitting')}
        loading={submitting}
        onPress={() => void actions.submit().then(go)}
        testID="question-submit"
      />
    );
  }

  const selectedLabel =
    state.selectedOptionIndex === null ? null : question.options[state.selectedOptionIndex] ?? null;

  return (
    <Screen variant="content" header={header} footer={footer} accessibilityLabel={question.prompt}>
      {state.resumed ? (
        <StatusMessage message={t('state.167.resumed')} tone="info" testID="question-resumed" />
      ) : null}

      <View ref={promptRef} accessible accessibilityRole="header" style={{ marginBottom: space.lg }} testID="question-prompt">
        <AppText variant="h2">{question.prompt}</AppText>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={question.prompt}>
        {question.options.map((option, index) => (
          <ChoiceRow
            key={`${question.id}:${index}`}
            role="radio"
            label={option}
            selected={state.selectedOptionIndex === index}
            onPress={() => actions.select(index)}
            testID={`question-option-${index}`}
          />
        ))}
      </View>

      {/* The selected option is restated in text, not only by the row's mark. */}
      {selectedLabel !== null && result === null ? (
        <AppText variant="caption" tone="secondary" testID="question-selected">
          {fillCopy(t('a11y.selectedAnswer'), { answer: selectedLabel })}
        </AppText>
      ) : null}

      {isOffline && result === null ? (
        <StatusMessage message={t('state.107.offlineWriteBlocked')} tone="offline" testID="question-offline" />
      ) : null}

      {uncertain ? (
        <StatusMessage message={t('state.072.outcomeUnknown')} tone="uncertain" testID="question-uncertain" />
      ) : null}

      {state.submissionNotAccepted ? (
        <StatusMessage message={t('state.071.answerNotRecorded')} tone="info" testID="question-not-recorded" />
      ) : null}

      {state.submission === 'failed' && state.submissionError !== null ? (
        <StatusMessage
          message={t(lessonCopyKeyForErrorCode(state.submissionError.code, 'answer'))}
          tone={statusToneForErrorCode(state.submissionError.code)}
          testID="question-failed"
        />
      ) : null}

      {result !== null ? (
        <AnswerResult
          testID="question-result"
          correct={result.isCorrect}
          heading={result.isCorrect ? t('scr012.correct') : t('scr012.incorrect')}
          explanation={result.explanation}
          announcement={fillCopy(t(result.isCorrect ? 'a11y.resultCorrect' : 'a11y.resultIncorrect'), {
            explanation: result.explanation,
          })}
          note={result.alreadyAccepted ? t('state.073.alreadyRecorded') : undefined}
        />
      ) : null}

      <ConfirmDialog
        visible={confirmingExit}
        title={t('scr013.title')}
        body={t('scr013.body')}
        confirmLabel={t('scr013.leave')}
        cancelLabel={t('scr013.stay')}
        onConfirm={leave}
        onCancel={() => setConfirmingExit(false)}
        testID="exit-dialog"
      />
    </Screen>
  );
}
