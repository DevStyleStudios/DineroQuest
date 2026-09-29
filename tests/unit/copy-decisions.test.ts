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
  endedScoreCopyKey,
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

  it('zero correct answers', () => {
    expect(es['scr015.scoreZero']).toBe('Esta vez terminó en la primera pregunta. Puedes intentarlo de nuevo.');
    expect(en['scr015.scoreZero']).toBe('This attempt ended on the first question. You can try again.');
  });
});

describe('owner rules applied to wording', () => {
  it('screen 015 no longer speaks of pausing an attempt that has ended', () => {
    expect(es['scr015.title']).not.toMatch(/pausa|por ahora/i);
    expect(en['scr015.title']).not.toMatch(/pause|for now/i);
  });

  it('screen 012 incorrect feedback stays true however far the answer was', () => {
    expect(es['scr012.incorrect']).not.toMatch(/\bcasi\b/i);
    expect(en['scr012.incorrect']).not.toMatch(/\bclose\b/i);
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
  it('uses the zero-correct wording only when nothing was answered correctly', () => {
    expect(endedScoreCopyKey(0)).toBe('scr015.scoreZero');
    expect(endedScoreCopyKey(1)).toBe('scr015.score');
    expect(fillCopy(es[endedScoreCopyKey(2)], { correct: 2, total: 3 })).toBe('Respondiste bien 2 de 3 preguntas.');
    expect(fillCopy(en[endedScoreCopyKey(2)], { correct: 2, total: 3 })).toBe('You answered 2 of 3 questions correctly.');
  });

  it('says answers are saved only when the server confirmed it', () => {
    expect(completionNotRecordedCopyKey(true)).toBe('state.071.completionNotRecordedAnswersSaved');
    expect(completionNotRecordedCopyKey(false)).toBe('state.071.completionNotRecorded');
  });
});
