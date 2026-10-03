# Polish Pass 02 — checkpoints before implementation

**Status:** Section 2 APPROVED by the owner 2026-10-02 with edits (final strings in `COPY_DECK.md` v1.2). Section 1 is
folded into `DEVICE_QA_CHECKLIST.md` Part 10 (steps 10.5–10.10). Prepared by Claude Code (`DQ-AI-021`), 2026-10-02,
under `DQ-DEC-020`.
Section 1 is the targeted iPhone recheck the retained post-QA fixes need before gate B can cover them. Section 2 is
the copy checkpoint: no learner-facing string changes in the app until the owner approves it.

## 1. Minimum iPhone recheck for the post-QA fixes

Gate B stands for the effective `80f8da4` code (`DEVICE_QA_CHECKLIST.md` Part 9). The three retained commits change:

| Commit | Runtime change | Recheck needed on the iPhone |
| --- | --- | --- |
| `badf9f8` | None. It deletes `AnswerResult.tsx`, which no screen imported, and moves its accessibility assertions to `FeedbackSheet` | None. The shipped behaviour is unchanged; the tests cover it |
| `58c2707` | "Energy back" (`DQ-STATE-197`) now ends when the learner continues (the server's balance goes down). Before, after a refill of 2 or more units, the banner reappeared and was announced again on every later question, and the path kept offering to continue a finished lesson | **Yes**, steps R1–R6 below |
| `cb15a3e` | An energy read that was in flight when an answer's reply arrived can no longer overwrite the newer balance. Before, the chip could briefly count back up, and from 0 the app could report energy back without a refill | **Watch only** (R7). The race needs a read and a reply to cross within a fraction of a second; it cannot be produced on demand by hand, so a clean run shows only that nothing regressed |

**Setup.** Same PC setup as Part 9, on the commit that carries all three fixes. A new account so the lesson has
questions left: `qa-ios-recheck@example.test`, Spanish. Two commands, run on the PC:

```text
R-zero (energy 0, next unit in about 30 minutes, so no automatic refill interferes):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 0, now() from auth.users where email = 'qa-ios-recheck@example.test' on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at"

R-three (energy 3 at once: a refill of more than one unit):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 3, now() from auth.users where email = 'qa-ios-recheck@example.test' on conflict (user_id) do update set balance = 3, computed_at = excluded.computed_at"
```

| # | Do this | Expected | iPhone |
| --- | --- | --- | --- |
| R1 | Register the account, start the lesson, answer question 1 correctly, **Continuar**. On question 2, choose an option but do not check it. | Question 2 with the option selected. | |
| R2 | Run **R-zero**. Send the app to the home screen and open it again. Tap **Revisar respuesta**. | Nothing is sent; the zero-energy state appears; the selection is kept; the chip shows 0. | |
| R3 | Run **R-three**. Send the app to the home screen and open it again. | The chip shows 3; the "energy back" banner appears once (with VoiceOver on, it is announced once). | |
| R4 | Tap **Revisar respuesta**, then **Continuar**. | The answer is checked; the chip goes down. On question 3 the banner is **not** shown and **not** announced again. | |
| R5 | Finish the lesson (including any review) and return to the path. | The path shows the lesson **Completada** and **no** "energy back" banner offering to continue a lesson. | |
| R6 | Optional, VoiceOver on: repeat R3–R4. | "Energy back" is spoken once, at R3, never on later questions. | |
| R7 | Throughout R1–R5, and once more by bringing the app back from the home screen and answering at once. | The chip never counts **up** after an answer, and at 0 the app never says energy is back unless R-three was run. Note any exception with the time. | |

About 10 minutes. It can run on its own now, or as the first part of the Polish Pass 02 device checklist (Part 10)
to save a session. Gate B covers the three fixes only once R1–R5 pass. **Folded into Part 10** (10.5–10.10, with
account `qa-ios-pp02@example.test`) after Polish Pass 02 was implemented; run it there.

## 2. Copy checkpoint

Rules applied (`DQ-DEC-019` (5), `09` section 1): no em dashes; short, plain, consumer-app copy; Spanish written as
natural Spanish, not translated from the English; meaning never in colour alone; a visible label is part of its
accessible name. Each row needs the owner's approval or edit. Approved wording goes into `COPY_DECK.md` v1.2 and
`src/i18n/copy.ts` in the implementation. **Outcome (2026-10-02):** approved with the owner's edits —
`scr012.incorrect` "No es correcto" / "Not quite" (English revised by the owner on 2026-10-03 to "That’s not
correct", spoken "That’s not correct. Correct answer: [answer].", because "Not quite" can imply a near miss);
spoken miss "No es correcto. Respuesta correcta: [answer].";
review header "Preguntas para repasar" / "Questions to review"; banner "¡Ya tienes energía!" / "Energy is back!";
Spanish `energy.emptyBody` unchanged, English "You regain 1 Energy every 30 minutes. Your progress is saved.";
rule "Cada respuesta usa 1 de energía; si fallas, usa 2. Las que falles vuelven al final." / "Each answer uses 1
Energy; a miss uses 2. Missed questions return at the end."; `state.040.firstTime` not changed. The tables below
are the proposal as sent.

### 2.1 Changed

| Key | Use | Current (es / en) | Proposed (es / en) | Why |
| --- | --- | --- | --- | --- |
| `scr012.incorrect` | Feedback heading after a miss | "No es la respuesta correcta. Veamos la idea clave." / "That’s not the right answer. Let’s look at the key idea." | **"No es la correcta"** / **"Not quite"** (alternatives: "Esa no es" / "That’s not it") | Two sentences down to one short line; "the key idea" pointed at an explanation that is now hidden. The correct answer follows on the next line |
| `a11y.resultCorrect` | Announced once after a correct answer | "Correcto. [explanation]" / "Correct. [explanation]" | **"Correcto."** / **"Correct."** | `DQ-DEC-020`: the hidden explanation is not announced |
| `a11y.resultIncorrect` | Announced once after a miss | "Respuesta no correcta. [explanation]" / "Not correct. [explanation]" | **"No es la correcta. Respuesta correcta: [answer]."** / **"Not quite. Correct answer: [answer]."** | Matches what is on screen; the correct answer is spoken, the explanation is not |
| `review.body` | Review introduction | "Vamos a volver a las preguntas que se te complicaron. Ya viste las respuestas; ahora toca reforzarlas." / "Let’s revisit the questions you missed. You’ve seen the answers—now let’s reinforce them." | **"Vamos con las que se te complicaron."** / **"Let’s go back to the ones you missed."** | One line under the title; removes the only em dash in the app's copy |
| `energy.refilledMessage` | Energy-back banner | "¡Tu energía volvió! Ya puedes continuar con tu lección." / "Energy’s back! You can continue your lesson." | **"¡Tu energía volvió!"** / **"Your energy is back!"** | The second sentence was wrong on a path whose lesson is finished (QA screenshot, 5:57 PM); the action button already says what to do |
| `energy.emptyBody` | Zero-energy state | "Recuperas 1 punto de energía cada 30 minutos. Tu progreso está guardado." / "You recover 1 energy every 30 minutes. Your progress is saved." | **"Recuperas 1 cada 30 minutos. Tu progreso está guardado."** / **"You get 1 back every 30 minutes. Your progress is saved."** | Shorter; the title and the ring already say it is energy |
| `scr010.rule` | Lesson start, before starting (`DQ-CAP-030` criterion 5) | "Cada respuesta usa 1 de energía y un error usa 1 más. Las preguntas que falles volverán al final." / "Each answer uses 1 energy, and a mistake uses 1 more. Questions you miss come back at the end." | **"Cada respuesta usa 1 de energía, y 2 si fallas. Lo que falles vuelve al final."** / **"Each answer uses 1 energy, or 2 if it’s wrong. Missed questions come back at the end."** | Same rule, fewer words; becomes one quiet line instead of a card |
| `state.040.firstTime` | Path lead for a new learner | "Tu camino empieza aquí. Da el primer paso con esta lección." / "Your path starts here. Take your first step with this lesson." | **"Tu camino empieza aquí."** / **"Your path starts here."** | The second sentence repeats what the highlighted lesson row shows |

### 2.2 New

| Key | Use | Proposed (es / en) | Notes |
| --- | --- | --- | --- |
| `feedback.details` | Visible label of the details control, both outcomes | **"¿Por qué?"** / **"Why?"** | Same label collapsed and expanded; the state is exposed as expanded/collapsed, not by changing the words |
| `feedback.detailsHint` | Accessibility hint of that control | **"Muestra u oculta la explicación"** / **"Shows or hides the explanation"** | — |
| `a11y.reviewProgress` | Accessible reading of the header during review, in place of `a11y.lessonProgress` | **"Repaso de las preguntas que fallaste"** / **"Reviewing the questions you missed"** | No count: the client must not compute the queue |

### 2.3 Unchanged but reused

| Key | Current (es / en) | New role |
| --- | --- | --- |
| `review.tag` | "Repaso" / "Review" | Also the header label that replaces "Pregunta n de N" during review |
| `scr011.reasked` | "Repasemos esta pregunta" / "Let’s review this one" | Still read with each returning prompt (`DQ-CAP-030` criterion 3); no longer drawn as a tag above the prompt |
| `energy.costA11y` | "Usaste [n] de energía. Te quedan [left]." / "You used [n] energy. [left] left." | Kept: the accessible equivalent of the chip changing, announced once after the result |
| `feedback.correctAnswer` | "Respuesta correcta: [answer]" / "Correct answer: [answer]" | Kept as the emphasised line after a miss |
| `scr012.correct`, `praise.*`, `review.title`, `review.start`, `energy.emptyTitle` | as in Copy Deck v1.1 | Kept |

### 2.4 Retired

| Key | Current (es / en) | Why |
| --- | --- | --- |
| `energy.cost` | "−[n] energía" / "−[n] Energy" | `DQ-DEC-019` (1): no separate visible energy cost |

### 2.5 Decisions in this checkpoint

1. Approve or edit each row in 2.1 and 2.2.
2. `scr012.incorrect`: pick "No es la correcta" / "Not quite", or the alternative "Esa no es" / "That’s not it".
3. `state.040.firstTime` is optional tightening; keep or drop.
