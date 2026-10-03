/**
 * Polish Pass 01 (`DQ-DEC-018`): the feedback signatures, the energy chip, the feedback
 * sheet, and the approved copy.
 *
 * Authority: `09_DESIGN_SYSTEM.md` v0.7 sections 2.1.1, 5.1, 5.2; `COPY_DECK.md` v1.1;
 * `POLISH_PASS_01_PROPOSAL.md` sections 4.1–4.3, 5 (acceptance criteria A2).
 *
 * `expo-haptics` and the reduced-motion preference are replaced so that the haptic and
 * motion decisions are observable. NOT DEVICE EVIDENCE: whether a haptic is felt, and
 * how motion looks, are for the owner's device QA (gates B and C, `11` section 11.2).
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EnergyChip } from '@/components/EnergyChip';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { copyBundles, fillCopy, resolveCopy, type CopyKey } from '@/i18n/copy';
import { praiseCopyKey } from '@/i18n/copyForms';
import { resetAnnouncements } from '@/lib/a11y';
import { energyEvents, playSignature, resetSignatures, SIGNATURES } from '@/lib/feedbackSignatures';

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
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('chip-value', { includeHiddenElements: true }).props.children).toBe('20');
  });
});

describe('FeedbackSheet (DQ-STATE-155, 156)', () => {
  const sheet = (correct: boolean): ReactElement =>
    wrap(
      <FeedbackSheet
        correct={correct}
        heading={correct ? en('praise.2') : en('scr012.incorrect')}
        correctAnswer={correct ? undefined : fillCopy(en('feedback.correctAnswer'), { answer: 'Fixed expense' })}
        cost={fillCopy(en('energy.cost'), { n: correct ? 1 : 2 })}
        continueLabel={en('scr012.continue')}
        continueLoadingLabel="…"
        continueLoading={false}
        onContinue={jest.fn()}
        entranceKey="k"
        testID="sheet"
        resultTestID="result"
        continueTestID="continue"
      />,
    );

  it('after a miss: the heading, the correct answer, the cost, and Continue in the error tone', async () => {
    await render(sheet(false));
    expect(screen.getByText(en('scr012.incorrect'))).toBeTruthy();
    expect(screen.getByText('Correct answer: Fixed expense')).toBeTruthy();
    expect(screen.getByText('−2 Energy', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('continue')).toBeTruthy();
    expect(screen.getByTestId('icon-cross', { includeHiddenElements: true })).toBeTruthy();
  });

  it('a correct answer: praise, a check, and no correct-answer line', async () => {
    await render(sheet(true));
    expect(screen.getByText(en('praise.2'))).toBeTruthy();
    expect(screen.queryByText(/Correct answer:/)).toBeNull();
    expect(screen.getByTestId('icon-check', { includeHiddenElements: true })).toBeTruthy();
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

describe('approved copy (COPY_DECK v1.1, DQ-DEC-018 D8), verbatim', () => {
  const es = copyBundles.es;
  const enb = copyBundles.en;

  it('review', () => {
    expect(es['review.title']).toBe('Hora de repasar');
    expect(es['review.body']).toBe(
      'Vamos a volver a las preguntas que se te complicaron. Ya viste las respuestas; ahora toca reforzarlas.',
    );
    expect(es['review.start']).toBe('Empezar repaso');
    expect(es['review.tag']).toBe('Repaso');
    expect(enb['review.title']).toBe('Time to review');
    expect(enb['review.body']).toBe('Let’s revisit the questions you missed. You’ve seen the answers—now let’s reinforce them.');
    expect(enb['review.start']).toBe('Start review');
    expect(enb['review.tag']).toBe('Review');
  });

  it('low, zero, explainer, cost, refill', () => {
    expect([es['energy.lowLabel'], enb['energy.lowLabel']]).toEqual(['Poca energía', 'Low energy']);
    expect(fillCopy(es['energy.lowAnnounce'], { n: 4 })).toBe('Te queda poca energía: 4 de 25.');
    expect(fillCopy(enb['energy.lowAnnounce'], { n: 4 })).toBe('You’re running low on energy: 4 of 25 remaining.');
    expect([es['energy.emptyTitle'], enb['energy.emptyTitle']]).toEqual(['Tu energía se está recargando', 'Your energy is recharging']);
    expect(es['energy.emptyBody']).toBe('Recuperas 1 punto de energía cada 30 minutos. Tu progreso está guardado.');
    expect(enb['energy.emptyBody']).toBe('You recover 1 energy every 30 minutes. Your progress is saved.');
    expect([es['energyInfo.title'], enb['energyInfo.title']]).toEqual(['Cómo funciona la energía', 'How Energy works']);
    expect([es['energyInfo.close'], enb['energyInfo.close']]).toEqual(['Entendido', 'Got it']);
    expect(fillCopy(es['energy.cost'], { n: 2 })).toBe('−2 energía');
    expect(fillCopy(enb['energy.cost'], { n: 2 })).toBe('−2 Energy');
    expect(es['energy.refilledMessage']).toBe('¡Tu energía volvió! Ya puedes continuar con tu lección.');
    expect(enb['energy.refilledMessage']).toBe('Energy’s back! You can continue your lesson.');
    expect([es['energy.refilledAction'], enb['energy.refilledAction']]).toEqual(['Seguir', 'Keep going']);
  });

  it('praise rotates by question position; a returned question gets its own line', () => {
    const esPraise = [0, 1, 2, 3, 4].map((i) => es[praiseCopyKey(i, false)]);
    const enPraise = [0, 1, 2, 3, 4].map((i) => enb[praiseCopyKey(i, false)]);
    expect(esPraise).toEqual(['¡Correcto!', '¡Exacto!', '¡Muy bien!', '¡Eso es!', '¡Buen trabajo!']);
    expect(enPraise).toEqual(['That’s right!', 'Exactly!', 'Nicely done!', 'That’s it!', 'Good thinking!']);
    expect(praiseCopyKey(5, false)).toBe(praiseCopyKey(0, false));
    expect([es[praiseCopyKey(1, true)], enb[praiseCopyKey(1, true)]]).toEqual(['¡Ahora sí!', 'Got it this time!']);
    expect(fillCopy(es['feedback.correctAnswer'], { answer: 'X' })).toBe('Respuesta correcta: X');
  });
});
