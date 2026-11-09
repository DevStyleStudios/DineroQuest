/**
 * The Product Owner copy decisions of 2026-09-29, and the copy branching they need.
 *
 * These pin the owner's exact wording where the owner supplied it, the meaning rules
 * where the owner set a rule rather than a string, singular/plural in both languages,
 * and the two branches whose choice depends on what the server has confirmed.
 * Proves isolated logic only (`11_TEST_STRATEGY.md` section 2); it is not bilingual
 * review, which remains outstanding under `OA-004`.
 */

import { copyBundles, fillCopy, resolveCopy } from '@/i18n/copy';
import {
  completionNotRecordedCopyKey,
  minutesCopyKey,
  questionsCopyKey,
} from '@/i18n/copyForms';
import type { Language } from '@/lib/language';

const es = copyBundles.es;
const en = copyBundles.en;

describe('owner-supplied wording, verbatim', () => {
  it('all lessons complete, without promising future lessons', () => {
    expect(es['state.025.allComplete']).toBe('¡Completaste todas las lecciones disponibles por ahora!');
    expect(en['state.025.allComplete']).toBe('You’ve finished every lesson available for now!');
    for (const text of [es['state.025.allComplete'], en['state.025.allComplete']]) {
      expect(text).not.toMatch(/publicar|publish|más adelante|will be|pronto|soon/i);
    }
  });

  it('first lesson', () => {
    expect(es['state.040.firstTime']).toBe('Tu camino empieza aquí. Da el primer paso con esta lección.');
    expect(en['state.040.firstTime']).toBe('Your path starts here. Take your first step with this lesson.');
  });

  it('energy (DQ-DEC-015, approved with its scope-change record on 2026-10-01; rule and refill revised at the Polish Pass 02 checkpoint)', () => {
    expect(es['scr010.rule']).toBe('Cada respuesta usa 1 de energía; si fallas, usa 2. Las que falles vuelven al final.');
    expect(en['scr010.rule']).toBe('Each answer uses 1 Energy; a miss uses 2. Missed questions return at the end.');
    expect(fillCopy(es['energy.a11y'], { n: 12, max: 25 })).toBe('Energía: 12 de 25');
    expect(fillCopy(en['energy.a11y'], { n: 12, max: 25 })).toBe('Energy: 12 of 25');
    expect(es['energy.outTitle']).toBe('Te quedaste sin energía');
    expect(en['energy.outTitle']).toBe('You’re out of energy');
    expect(es['energy.outBody']).toBe('La energía se recarga sola: 1 cada 30 minutos.');
    expect(en['energy.outBody']).toBe('Energy refills on its own: 1 every 30 minutes.');
    expect(fillCopy(es['energy.next'], { minutes: 7 })).toBe('Siguiente energía en 7 min');
    expect(fillCopy(en['energy.next'], { minutes: 7 })).toBe('Next energy in 7 min');
    // `energy.refilled` is retired: the banner and its announcement use `energy.refilledMessage`.
    expect(Object.keys(es)).not.toContain('energy.refilled');
    expect(Object.keys(en)).not.toContain('energy.refilled');
    // `energy.nextA11y` is retired (DQ-DEC-022): not drawn since Copy Deck v1.3; the
    // zero-energy state reads `energy.emptyNextA11y`.
    expect(Object.keys(es)).not.toContain('energy.nextA11y');
    expect(Object.keys(en)).not.toContain('energy.nextA11y');
    expect(es['scr011.reasked']).toBe('Repasemos esta pregunta');
    expect(en['scr011.reasked']).toBe('Let’s review this one');
  });
});

