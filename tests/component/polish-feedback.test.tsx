/**
 * Polish Pass 01 (`DQ-DEC-018`): the feedback signatures, the energy chip, the feedback
 * sheet, and the approved copy.
 *
 * Authority: `09_DESIGN_SYSTEM.md` v0.7 sections 2.1.1, 5.1, 5.2; `COPY_DECK.md` v1.1;
 * `POLISH_PASS_01_PROPOSAL.md` sections 4.1–4.3, 5 (acceptance criteria A2).
 *
 * Polish Pass 02 (`DQ-DEC-019`, `DQ-DEC-020`) changed what is specified, and the tests
 * follow the specification: no energy cost is drawn (in the sheet or floating over the
 * chip), the explanation is shown only through the "Why?" control, and the copy is the
 * owner's approved checkpoint wording (`POLISH_PASS_02_CHECKPOINTS.md` section 2).
 *
 * `expo-haptics` and the reduced-motion preference are replaced so that the haptic and
 * motion decisions are observable. NOT DEVICE EVIDENCE: whether a haptic is felt, and
 * how motion looks, are for the owner's device QA (gates B and C, `11` section 11.2).
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EnergyChip } from '@/components/EnergyChip';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { copyBundles, fillCopy, resolveCopy, type CopyKey } from '@/i18n/copy';
import { praiseCopyKey } from '@/i18n/copyForms';
import { resetAnnouncements } from '@/lib/a11y';
import { energyEvents, playSignature, resetSignatures, SIGNATURES } from '@/lib/feedbackSignatures';
import { MIN_TOUCH_TARGET } from '@/theme/tokens';

let mockReducedMotion = true;

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => undefined),
  impactAsync: jest.fn(async () => undefined),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
  ImpactFeedbackStyle: { Light: 'light', Soft: 'soft' },
}));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReducedMotion }));
jest.mock('@/i18n/LanguageProvider', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  useCopy: () => ({ t: (key: string) => require('@/i18n/copy').resolveCopy('en', key), language: 'en' }),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const haptics = require('expo-haptics') as { notificationAsync: jest.Mock; impactAsync: jest.Mock };
const announced = AccessibilityInfo.announceForAccessibility as jest.Mock;
const en = (key: CopyKey): string => resolveCopy('en', key);
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

function wrap(node: ReactElement): ReactElement {
  return <SafeAreaProvider initialMetrics={METRICS}>{node}</SafeAreaProvider>;
}

beforeEach(() => {
  jest.useFakeTimers();
  mockReducedMotion = true;
  haptics.notificationAsync.mockClear();
  haptics.impactAsync.mockClear();
  resetSignatures();
  resetAnnouncements();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('feedback signatures (09 v0.7 section 5.2)', () => {
  it('maps every event to its approved haptic', () => {
    expect(SIGNATURES).toEqual({
      select: { haptic: 'selection' },
      correct: { haptic: 'success' },
      incorrect: { haptic: 'error' },
      energySpent: { haptic: 'selection', delayMs: 250 },
      energyLow: { haptic: 'warning' },
      energyEmpty: { haptic: 'warning' },
      energyRefilled: { haptic: 'success' },
      reviewStart: { haptic: 'soft' },
      lessonComplete: { haptic: 'success' },
    });
  });

  it('plays the incorrect answer as the Error pattern (D5)', () => {
    playSignature('incorrect');
    expect(haptics.notificationAsync).toHaveBeenCalledWith('error');
  });

  it('keeps the energy-spent haptic apart in time from the result haptic', () => {
    playSignature('correct');
    playSignature('energySpent');
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(haptics.impactAsync).not.toHaveBeenCalled();
    jest.advanceTimersByTime(250);
    expect(haptics.impactAsync).toHaveBeenCalledWith('light');
  });

  it('plays a keyed signature once, however many surfaces ask', () => {
    expect(playSignature('energyRefilled', '0->1@t')).toBe(true);
    expect(playSignature('energyRefilled', '0->1@t')).toBe(false);
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
  });
});

describe('energy events are read from two server values, never computed', () => {
  it.each([
    ['spent', 25, 24, ['energySpent']],
    ['a wrong answer', 24, 22, ['energySpent']],
    ['crossing into low (≤ 5)', 6, 5, ['energySpent', 'energyLow']],
    ['already low', 5, 4, ['energySpent']],
    ['reaching zero', 1, 0, ['energySpent', 'energyEmpty']],
    ['refilled from zero', 0, 1, ['energyRefilled']],
    ['refill while not empty', 3, 4, []],
    ['no change (a repeat that spent nothing)', 22, 22, []],
    ['first value on screen', null, 22, []],
  ] as const)('%s', (_name, before, after, events) => {
    expect(energyEvents(before, after)).toEqual(events);
  });
});

describe('EnergyChip (DQ-STATE-195, 196)', () => {
  const chip = (balance: number, serverNow = 't1'): ReactElement =>
    wrap(<EnergyChip balance={balance} max={25} serverNow={serverNow} minutesToNext={12} testID="chip" />);

  it('reads as "Energy: n of 25" and is a button that opens the explainer', async () => {
    await render(chip(17));
    const button = screen.getByTestId('chip');
    expect(button.props.accessibilityLabel).toBe('Energy: 17 of 25');
    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.accessibilityHint).toBe(en('energyInfo.chipHint'));
    await fireEvent.press(button);
    expect(screen.getByText(en('energyInfo.title'))).toBeTruthy();
    for (const key of ['energyInfo.point1', 'energyInfo.point2', 'energyInfo.point3', 'energyInfo.point4'] as const) {
      expect(screen.getByText(en(key))).toBeTruthy();
    }
    await fireEvent.press(screen.getByTestId('chip-info-close'));
  });

  it('says "Low energy" in words at 5 or fewer, not by colour alone', async () => {
    await render(chip(5));
    expect(screen.getByTestId('chip').props.accessibilityLabel).toBe(`Energy: 5 of 25. ${en('energy.lowLabel')}`);
    expect(screen.getAllByText(en('energy.lowLabel'), { includeHiddenElements: true }).length).toBeGreaterThan(0);
  });

  it('plays nothing on first showing a balance', async () => {
    await render(chip(25));
    jest.advanceTimersByTime(500);
    expect(haptics.notificationAsync).not.toHaveBeenCalled();
    expect(haptics.impactAsync).not.toHaveBeenCalled();
  });

  it('a server decrease plays the spent haptic, and crossing into low announces once', async () => {
    const view = await render(chip(6, 't1'));
    await view.rerender(chip(5, 't2'));
    jest.advanceTimersByTime(300);
    expect(haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(haptics.notificationAsync).toHaveBeenCalledWith('warning');
    expect(announced).toHaveBeenCalledWith(fillCopy(en('energy.lowAnnounce'), { n: 5 }));
  });

  it('two chips seeing the same change play it once', async () => {
    const two = (balance: number, serverNow: string): ReactElement =>
      wrap(
        <>
          <EnergyChip balance={balance} max={25} serverNow={serverNow} minutesToNext={null} testID="a" />
          <EnergyChip balance={balance} max={25} serverNow={serverNow} minutesToNext={null} testID="b" />
        </>,
      );
    const view = await render(two(1, 't1'));
    await view.rerender(two(0, 't2'));
    jest.advanceTimersByTime(300);
    expect(haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(haptics.notificationAsync).toHaveBeenCalledTimes(1);
    expect(haptics.notificationAsync).toHaveBeenCalledWith('warning');
  });

  it('under Reduce Motion the new server number is shown at once', async () => {
    const view = await render(chip(22, 't1'));
    await view.rerender(chip(20, 't2'));
    expect(screen.getByTestId('chip-value', { includeHiddenElements: true }).props.children).toBe('20');
  });

  it('with motion allowed it counts from the previous server value to the new one, then settles on it', async () => {
    mockReducedMotion = false;
    const timing = jest.spyOn(Animated, 'timing');
    const view = await render(chip(22, 't1'));
    await view.rerender(chip(20, 't2'));
    // `motion.energyDelta`: from the previous server value to the new one, 420 ms.
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 20, duration: 420 }));
    timing.mockRestore();
    // The label is the server's new value throughout the animation.
    expect(screen.getByTestId('chip').props.accessibilityLabel).toBe('Energy: 20 of 25');
    // `DQ-DEC-019` (1): no floating "−2" rises into the chip; its own number is the feedback.
    expect(screen.queryByText(/[−-]2/, { includeHiddenElements: true })).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('chip-value', { includeHiddenElements: true }).props.children).toBe('20');
  });
});

describe('FeedbackSheet (DQ-STATE-155, 156)', () => {
  const EXPLANATION = 'Rent is the same every month, so it is a fixed expense.';
  const sheet = (correct: boolean, entranceKey = 'k', review = false): ReactElement =>
    wrap(
      <FeedbackSheet
        correct={correct}
        heading={correct ? en(review ? 'praise.reviewed' : 'praise.2') : en('scr012.incorrect')}
        review={review}
        explanation={EXPLANATION}
        detailsLabel={en('feedback.details')}
        detailsHint={en('feedback.detailsHint')}
        detailsCloseLabel={en('feedback.detailsClose')}
        continueLabel={en('scr012.continue')}
        continueLoadingLabel="…"
        continueLoading={false}
        onContinue={jest.fn()}
        entranceKey={entranceKey}
        testID="sheet"
        resultTestID="result"
        continueTestID="continue"
        detailsTestID="details"
      />,
    );

  it('after a miss: the heading, the details control, and Continue; no answer line, no cost, no explanation', async () => {
    await render(sheet(false));
    expect(screen.getByText(en('scr012.incorrect'))).toBeTruthy();
    // `DQ-DEC-021` D3: no visible correct-answer line at any size; the option shows it,
    // and the question screen's announcement says it (step7-parity).
    expect(screen.queryByText(/Correct answer/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByTestId('feedback-correct-answer', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('details')).toBeTruthy();
    expect(screen.getByTestId('continue')).toBeTruthy();
    expect(screen.getByTestId('icon-cross', { includeHiddenElements: true })).toBeTruthy();
    // `DQ-DEC-019` (1) and `DQ-DEC-020`.
    expect(screen.queryByTestId('feedback-energy-cost', { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByText(/Energy/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByText(EXPLANATION, { includeHiddenElements: true })).toBeNull();
  });

  it('a correct answer: praise, a check, the details control, no correct-answer line, no explanation', async () => {
    await render(sheet(true));
    expect(screen.getByText(en('praise.2'))).toBeTruthy();
    expect(screen.queryByText(/Correct answer:/)).toBeNull();
    expect(screen.getByTestId('icon-check', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('details')).toBeTruthy();
    expect(screen.queryByText(EXPLANATION, { includeHiddenElements: true })).toBeNull();
  });

  it.each([true, false])(
    'correct=%s: the details control is a labelled button with state; it reveals the explanation, then gives focus back',
    async (correct) => {
      const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;
      await render(sheet(correct));
      const details = screen.getByTestId('details');
      expect(details.props.accessibilityRole).toBe('button');
      expect(details.props.accessibilityLabel).toBe(en('feedback.details'));
      expect(details.props.accessibilityHint).toBe(en('feedback.detailsHint'));
      expect(details.props.accessibilityState).toEqual(expect.objectContaining({ expanded: false }));
      // The visible label is the accessible name (WCAG 2.5.3).
      expect(screen.getByText(en('feedback.details'))).toBeTruthy();

      await fireEvent.press(details);
      expect(screen.getByTestId('details').props.accessibilityState).toEqual(expect.objectContaining({ expanded: true }));
      expect(screen.getByTestId('details-sheet')).toBeTruthy();
      expect(screen.getByTestId('details-explanation').props.children).toBe(EXPLANATION);
      // Reading order in the sheet: its title, the explanation, then its close action.
      const order = screen.getAllByText(/.+/).map((node) => node.props.children);
      expect(order.lastIndexOf(en('feedback.details'))).toBeLessThan(order.indexOf(EXPLANATION));
      expect(order.indexOf(EXPLANATION)).toBeLessThan(order.lastIndexOf(en('feedback.detailsClose')));
      // Nothing announced it: it is read because the learner went to it.
      expect(announced).not.toHaveBeenCalledWith(expect.stringContaining(EXPLANATION));

      focusEvents.mockClear();
      await fireEvent.press(screen.getByTestId('details-close'));
      expect(screen.queryByText(EXPLANATION, { includeHiddenElements: true })).toBeNull();
      expect(screen.getByTestId('details').props.accessibilityState).toEqual(expect.objectContaining({ expanded: false }));
      // Focus returns to the control that opened it.
      expect(focusEvents).toHaveBeenCalledWith(expect.anything(), 'focus');
    },
  );

  it('"Why?" sits in the result row, after the heading (T1-2)', async () => {
    await render(sheet(false));
    const row = screen.getByTestId('result');
    expect(StyleSheet.flatten(row.props.style)).toEqual(expect.objectContaining({ flexDirection: 'row', justifyContent: 'flex-end' }));
    // The control is part of the result row, not a line under it.
    const details = within(row).getByTestId('details');
    expect(StyleSheet.flatten(details.props.style).minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    // Reading order: heading, then "Why?", then Continue.
    const order = screen.getAllByText(/.+/).map((node) => node.props.children);
    expect(order.indexOf(en('scr012.incorrect'))).toBeLessThan(order.indexOf(en('feedback.details')));
    expect(order.indexOf(en('feedback.details'))).toBeLessThan(order.indexOf(en('scr012.continue')));
  });

  it('a correct answer to a returning question: "Got it this time!" with the review mark beside the result', async () => {
    await render(sheet(true, 'k', true));
    expect(screen.getByText('Got it this time!')).toBeTruthy();
    expect(screen.getByTestId('feedback-review-mark', { includeHiddenElements: true })).toBeTruthy();
    // Decorative: the heading carries the meaning.
    expect(screen.queryByTestId('feedback-review-mark')).toBeNull();
  });

  it('no review mark on a first-pass result, or on a miss', async () => {
    const view = await render(sheet(true));
    expect(screen.queryByTestId('feedback-review-mark', { includeHiddenElements: true })).toBeNull();
    await view.rerender(sheet(false, 'k2', true));
    expect(screen.queryByTestId('feedback-review-mark', { includeHiddenElements: true })).toBeNull();
  });

  it('a new result closes an open explanation', async () => {
    const view = await render(sheet(false, 'k1'));
    await fireEvent.press(screen.getByTestId('details'));
    expect(screen.getByTestId('details-explanation')).toBeTruthy();
    await view.rerender(sheet(true, 'k2'));
    expect(screen.queryByText(EXPLANATION, { includeHiddenElements: true })).toBeNull();
  });

  // Carried over from the retired `AnswerResult` (DQ-STATE-191, DQ-FLOW-011, DQ-DEC-010).
  it.each([true, false])(
    'correct=%s: focus moves to the heading, the icon is hidden, and the sheet announces nothing itself',
    async (correct) => {
      const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;
      focusEvents.mockClear();
      announced.mockClear();
      await render(sheet(correct));
      // The question screen announces each result once; a re-mount of the sheet when
      // large text moves the footer inline must not announce it again.
      expect(announced).not.toHaveBeenCalled();
      expect(focusEvents).toHaveBeenCalledWith(expect.anything(), 'focus');
      expect(screen.getByRole('header')).toBeTruthy();
      expect(screen.getByText(correct ? en('praise.2') : en('scr012.incorrect'))).toBeTruthy();
      const iconId = correct ? 'icon-check' : 'icon-cross';
      // Out of the accessibility tree: the default query does not find it.
      expect(screen.queryByTestId(iconId)).toBeNull();
      const icon = screen.getByTestId(iconId, { includeHiddenElements: true });
      expect(icon.props.accessibilityElementsHidden).toBe(true);
    },
  );
});

describe('approved copy (COPY_DECK v1.2: DQ-DEC-018 D8 as revised by the Polish Pass 02 checkpoint), verbatim', () => {
  const es = copyBundles.es;
  const enb = copyBundles.en;

  it('review', () => {
    expect(es['review.title']).toBe('Hora de repasar');
    expect(es['review.body']).toBe('Vamos con las que se te complicaron.');
    expect(es['review.start']).toBe('Empezar repaso');
    expect(es['review.tag']).toBe('Repaso');
    expect(enb['review.title']).toBe('Time to review');
    expect(enb['review.body']).toBe('Let’s go back to the ones you missed.');
    expect(enb['review.start']).toBe('Start review');
    expect(enb['review.tag']).toBe('Review');
    expect([es['a11y.reviewProgress'], enb['a11y.reviewProgress']]).toEqual(['Preguntas para repasar', 'Questions to review']);
  });

  it('feedback: incorrect heading, details control, spoken results, lesson rule', () => {
    expect([es['scr012.incorrect'], enb['scr012.incorrect']]).toEqual(['No es correcto', 'That’s not correct']);
    expect([es['feedback.details'], enb['feedback.details']]).toEqual(['¿Por qué?', 'Why?']);
    expect([es['feedback.detailsHint'], enb['feedback.detailsHint']]).toEqual([
      'Muestra u oculta la explicación',
      'Shows or hides the explanation',
    ]);
    // The approved close label of the energy explainer, reused.
    expect([es['feedback.detailsClose'], enb['feedback.detailsClose']]).toEqual([es['energyInfo.close'], enb['energyInfo.close']]);
    expect([es['a11y.resultCorrect'], enb['a11y.resultCorrect']]).toEqual(['Correcto.', 'Correct.']);
    expect(fillCopy(es['a11y.resultIncorrect'], { answer: 'Gasto fijo' })).toBe('No es correcto. Respuesta correcta: Gasto fijo.');
    expect(fillCopy(enb['a11y.resultIncorrect'], { answer: 'Fixed expense' })).toBe('That’s not correct. Correct answer: Fixed expense.');
    expect(es['scr010.rule']).toBe('Cada respuesta usa 1 de energía; si fallas, usa 2. Las que falles vuelven al final.');
    expect(enb['scr010.rule']).toBe('Each answer uses 1 Energy; a miss uses 2. Missed questions return at the end.');
  });

  it('no learner-facing string contains an em dash (DQ-DEC-019 (5)), in either language', () => {
    for (const bundle of [es, enb]) {
      const offenders = Object.entries(bundle).filter(([, value]) => value.includes('—'));
      expect(offenders).toEqual([]);
    }
  });

  it('low, zero, explainer, refill', () => {
    expect([es['energy.lowLabel'], enb['energy.lowLabel']]).toEqual(['Poca energía', 'Low energy']);
    expect(fillCopy(es['energy.lowAnnounce'], { n: 4 })).toBe('Te queda poca energía: 4 de 25.');
    expect(fillCopy(enb['energy.lowAnnounce'], { n: 4 })).toBe('You’re running low on energy: 4 of 25 remaining.');
    // Polish Pass 03 copy checkpoint, C1 as edited by the owner and C5.
    expect([es['energy.emptyTitle'], enb['energy.emptyTitle']]).toEqual(['Sin energía por ahora', 'Out of Energy for now']);
    expect(fillCopy(es['energy.emptyNext'], { minutes: 12 })).toBe('Podrás seguir en 12 min');
    expect(fillCopy(enb['energy.emptyNext'], { minutes: 12 })).toBe('You can keep going in 12 min');
    expect(fillCopy(es['energy.emptyNextA11y'], { minutes: 12 })).toBe('Podrás seguir en 12 minutos');
    expect(fillCopy(enb['energy.emptyNextA11y'], { minutes: 12 })).toBe('You can keep going in 12 minutes');
    expect([es['energyInfo.point5'], enb['energyInfo.point5']]).toEqual([
      'Mientras se recarga, tu progreso queda guardado.',
      'Your progress is saved while it recharges.',
    ]);
    // Retired by Polish Pass 03: the rule and the reassurance moved to the explainer.
    expect(Object.keys(es)).not.toContain('energy.emptyBody');
    expect(Object.keys(enb)).not.toContain('energy.emptyBody');
    expect([es['energyInfo.title'], enb['energyInfo.title']]).toEqual(['Cómo funciona la energía', 'How Energy works']);
    expect([es['energyInfo.close'], enb['energyInfo.close']]).toEqual(['Entendido', 'Got it']);
    // Retired (`DQ-DEC-019` (1)): no visible cost string exists any more.
    expect(Object.keys(es)).not.toContain('energy.cost');
    expect(Object.keys(enb)).not.toContain('energy.cost');
    expect([es['energy.refilledMessage'], enb['energy.refilledMessage']]).toEqual(['¡Ya tienes energía!', 'Energy is back!']);
    expect([es['energy.refilledAction'], enb['energy.refilledAction']]).toEqual(['Seguir', 'Keep going']);
  });

  it('praise rotates by question position; a returned question gets its own line', () => {
    const esPraise = [0, 1, 2, 3, 4].map((i) => es[praiseCopyKey(i, false)]);
    const enPraise = [0, 1, 2, 3, 4].map((i) => enb[praiseCopyKey(i, false)]);
    expect(esPraise).toEqual(['¡Correcto!', '¡Exacto!', '¡Muy bien!', '¡Eso es!', '¡Buen trabajo!']);
    expect(enPraise).toEqual(['That’s right!', 'Exactly!', 'Nicely done!', 'That’s it!', 'Good thinking!']);
    expect(praiseCopyKey(5, false)).toBe(praiseCopyKey(0, false));
    expect([es[praiseCopyKey(1, true)], enb[praiseCopyKey(1, true)]]).toEqual(['¡Ahora sí!', 'Got it this time!']);
    // Retired by Polish Pass 03 (`DQ-DEC-021` D3): no visible correct-answer line; the
    // spoken result keeps it.
    expect(Object.keys(es)).not.toContain('feedback.correctAnswer');
    expect(Object.keys(enb)).not.toContain('feedback.correctAnswer');
    expect(fillCopy(es['a11y.resultIncorrect'], { answer: 'X' })).toBe('No es correcto. Respuesta correcta: X.');
    expect(fillCopy(enb['a11y.resultIncorrect'], { answer: 'X' })).toBe('That’s not correct. Correct answer: X.');
    // Retired (copy checkpoint C3): the completion body.
    expect(Object.keys(es)).not.toContain('scr014.body');
    expect(Object.keys(enb)).not.toContain('scr014.body');
  });
});
