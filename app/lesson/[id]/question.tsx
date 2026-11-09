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
 * No question timer or time limit exists on this surface (`DQ-CAP-016` criterion 4).
 * The only time shown is when the next unit of energy is due, and only while out of
 * energy (`09_DESIGN_SYSTEM.md` section 5 energy exception, `DQ-DEC-015`).
 *
 * Step 6: `DQ-FLOW-011` — after continuing, screen-reader focus moves to the next
 * question's prompt (it stayed on the continue control before). The progress header
 * wraps at large text sizes instead of squeezing the exit control, and the options
 * are a labelled radio group.
 *
 * Step 7 (`DQ-DEC-012`, gaps P-05–P-13 and P-22 in `DUOLINGO_PARITY_GAP_ANALYSIS.md`):
 * - Header: a ✕ exit control at the top left, labelled "Salir de la lección", then a
 *   progress bar filled by answered questions, with the counter kept as text.
 * - Feedback: the result heading and **Continuar** form one panel in the fixed footer,
 *   and the explanation follows the options in the scrolling body, which scrolls to
 *   reveal it (`10_DESIGN_HANDOFF.md` `DQ-SCR-012` "Fixed result/continue action;
 *   explanation scrolls at large text"). Keeping the long explanation out of the
 *   footer keeps **Continuar** in view at ordinary text sizes; with it in the footer
 *   the chrome passed half the screen and went inline (`DQ-DEC-010`). Screen-reader
 *   order is explanation, result, continue; the result's announcement includes the
 *   explanation, and focus moves to the result before the continue action.
 * - The options lock once the answer is checked, and the chosen one is marked ✓ or ✗.
 *   After a mistake the server also reveals the correct option (`DQ-DEC-013`), which
 *   is marked ✓ and read as "Respuesta correcta".
 * - The next question and the feedback panel enter with a short motion, and none at
 *   all under the reduced-motion preference. No control waits on it.
 * - Each result is announced and accompanied by a haptic exactly once, keyed by
 *   question and round, because the footer re-mounts when large text moves it inline
 *   (`DQ-DEC-010`).
 *
 * Energy (`DQ-DEC-015`):
 * - The header shows the server's balance (`DQ-STATE-195`); nothing when it is unknown
 *   (`DQ-STATE-199`), in which case the server's answer to a submission decides.
 * - At 0 the selection is kept, **Revisar respuesta** is unavailable with the reason
 *   stated, and the notice gives the time until the next unit (`DQ-STATE-196`). When the
 *   server reports energy again the notice says so and the learner continues at the
 *   same question (`DQ-STATE-197`). Nothing here counts down energy itself.
 * - A wrong answer no longer ends the attempt: the server returns the question after
 *   the first pass, marked "Repasemos esta pregunta" (`DQ-STATE-198`). The progress bar
 *   fills by questions answered correctly.
 *
 * Polish Pass 01 (`DQ-DEC-018`, `09` v0.7):
 * - Header: vector ✕, a 16 pt progress bar (a review segment while missed questions
 *   return), the counter, and the energy chip, which animates each server change.
 * - Feedback: a tinted `FeedbackSheet` with an icon disc, rotating praise, "Respuesta
 *   correcta: …" after a miss, the energy the answer cost (the drop in the server's
 *   balance), and **Continuar** in the result's tone.
 * - Review: the first returning question in an attempt is introduced by a review card;
 *   returning questions carry a "Repaso" tag and are read as "Repasemos esta pregunta".
 * - Zero energy: a designed state above the paused question; the choice is kept.
 * - Every haptic is a feedback signature (`src/lib/feedbackSignatures.ts`).
 *
 * Polish Pass 02 (`DQ-DEC-019`, `DQ-DEC-020`):
 * - Header: the shared `AppBar` — ✕, progress bar, and the energy chip in the same
 *   top-right place as on the path and the lesson start. Under it, "Pregunta n de N" in
 *   the first pass; during review the counter is not shown (it restarted at 1 and read
 *   as a reset) and the review label takes its place, read as "Preguntas para repasar".
 * - Feedback: concise. The explanation is no longer in the body; the sheet's "¿Por qué?"
 *   control opens it. The result announcement carries the result and, after a miss, the
 *   correct answer, never the hidden explanation. No energy cost is drawn; its
 *   announcement to screen readers stays.
 * - Review: the introduction is a centred moment in place of the body, and "Empezar
 *   repaso" is the footer's primary action. Returning prompts are still read as
 *   "Repasemos esta pregunta" (`DQ-CAP-030` criterion 3).
 *
 * Polish Pass 03 (`DQ-DEC-021`):
 * - Feedback: "¿Por qué?" at the trailing end of the result row; no visible "Respuesta
 *   correcta: …" line at any size. The revealed option shows the answer (✓, check tick,
 *   heavier border) and the announcement still says it. The reveal after a result keeps
 *   the chosen and the correct option in view rather than always scrolling to the end.
 * - Review: a returning question shows a review band above the prompt: the review mark
 *   and "Repasemos esta pregunta", which is also what screen readers hear with the
 *   prompt. A correct answer to it shows "¡Ahora sí!" with the review mark.
 */