describe('owner rules applied to wording', () => {
  it('energy copy never urges, warns of loss, or blames (Charter energy amendment, v0.4)', () => {
    // `energy.emptyBody` was retired by Polish Pass 03; the zero-energy state is now its
    // title and time line, and "progress is saved" moved to the explainer.
    const keys = [
      'energy.outTitle',
      'energy.outBody',
      'energy.next',
      'energy.emptyTitle',
      'energy.emptyNext',
      'energy.emptyNextA11y',
      'energyInfo.point5',
      'scr011.reasked',
    ] as const;
    for (const key of keys) {
      expect(es[key]).not.toMatch(/rápido|apúrate|pierdes|perder|falla|castigo|!/i);
      expect(en[key]).not.toMatch(/hurry|quick|lose|losing|fail|penalt|!/i);
    }
  });

  it('screen 012 incorrect feedback stays true however far the answer was', () => {
    expect(es['scr012.incorrect']).not.toMatch(/\bcasi\b/i);
    expect(en['scr012.incorrect']).not.toMatch(/\bclose\b/i);
    // 2026-10-03: "Not quite" was replaced because it can imply a near miss; the English
    // heading and its spoken form say what the Spanish says.
    for (const text of [en['scr012.incorrect'], en['a11y.resultIncorrect']]) {
      expect(text).not.toMatch(/\b(quite|almost|nearly)\b/i);
    }
  });

  it('completion not recorded: no "nothing changed", and "answers saved" only in the server-confirmed form', () => {
    for (const text of [es['state.071.completionNotRecorded'], en['state.071.completionNotRecorded']]) {
      expect(text).not.toMatch(/nada cambió|nothing changed/i);
      expect(text).not.toMatch(/guardadas|saved/i);
    }
    expect(es['state.071.completionNotRecordedAnswersSaved']).toMatch(/Tus respuestas siguen guardadas/);
    expect(en['state.071.completionNotRecordedAnswersSaved']).toMatch(/Your answers are still saved/);
  });

  it('the offline path says a connection is needed to start a lesson', () => {
    expect(es['state.106.offlineReadOnly']).toMatch(/Necesitas conexión para empezar una lección/);
    expect(en['state.106.offlineReadOnly']).toMatch(/You need a connection to start a lesson/);
  });

  it('a changed lesson says this attempt cannot continue, and does not suggest it was resolved', () => {
    expect(es['state.141.versionChanged']).toMatch(/este intento no puede continuar/);
    expect(en['state.141.versionChanged']).toMatch(/this attempt can’t continue/);
    for (const text of [es['state.141.versionChanged'], en['state.141.versionChanged']]) {
      expect(text).not.toMatch(/empieza de nuevo|start again|restart|resuelto|resolved/i);
    }
  });

  it('answer not recorded names the control to use again', () => {
    expect(es['state.071.answerNotRecorded']).toContain(es['scr011.submit']);
    expect(en['state.071.answerNotRecorded']).toContain(en['scr011.submit']);
  });

  it('the unused shared Cancel string is gone from both languages', () => {
    expect(Object.keys(es)).not.toContain('shared.cancel');
    expect(Object.keys(en)).not.toContain('shared.cancel');
  });
});

describe('singular and plural, in both languages', () => {
  const minutes = (language: Language, n: number) => fillCopy(resolveCopy(language, minutesCopyKey(language, n)), { minutes: n });
  const questions = (language: Language, n: number) => fillCopy(resolveCopy(language, questionsCopyKey(language, n)), { total: n });

  it('minutes', () => {
    expect(minutes('es', 1)).toBe('Alrededor de 1 minuto');
    expect(minutes('es', 5)).toBe('Unos 5 minutos');
    expect(minutes('en', 1)).toBe('About 1 minute');
    expect(minutes('en', 5)).toBe('About 5 minutes');
  });

  it('questions, including zero', () => {
    expect(questions('es', 1)).toBe('1 pregunta');
    expect(questions('es', 3)).toBe('3 preguntas');
    expect(questions('es', 0)).toBe('0 preguntas');
    expect(questions('en', 1)).toBe('1 question');
    expect(questions('en', 3)).toBe('3 questions');
    expect(questions('en', 0)).toBe('0 questions');
  });
});

describe('copy branching', () => {
  it('says answers are saved only when the server confirmed it', () => {
    expect(completionNotRecordedCopyKey(true)).toBe('state.071.completionNotRecordedAnswersSaved');
    expect(completionNotRecordedCopyKey(false)).toBe('state.071.completionNotRecorded');
  });
});
