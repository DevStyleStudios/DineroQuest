# Polish Pass 03 — copy checkpoint before implementation

**Status:** APPROVED 2026-10-05 with the owner's edit to C1. Prepared by Claude Code (`DQ-AI-023`) under
`DQ-DEC-021` D6. **Outcome:** C1 edited: the zero-energy title is **"Sin energía por ahora"** / **"Out of Energy for
now"**, with the time line "Podrás seguir en [minutes] min" / "You can keep going in [minutes] min", spoken in full
words ("… minutos" / "… minutes"); "Tu energía se está recargando" was accurate but more explanatory than needed.
C2, C3, C4, C5 approved as recommended. Added to D3 by the owner: with the visible correct-answer line gone, the
correct option needs a clear non-colour visual cue **in addition to** the existing ✓ (an explicit icon or state
treatment, a border or state change, or equivalent), keeping the spoken correct answer, largest-text readability,
and no duplicate visible correct-answer prose. The tables below are the proposal as sent.

Rules applied (`DQ-DEC-019` (5), `09` section 1): no em dashes; short, plain, consumer-app copy; Spanish written as
natural Spanish, not translated from the English; meaning never in colour alone; visible text is what screen
readers read, so nothing is drawn that VoiceOver does not also say. Approved wording goes into `COPY_DECK.md` v1.3
and `src/i18n/copy.ts` in the implementation.

This pass mostly **removes** words. Its new visuals (motion, the review band, the progress treatment, the
celebration) add no new text; the celebration is decorative and hidden from assistive technology.

## 1. Changed

| Key | Use | Current (es / en) | Proposed (es / en) | Why |
| --- | --- | --- | --- | --- |
| `energy.next` → new `energy.emptyNext` (zero-energy state only) | The time line in the zero-energy state: the full form on the lesson start and question, and the compact form on the path | "Siguiente energía en [minutes] min" / "Next energy in [minutes] min" | **"Podrás seguir en [minutes] min"** / **"You can keep going in [minutes] min"** | `DQ-DEC-021` D1: the state says when the learner can continue, not how energy works. `energy.next` is unchanged where it is used elsewhere (the explainer's status line) |
| `energy.nextA11y` → new `energy.emptyNextA11y` | What VoiceOver reads for that line | "Siguiente energía en [minutes] minutos" / "Next energy in [minutes] minutes" | **"Podrás seguir en [minutes] minutos"** / **"You can keep going in [minutes] minutes"** | The spoken form of the line above, in full words |

## 2. New

| Key | Use | Proposed (es / en) | Notes |
| --- | --- | --- | --- |
| `energyInfo.point5` | Energy explainer, after the four rules | **"Mientras se recarga, tu progreso queda guardado."** / **"Your progress is saved while it recharges."** | Moved here from the zero-energy state (D1). The rate is already `energyInfo.point3` ("Recuperas 1 cada 30 minutos, hasta llegar a 25." / "You get 1 back every 30 minutes, up to 25.") |

## 3. Unchanged but reused in a new place

| Key | Current (es / en) | New use |
| --- | --- | --- |
| `scr011.reasked` | "Repasemos esta pregunta" / "Let’s review this one" | **Shown** in the review band above the prompt on a returning question, beside the review mark. Today it is only spoken with the prompt; showing it makes what is drawn and what is read the same, and needs no new string (choice C2) |
| `praise.reviewed` | "¡Ahora sí!" / "Got it this time!" | Unchanged text, now drawn with the review mark beside the success mark when a returning question is answered correctly (choice C4) |
| `energy.emptyTitle` | "Tu energía se está recargando" / "Your energy is recharging" | Stays the zero-energy title (choice C1) |
| `energy.emptyAction` | "Volver a mi camino" / "Back to my path" | Unchanged |
| `a11y.resultIncorrect` | "No es correcto. Respuesta correcta: [answer]." / "That’s not correct. Correct answer: [answer]." | Unchanged: VoiceOver still says the correct answer after a miss (D3) |
| `a11y.optionCorrect` | "Respuesta correcta" / "Correct answer" | Unchanged: still part of the correct option's spoken name, with the ✓ drawn on it (D3) |
| `feedback.details`, `feedback.detailsHint`, `feedback.detailsClose` | "¿Por qué?" … / "Why?" … | Unchanged text; the control moves to the right of the heading row |
| `review.title`, `review.body`, `review.start`, `review.tag` | "Hora de repasar", "Vamos con las que se te complicaron.", "Empezar repaso", "Repaso" / "Time to review", "Let’s go back to the ones you missed.", "Start review", "Review" | Unchanged |
| `energy.refilledMessage`, `energy.refilledAction` | "¡Ya tienes energía!", "Seguir" / "Energy is back!", "Keep going" | Unchanged; the banner gains motion only |
| `scr014.title`, `scr014.next` | "¡Lección completada!", "Ver mi siguiente lección" / "Lesson complete!", "See my next lesson" | Unchanged |

## 4. Retired

| Key | Current (es / en) | Why |
| --- | --- | --- |
| `feedback.correctAnswer` | "Respuesta correcta: [answer]" / "Correct answer: [answer]" | `DQ-DEC-021` D3: the visible line goes at every text size. The correct option keeps its ✓ on a green disc, its success surface, and the spoken "Respuesta correcta"; the spoken result still names the answer |
| `energy.emptyBody` (in the zero-energy state) | "Recuperas 1 punto de energía cada 30 minutos. Tu progreso está guardado." / "You regain 1 Energy every 30 minutes. Your progress is saved." | D1: the rate is in the explainer (`energyInfo.point3`), and "progress is saved" moves there (`energyInfo.point5`) |
| `scr014.body` (proposed; choice C3) | "Respondiste correctamente todas las preguntas." / "You answered every question correctly." | Under `DQ-DEC-015` every completed lesson ends with every question answered correctly, so the line is always true and adds words without information. The title, the celebration, and the action carry the moment |

What VoiceOver hears changes with these removals:
- **Zero-energy state:** the announcement becomes the title and the time line ("Tu energía se está recargando.
  Podrás seguir en 12 minutos."), instead of the title and the two-sentence body.
- **Completion:** it stays the title, as now.

## 5. Choices in this checkpoint

| # | Choice | Recommendation | Alternative |
| --- | --- | --- | --- |
| C1 | Zero-energy wording | Keep the title "Tu energía se está recargando" / "Your energy is recharging", with the new time line "Podrás seguir en [minutes] min" / "You can keep going in [minutes] min". Together they say the blocked state, the time, and (with the button) the action, in two short lines | Title "Sin energía por ahora" / "Out of energy for now", with the existing "Siguiente energía en [minutes] min" / "Next energy in [minutes] min" |
| C2 | Text in the review band | Show the existing "Repasemos esta pregunta" / "Let’s review this one": no new string, and what is drawn matches what VoiceOver already reads | A new, shorter label "Otra oportunidad" / "One more try", which VoiceOver would then read with the prompt in its place |
| C3 | Completion body line | Retire it | Keep it |
| C4 | Review success | Keep "¡Ahora sí!" / "Got it this time!" | Edit the wording |
| C5 | `energyInfo.point5` wording | As in section 2 | Owner's edit |

When the minutes are not known (the interval has just elapsed and the server has not been asked again), the
zero-energy state shows only the title and the action, as it does now without the time line.