import { router, Redirect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, BackHandler, View } from 'react-native';

import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { ChoiceRow } from '@/components/ChoiceRow';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EnergyChip } from '@/components/EnergyChip';
import { EnergyEmptyState, EnergyRefillBanner } from '@/components/EnergyStates';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { ProgressBar } from '@/components/ProgressBar';
import { ReviewCard } from '@/components/ReviewCard';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLessonSession } from '@/features/attempt/LessonSessionProvider';
import { lessonHref, PATH_HREF } from '@/features/attempt/lessonRoutes';
import { useAccessibilityFocus } from '@/hooks/useAccessibilityFocus';
import { useConnectivity } from '@/hooks/useConnectivity';
import { useEnergy } from '@/hooks/useEnergy';
import { ENTER_OFFSET, useEnterMotion } from '@/hooks/useEnterMotion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce, announceAfterCurrent } from '@/lib/a11y';
import { playSignature } from '@/lib/feedbackSignatures';
import { fillCopy } from '@/i18n/copy';
import { praiseCopyKey } from '@/i18n/copyForms';
import { lessonCopyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius, space } from '@/theme/tokens';

export default function LessonQuestionScreen(): ReactNode {
  const { t } = useCopy();
  const { isOffline } = useConnectivity();
  const reduceMotion = useReducedMotion();
  const { colors } = useAppTheme();
  const { lessonId, userId, state, actions } = useLessonSession();
  const energy = useEnergy(userId);
  const [confirmingExit, setConfirmingExit] = useState(false);

  const content = state.content;
  const question = content?.questions[state.currentQuestionIndex];
  const result = state.lastResult;
  const attemptId = state.attempt?.attemptId ?? null;

  // `DQ-STATE-198` (Polish Pass 01): the first time a returning question comes up in
  // this attempt, the review card introduces it. Derived from the server's round only.
  const [reviewIntroFor, setReviewIntroFor] = useState<string | null>(null);
  const showReviewCard =
    result === null && state.currentRound > 1 && attemptId !== null && reviewIntroFor !== attemptId;
  useEffect(() => {
    if (showReviewCard) playSignature('reviewStart');
  }, [attemptId, showReviewCard]);

  // Focus follows the question, not the render: it moves once per new question, and
  // not while a result or the review card is shown, because each takes focus then.
  // Keyed by round as well: a missed question asked again is a new item to focus,
  // animate, and announce, even when it is the same question as the one before.
  const itemKey = question === undefined ? null : `question:${question.id}:${state.currentRound}`;
  const promptRef = useRef<View | null>(null);
  useAccessibilityFocus(promptRef, result !== null || showReviewCard ? null : itemKey);

  const questionMotion = useEnterMotion(showReviewCard ? null : itemKey, reduceMotion);

  // The options the reveal after a result keeps in view (`DQ-DEC-021` D3).
  const chosenRef = useRef<View | null>(null);
  const correctRef = useRef<View | null>(null);

  // The energy cost of this answer is the drop in the SERVER's balance across it: the
  // balance before the result (held while no result is shown) minus the balance the
  // result carries. A repeat that spent nothing shows no cost.
  const balanceBefore = useRef<number | null>(null);
  if (result === null) balanceBefore.current = energy.energy?.balance ?? null;
  const cost =
    result !== null && balanceBefore.current !== null && balanceBefore.current > result.energy.balance
      ? balanceBefore.current - result.energy.balance
      : null;

  // After a miss the server reveals the correct option (`DQ-DEC-013`).
  const revealedAnswer =
    result !== null && !result.isCorrect && result.correctOptionIndex !== null && question !== undefined
      ? question.options[result.correctOptionIndex]
      : undefined;

  // One announcement and one signature per result, however often the sheet re-mounts.
  // The hidden explanation is not part of it (`DQ-DEC-020`): the result, and after a miss
  // the correct answer.
  const signalledResult = useRef<string | null>(null);
  useEffect(() => {
    if (result === null) return;
    const resultKey = `${attemptId ?? ''}:${result.questionId}:${result.round}`;
    if (signalledResult.current === resultKey) return;
    signalledResult.current = resultKey;
    announce(
      result.isCorrect
        ? t('a11y.resultCorrect')
        : revealedAnswer === undefined
          ? `${t('scr012.incorrect')}.`
          : fillCopy(t('a11y.resultIncorrect'), { answer: revealedAnswer }),
    );
    playSignature(result.isCorrect ? 'correct' : 'incorrect');
    // The energy it cost, after the result rather than over it.
    if (cost !== null) {
      announceAfterCurrent(fillCopy(t('energy.costA11y'), { n: cost, left: result.energy.balance }));
    }
  }, [attemptId, cost, result, revealedAnswer, t]);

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
  const locked = result !== null || submitting || uncertain;
  const reviewing = state.currentRound > 1;

  // The bar fills by questions answered correctly, as the server counts them; a
  // missed question fills its share only when it is answered correctly later.
  const answered = state.correctAnswers;

  // `DQ-STATE-196`: the server says 0, or refused this answer at 0 — whichever is known.
  const refusedForEnergy = state.submission === 'failed' && state.submissionError?.code === 'ALLOWANCE_EXHAUSTED';
  const outOfEnergy = result === null && (energy.blocked || (refusedForEnergy && energy.energy === null));

  const header = (
    <AppBar
      leading={<IconButton glyph="✕" icon="close" label={t('scr013.leave')} onPress={requestExit} testID="question-exit" />}
      center={<ProgressBar value={total === 0 ? 0 : answered / total} reviewing={reviewing} testID="question-progress-bar" />}
      trailing={
        energy.energy !== null ? (
          <EnergyChip
            balance={energy.energy.balance}
            max={energy.energy.max}
            serverNow={energy.energy.serverNow}
            minutesToNext={energy.minutesToNext}
            testID="question-energy"
          />
        ) : null
      }
      below={
        reviewing ? (
          // Review has its own label in place of the counter (`DQ-DEC-019` (3)).
          <View
            accessible
            accessibilityLabel={t('a11y.reviewProgress')}
            style={{ flexDirection: 'row', alignItems: 'center', columnGap: space.xs }}
            testID="question-reasked"
          >
            <Icon name="review" size={16} color={colors.reviewAccent} strokeWidth={3} />
            <AppText variant="label" style={{ color: colors.reviewAccent }}>
              {t('review.tag')}
            </AppText>
          </View>
        ) : (
          <AppText
            variant="label"
            tone="secondary"
            accessibilityLabel={fillCopy(t('a11y.lessonProgress'), { current, total })}
            testID="question-progress"
          >
            {fillCopy(t('scr011.progress'), { current, total })}
          </AppText>
        )
      }
    />
  );

  let footer: ReactNode;
  if (showReviewCard) {
    footer = <Button label={t('review.start')} onPress={() => setReviewIntroFor(attemptId)} testID="review-card-start" />;
  } else if (result !== null) {
    footer = (
      <FeedbackSheet
        testID="question-feedback-panel"
        resultTestID="question-result"
        continueTestID="question-continue"
        entranceKey={`${attemptId ?? ''}:${result.questionId}:${result.round}`}
        correct={result.isCorrect}
        heading={
          result.isCorrect ? t(praiseCopyKey(state.currentQuestionIndex, result.round > 1)) : t('scr012.incorrect')
        }
        review={result.round > 1}
        note={result.alreadyAccepted ? t('state.073.alreadyRecorded') : undefined}
        explanation={result.explanation}
        detailsLabel={t('feedback.details')}
        detailsHint={t('feedback.detailsHint')}
        detailsCloseLabel={t('feedback.detailsClose')}
        detailsTestID="question-details"
        continueLabel={t('scr012.continue')}
        continueLoadingLabel={t('state.005.submitting')}
        // Continuing from the final answer sends the completion (`DQ-STATE-005`).
        continueLoading={state.completion === 'submitting' || state.completion === 'reconciling'}
        onContinue={() => void actions.continueAfterFeedback().then(go)}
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
  } else if (state.selectedOptionIndex === null || isOffline || outOfEnergy) {
    footer = (
      <Button
        label={t('scr011.submit')}
        onPress={() => {}}
        disabled
        disabledReason={
          isOffline
            ? t('state.107.offlineWriteBlocked')
            : outOfEnergy
              ? t('energy.outTitle')
              : t('state.043.noSelection')
        }
        // Offline or out of energy, the visible reason is the state on the screen.
        showReason={!isOffline && !outOfEnergy}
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
    <Screen
      variant="content"
      header={header}
      footer={footer}
      accessibilityLabel={question.prompt}
      // Bring the result into view (inline at the largest sizes, `DQ-DEC-010`), never
      // scrolling the chosen or the correct option out of it.
      scrollToEndKey={result === null ? null : `result:${attemptId ?? ''}:${result.questionId}:${result.round}`}
      revealRefs={[chosenRef, correctRef]}
      // Review is a mode, from its introduction on: the header takes the review surface
      // (`DQ-DEC-021` D2).
      headerSurface={reviewing ? colors.reviewSurface : undefined}
    >
      {state.resumed && !showReviewCard ? (
        <StatusMessage message={t('state.167.resumed')} tone="info" testID="question-resumed" />
      ) : null}

      {/* `DQ-STATE-196`: zero energy is a designed state, above the question it paused. */}
      {outOfEnergy && !showReviewCard ? (
        <EnergyEmptyState
          minutesToNext={energy.minutesToNext}
          intervalElapsed={energy.intervalElapsed}
          action={{ label: t('energy.emptyAction'), onPress: leave, testID: 'question-out-of-energy-path' }}
          testID="question-out-of-energy"
        />
      ) : null}

      {result === null && !outOfEnergy && energy.refilled && !showReviewCard ? (
        <EnergyRefillBanner testID="question-energy-refilled" />
      ) : null}

      {showReviewCard ? (
        <ReviewCard testID="review-card" />
      ) : (
        <Animated.View
          style={{
            opacity: questionMotion,
            // A returning question rises into place instead of sliding in from the side, so
            // Review does not read as the lesson going round again (Polish Pass 03).
            transform: [
              reviewing
                ? { translateY: questionMotion.interpolate({ inputRange: [0, 1], outputRange: [ENTER_OFFSET, 0] }) }
                : { translateX: questionMotion.interpolate({ inputRange: [0, 1], outputRange: [ENTER_OFFSET, 0] }) },
            ],
          }}
        >
          {reviewing ? (
            // The review band. Screen readers hear the same words with the prompt below,
            // so the band itself is hidden from them and nothing is read twice.
            <View
              testID="question-review-band"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'flex-start',
                columnGap: space.sm,
                paddingVertical: space.xs,
                paddingHorizontal: space.md,
                marginBottom: space.md,
                borderRadius: radius.pill,
                backgroundColor: colors.reviewSurface,
                borderWidth: 1,
                borderColor: colors.reviewAccent,
              }}
            >
              <Icon name="review" size={18} color={colors.reviewAccent} strokeWidth={3} />
              <AppText variant="label" style={{ color: colors.reviewAccent }}>
                {t('scr011.reasked')}
              </AppText>
            </View>
          ) : null}
          <View
            ref={promptRef}
            accessible
            accessibilityRole="header"
            // A returning question is read as such, before its prompt (`DQ-STATE-198`).
            accessibilityLabel={reviewing ? `${t('scr011.reasked')}. ${question.prompt}` : undefined}
            style={{ marginBottom: space.lg }}
            testID="question-prompt"
          >
            <AppText variant="h2">{question.prompt}</AppText>
          </View>

          <View accessibilityRole="radiogroup" accessibilityLabel={question.prompt}>
            {question.options.map((option, index) => {
              const chosen = state.selectedOptionIndex === index;
              // The option the server revealed as correct after a wrong answer.
              const revealed =
                result !== null && !result.isCorrect && !chosen && result.correctOptionIndex === index;
              const mark =
                chosen && result !== null ? (result.isCorrect ? 'correct' : 'incorrect') : revealed ? 'correct' : undefined;
              return (
                <ChoiceRow
                  key={`${question.id}:${index}`}
                  role="radio"
                  size="lesson"
                  label={option}
                  selected={chosen}
                  locked={locked}
                  result={mark}
                  resultLabel={revealed ? t('a11y.optionCorrect') : undefined}
                  targetRef={revealed ? correctRef : chosen ? chosenRef : undefined}
                  onPress={() => {
                    playSignature('select');
                    actions.select(index);
                  }}
                  testID={`question-option-${index}`}
                />
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* The selected option is restated in text, not only by the row's mark. */}
      {selectedLabel !== null && result === null && !showReviewCard ? (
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

      {state.submission === 'failed' && state.submissionError !== null && !refusedForEnergy ? (
        <StatusMessage
          message={t(lessonCopyKeyForErrorCode(state.submissionError.code, 'answer'))}
          tone={statusToneForErrorCode(state.submissionError.code)}
          testID="question-failed"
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
