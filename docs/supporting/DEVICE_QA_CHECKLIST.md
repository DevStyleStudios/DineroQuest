# Device QA Checklist

**Status:** iPhone — **Part 9 (Polish Pass 01) run by the owner on 2026-10-02 against `80f8da4`** and recorded below as the owner reported it (`DQ-AI-021`; Part 9 evidence record after the step table). Parts 0–8 have no iPhone result recorded in this file; the owner's 2026-10-01 ratings of `9b1b79e` are recorded in `DQ-DEC-017`, not here. Android emulator (automated) — run `2026-09-30_10-59-12` at `0c72b71` recorded in its column, development evidence only (`DQ-AI-013`; full results in `E2E_ANDROID_EMULATOR_REPORT.md`). Re-run at `249b685` after the `DQ-DEC-009` colours and the 015 change (`DQ-AI-014`; `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-014.md`): every automated step passed again, and Part 6 is filled from that run. Re-run at `53cc818`/`7c10686` after the Step 7 lesson-flow changes (`DQ-AI-015`; `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-015.md`): every automated step passed, and Part 7 is filled from those runs. **`DQ-DEC-015` (energy, `DQ-AI-017`) rewrote steps 1.11 and 1.17–1.23 and 4.4–4.5, and added Part 8**; their emulator column is filled from the `DQ-AI-017` runs (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-017.md`).
**Scope:** Controlled Slice 01 only (`CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md` section 7, "Device/simulator evidence").
**Prepared by:** Claude Code, `DQ-AI-012` (Slice 01 Step 6). Claude Code wrote the script; it cannot run it or record a result (`11_TEST_STRATEGY.md` section 3.2 rule 6).

Before beta this checklist must also cover: clean install; auth; core lesson loop; offline/reconnect; keyboard; safe areas; small/large text; light/dark; reduced motion; VoiceOver/TalkBack; Spanish/English; rotation; and error/reconciliation states. The script below covers each of those for Slice 01.

## How to read this

- Run it in one sitting on the owner's **iPhone 13 Pro Max** (the physical device) and, alongside it, on an **Android emulator**. Each step has a blank result column per device. Write `pass`, `fail` (with one line on what you saw), `blocked`, or `not run`.
- **An emulator result is not device evidence.** `11_TEST_STRATEGY.md` section 2.1: "Simulator and emulator runs are useful for development and prove nothing for the record." The emulator column is labelled **Android emulator (automated)**; a physical Android phone is still required before any Device or Accessibility verification type can be claimed for Android (section 5.1).
- The **expected** column names the state from `04_SCREEN_STATE_MATRIX.md` that the step demonstrates. The quoted text is the current copy; Copy Deck v0.7 is still `DRAFT — NOT YET AUTHORITATIVE`, so wording that differs slightly is a copy question, not a failure.
- Rows marked **(human)** need a person listening or looking; automation cannot answer them.
- Stop and write `fail` the moment an expected result does not happen; then continue with the next step if the app still allows it.

## 1. Evidence record (`11_TEST_STRATEGY.md` section 3.1)

Fill one column per device before starting. An evidence record missing any field is not evidence.

| Field | iPhone 13 Pro Max | Android emulator (automated) |
| --- | --- | --- |
| Capability IDs covered | `DQ-CAP-001`–`005`, `011`–`018`, `020`–`022`, `026`, `030`, `032`–`037`, `039` (Slice 01 set) | same |
| Acceptance criterion reference | Steps below, by number | same |
| Verification type | Device; Accessibility; Localization | Development only — not device evidence |
| Commit SHA (`git rev-parse --short HEAD`) | | `0c72b71` |
| Build identifier and EAS profile | Expo Go + Metro dev server; no EAS profile | same |
| Environment | development — local Supabase (`127.0.0.1:54321` on the PC, LAN address on devices) | same |
| Platform and OS version | iOS | Android 17 / API 37 |
| Physical device model | iPhone 13 Pro Max | none — emulator AVD `Pixel_8`, density 420 |
| Account state | new (A, B) and existing (owner's account) | new scratch accounts per condition, deleted after the run |
| Language | Spanish and English | Spanish and English |
| Date | | 2026-09-30 |
| Result (overall) | | every automated step passed; see the column below |
| Recorded by (named human) | | Claude Code run — not a named human |

## 2. Setup on the PC (about 5 minutes)

| # | Do this | Expect |
| --- | --- | --- |
| S1 | Open Docker Desktop and wait for "Engine running". | Docker is running. |
| S2 | In a terminal at `B:\Projects\DineroQuest`: `npx supabase status` | It prints an API URL of `http://127.0.0.1:54321`. **Never run `supabase db reset`** — it deletes the owner's local account. If it says the stack is stopped: `npx supabase start`. |
| S3 | `git log --oneline -1` | Write the hash in the evidence record. |
| S4 | Check `.env`: `EXPO_PUBLIC_SUPABASE_URL` uses the PC's LAN address (for example `http://192.168.1.185:54321`), not `127.0.0.1`. | A phone on the same Wi-Fi can reach it. |
| S5 | `npx expo start --clear` | Metro shows a QR code and an `exp://` URL. Leave this running. |
| S6 | Emulator: start the Android emulator, then press `a` in the Metro terminal. | Expo Go opens the project on the emulator. |

Scratch accounts for this run (use these exact patterns so they can be found and deleted afterwards; any password of 8+ characters):

- **A** (Spanish): `qa-ios-es@example.test` — **B** (English): `qa-ios-en@example.test`
- Emulator: `qa-emu-es@example.test`, `qa-emu-en@example.test`

## 3. Setup on the iPhone (about 5 minutes)

| # | Do this | Expect |
| --- | --- | --- |
| P1 | Settings › Accessibility › Accessibility Shortcut › tick **VoiceOver** only. | Triple-clicking the side button turns VoiceOver on/off. |
| P2 | Settings › Accessibility › Display & Text Size › Larger Text: note the current slider position. Leave **Larger Accessibility Sizes** off for now. | Default text size for Part 1. |
| P3 | Settings › Display & Brightness: **Light**. | Light appearance for Part 1. |
| P4 | Settings › Accessibility › Motion › **Reduce Motion** off. | Default motion for Part 1. |
| P5 | iPhone and PC on the same Wi-Fi. Expo Go installed. | — |

## 4. The script

### Part 0 — Existing account, restoration (5 minutes, iPhone only)

The iPhone already holds the owner's session from earlier steps.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 0.1 | Force-quit Expo Go. Open it and scan the QR code. | "Bienvenido a DineroQuest" with a loading line only; **no name, no progress** at any moment (`DQ-STATE-001`, `002`, `128`). Then the learning path. | | n/a |
| 0.2 | Look at the path. | Your earlier progress is shown as the server recorded it (for example "Completada" if you completed the lesson) (`DQ-STATE-023`). | | n/a |

### Part 1 — Spanish, new account A, default settings (25 minutes)

Start fresh: delete Expo Go from the iPhone (press and hold › Remove App › Delete App), reinstall it from the App Store, and scan the QR code. Slice 01 has no sign-out control, so this is how a fresh device is simulated; your own account is untouched on the server. On the emulator: `adb shell pm clear host.exp.exponent`, then reopen the project.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 1.1 | Open the project. | Neutral startup, then "Elige tu idioma" with **Español** selected (`DQ-CAP-001` criterion 2). | | pass — flow 01 (es, en) |
| 1.2 | Tap **English**. | The screen switches to English; it does **not** move on (`DQ-STATE-007`, `DQ-CAP-001` criterion 3). | | pass — flow 01 (es, en) |
| 1.3 | Tap **Español**, then **Continuar**. | Onboarding: "Entiende el dinero en Estados Unidos, paso a paso." and the line "No damos consejos financieros personalizados." (`DQ-STATE-022`, `143`). | | pass — flow 01 (es, en) |
| 1.4 | Double-tap **Continuar** quickly. | One move to "Empecemos" — never two screens (`DQ-STATE-006`). | | not automated |
| 1.5 | On "Empecemos", tap **Crear cuenta**. | "Crea tu cuenta"; no error shown yet (`DQ-STATE-042`). The **Crear cuenta** button is unavailable and the line under it reads "Completa los campos obligatorios para continuar." (`DQ-STATE-059`). | | pass — flow 02, all 6 conditions |
| 1.6 | Tap **Nombre**. | The keyboard opens; the field, its label, and the **Crear cuenta** button stay visible (`DQ-STATE-060`). | | not automated (keyboard) |
| 1.7 | Type `Ana QA`, tap return; the cursor moves to **Correo electrónico**. Type `no-es-correo`, return; type `corta` in **Contraseña**. Tick the consent row. Tap **Crear cuenta**. | Messages appear under the email ("Escribe un correo electrónico válido.") and password ("Usa al menos 8 caracteres.") fields, each with a "!" mark and a thicker border — readable without colour (`DQ-STATE-056`, `191`). | | pass — flow 02, all 6 conditions |
| 1.8 | Fix: email `qa-ios-es@example.test`, password `qa-password-1`. Tap **Crear cuenta**. | The button shows "Enviando…" and cannot be pressed again (`DQ-STATE-005`, `006`); then the learning path. **Watch (open since `DQ-AI-013`):** if the form stays on screen after a successful registration, or an "already exists" message appears afterwards, note the time and what was on screen. | | pass — flow 02, all 6 conditions |
| 1.9 | Look at the path. | "Tu camino de aprendizaje", unit "Presupuesto", lesson "Presupuesto: por dónde empezar" marked **Siguiente paso** with "→", and "Tu camino empieza aquí. Da el primer paso con esta lección." (`DQ-STATE-040`, `027`). | | pass — flow 02, all 6 conditions |
| 1.10 | Tap **Actualizar**. | "Actualizando…" appears, then "Tu camino está al día." (`DQ-STATE-004`, `118`). | | not automated |
| 1.11 | Tap the lesson. | Lesson start: title, description, "Unos 5 minutos · 3 preguntas", the energy meter (25), and the rule "Cada respuesta usa 1 de energía y un error usa 1 más. Las preguntas que falles volverán al final." (`DQ-STATE-022`, `195`; `DQ-DEC-015`). | | pass — flow 05, all 6 conditions (rule text and meter asserted; the number not asserted) (`DQ-AI-017`) |
| 1.12 | Tap **Volver**, then open the lesson again. | Back to the path with no confirmation (nothing answered); the lesson opens again. | | not automated |
| 1.13 | Tap **Comenzar lección**. | A ✕ at the top left, an empty progress bar with "Pregunta 1 de 3" under it, the question, four options, none selected. **Revisar respuesta** is unavailable and the line under it reads "Elige una respuesta para revisarla." (`DQ-STATE-043`, `059`, `166`). | | pass — flow 04, all 6 conditions (reason text asserted) |
| 1.14 | Tap **Ingreso** (a wrong answer). | The row shows a filled mark and thicker border; "Respuesta seleccionada: Ingreso" appears. **Nothing is sent** — no result yet (`DQ-STATE-026`). | | pass — every answer step asserts no result before the check |
| 1.15 | Tap the **✕** (top left). | "¿Salir de la lección?" dialog: **Seguir en la lección** first, as the main green button, and **Salir de la lección** below it with a red outline (`DQ-STATE-176`, `DQ-DEC-012`). Tap **Seguir en la lección**: you are back on the question with **Ingreso** still selected. | | pass — flow 06, all 6 conditions |
| 1.16 | Tap **Revisar respuesta**. | A panel at the bottom with "✗ No es la respuesta correcta. Veamos la idea clave." and **Continuar** always in view; the explanation appears under the options and the screen scrolls to it — text and mark, not only colour (`DQ-STATE-156`, `191`). **Ingreso** is marked ✗ and **Gasto fijo** ✓ as the correct answer (VoiceOver: "Gasto fijo. Respuesta correcta"); no option can be changed; a light "warning" vibration may be felt. | | pass — flow 05, all 6 conditions |
| 1.17 | Tap **Continuar**. | The lesson goes on: "Pregunta 2 de 3", nothing selected, the progress bar still empty (question 1 is not yet answered correctly), energy 23 — 1 for the answer and 1 more for the mistake. No "attempt ended" screen and no retry (`DQ-DEC-015`). | | pass — flow 05, all 6 conditions ("2 de 3", nothing selected, no re-ask or out-of-energy notice; the energy number not asserted) (`DQ-AI-017`) |
| 1.18 | Choose **Ahorro y pago de deudas**, tap **Revisar respuesta**. | "¡Correcto!" with "✓" (`DQ-STATE-155`); the progress bar fills a third; energy 22; a light "success" vibration may be felt. | | pass — flow 10 (core conditions) and flow 08 (baselines) answer question 2 correctly (`DQ-AI-017`) |
| 1.19 | Tap **Continuar**, then the **✕**, then **Salir de la lección** in the dialog. | Back on the path, energy 22. Nothing you submitted is lost. | | pass — flow 06, all 6 conditions (exit after question 1 and resume); the energy number not asserted (`DQ-AI-017`) |
| 1.20 | Open the lesson, tap **Comenzar lección**. | "Continúas donde te quedaste. Tus respuestas enviadas se guardaron." and "Pregunta 3 de 3" (`DQ-STATE-167`). | | pass — flows 06 and 10, all 6 conditions ("Continúas donde te quedaste") (`DQ-AI-017`) |
| 1.21 | Choose **Revisar tus gastos variables…**, **Revisar respuesta**, then **Continuar**. | "¡Correcto!", then question 1 again with "Repasemos esta pregunta" above it and "Pregunta 1 de 3" (`DQ-STATE-198`) — it comes back because it was missed. | | pass — flow 10, all 6 conditions (the review marker asserted) (`DQ-AI-017`) |
| 1.22 | Choose **Gasto fijo**, tap **Revisar respuesta**. | "¡Correcto!"; **Gasto fijo** marked ✓; the progress bar is full; energy 20. | | pass — flow 10, all 6 conditions (`DQ-AI-017`) |
| 1.23 | Tap **Continuar**. | "¡Lección completada!" with a static "✓", "Respondiste correctamente todas las preguntas." — no confetti or animation (`DQ-STATE-160`); one "success" vibration may be felt. | | pass — flow 10, all 6 conditions (`DQ-AI-017`) |
| 1.24 | Tap **Ver mi siguiente lección**. | The path, with the lesson **Completada** and "✓", and "¡Completaste todas las lecciones disponibles por ahora!" (`DQ-STATE-025`). "Tu camino se actualizó con tu progreso más reciente." may appear (`DQ-STATE-117`). | | pass — flow 04, all 6 conditions ("Completada" and all-complete; the 117 line not asserted) |
| 1.25 | Force-quit Expo Go and reopen the project. | Neutral startup, then the path still shows **Completada** (`DQ-CAP-021`, restoration). | | pass — flow 04, all 6 conditions |

### Part 2 — Offline and uncertain outcome (15 minutes)

Use Control Center › Airplane Mode on the iPhone (Wi-Fi off too). The app is already loaded, so it keeps running; Expo Go may show its own "disconnected" notice — ignore it. Emulator: `adb shell svc wifi disable; adb shell svc data disable`.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 2.1 | On the path, turn Airplane Mode **on**. | "Sin conexión. Estás viendo tu progreso guardado más reciente. Necesitas conexión para empezar una lección." Progress still shown; **Actualizar** is gone (`DQ-STATE-106`). | | pass — flow 07, all 6 conditions |
| 2.2 | Open the lesson. | "Necesitas conexión para empezar o terminar una lección." with **Intentar de nuevo** and **Volver**; there is no **Comenzar lección** control, and nothing starts (`DQ-STATE-108`). Lesson text is always re-read from the server, so it is not shown offline. | | pass — flow 07, all 6 conditions |
| 2.3 | Turn Airplane Mode **off**, go back to the path. | "Volviste a tener conexión. Estamos actualizando tu progreso…" briefly, then the offline notice is gone (`DQ-STATE-109`). | | pass — flow 07, all 6 conditions (offline notice clears, Refresh returns; the 109 line not asserted) |
| 2.4 | Start the lesson again (**Intentar de nuevo** or **Comenzar lección**). Choose any option. Turn Airplane Mode **on**. | **Revisar respuesta** is unavailable and "Necesitas conexión para continuar. No se envió ningún cambio." is shown (`DQ-STATE-107`). Tap it anyway: nothing happens. | | pass — flow 07, all 6 conditions |
| 2.5 | Turn Airplane Mode **off**. Tap **Revisar respuesta**, and **immediately** turn Airplane Mode **on**. | If the reply was lost: "Estamos verificando lo que pasó. No intentes enviarlo de nuevo todavía." and only **Comprobar de nuevo** — never a resend (`DQ-STATE-072`). If the result arrived first, write `not run (reply arrived)`; it cannot be forced by hand. | | pass — flow 08 (es, en), induced by pausing the local API gateway rather than airplane mode |
| 2.6 | Turn Airplane Mode **off**; tap **Comprobar de nuevo**. | The recorded result is shown once, with "Esta respuesta ya estaba registrada. Te mostramos el resultado guardado." if applicable (`DQ-STATE-073`, `074`). No duplicate answer. | | pass — flow 08 (es, en): the app's own check proved "not recorded"; a deliberate resend was recorded once (database 2 → 3 answers, 0 duplicates) |
| 2.7 | Account entry offline: this needs the signed-out state, so run it in Part 4 (step 4.2). | — | | |

### Part 3 — Accessibility settings (35 minutes, account A, Spanish)

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 3.1 | Settings › Display & Brightness › **Dark**. Return to the app. | Every surface is dark, with no white flash when moving between screens; text is readable (`DQ-STATE-192`). | | pass — dark: flows 02, 04–07 and the 16-screen tour (colours not judged) |
| 3.2 | Settings › Accessibility › Display & Text Size › Larger Text › turn **Larger Accessibility Sizes** on and drag to the **largest** size. Return to the app. | (`DQ-STATE-187`, `188`) — check the next steps at this size. | | applied — `font_scale 2.0` |
| 3.3 | On the path, scroll the whole list. | No text cut off or overlapping; every lesson row and **Actualizar** reachable. | | pass — tour at 2.0: no target, label, or clipping finding |
| 3.4 | Open the lesson and start it. On the question screen, scroll top to bottom. | Question, every option, and **Revisar respuesta** reachable; the ✕, the progress bar, and the answer panel may move into the scrolling area at this size — that is intended (`DQ-DEC-010`). Nothing clipped. | | pass — flows 02, 04–07 at 2.0 (chrome joins the scroll content, as designed) |
| 3.5 | Answer (any), read the feedback, continue to the end or to "Este intento terminó". | The explanation is complete; every button reachable. | | pass — flows 04–05 at 2.0 |
| 3.6 | Tap **Salir de la lección** on a question. | The whole dialog (title, text, both buttons) is readable by scrolling if needed. | | pass — tour step 11 at 2.0 |
| 3.7 | Settings › Accessibility › Motion › **Reduce Motion** on. Move between path, lesson start, question, and back. | Screens change without sliding; nothing is lost and nothing waits for an animation (`DQ-STATE-190`). | | pass — flows and tour with animation scales 0 (absence of motion not measured) |
| 3.8 | Return Larger Text to its default. Keep Dark. Triple-click the side button: **VoiceOver on**. | — | | n/a (human) |
| 3.9 | **(human)** Force-quit and reopen the app. Swipe right through the path. | VoiceOver speaks the title as a heading; each lesson as "título. estado" (for example "Presupuesto: por dónde empezar. Completada"), then "Abre la lección" (`DQ-STATE-185`). No name spoken before the path appears (`DQ-STATE-128`). | | n/a (human) |
| 3.10 | **(human)** Open the lesson; start it. | Focus lands on the lesson title when it loads, then on the question when it opens. | | n/a (human) |
| 3.11 | **(human)** Swipe through the options; double-tap one. | Each option is read as a radio button with "seleccionado/no seleccionado"; the chosen one is read as selected. **Revisar respuesta** is read as unavailable with "Elige una respuesta para revisarla." before choosing. | | n/a (human) |
| 3.12 | **(human)** Double-tap **Revisar respuesta**. | The result and explanation are spoken ("Correcto. …" or "Respuesta no correcta. …") and focus moves to the result heading (`DQ-STATE-186`). | | n/a (human) |
| 3.13 | **(human)** Double-tap **Continuar** (not the last question). | Focus moves to the **next question's text** (`DQ-FLOW-011`). | | n/a (human) |
| 3.14 | **(human)** Trigger "Este intento terminó" (answer wrong). | "Este intento terminó. …" and the score are spoken; focus is on the title. | | n/a (human) |
| 3.15 | **(human)** Complete the lesson (Part 1 answers). | "Lección completada." is spoken; focus is on the title. | | n/a (human) |
| 3.16 | **(human)** On a question, double-tap the ✕ (VoiceOver reads it as "Salir de la lección, botón"). | Focus goes to "¿Salir de la lección?"; the question behind cannot be reached; the two-finger scrub gesture keeps you in the lesson (cancel). | | n/a (human) |
| 3.17 | Triple-click: VoiceOver **off**. Reduce Motion **off**. Light appearance. | Settings restored. | | restored by the runner |

### Part 4 — English, new account B, and signed-out states (20 minutes)

Delete and reinstall Expo Go again (emulator: `adb shell pm clear host.exp.exponent`), then open the project.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 4.1 | Tap **English**, **Continue**, **Continue**. | "Let’s get started" with **Create account** and **Sign in**, all in English, no Spanish left on screen (`DQ-STATE-007`, `020`). | | pass — flow 01 (en) |
| 4.2 | Turn Airplane Mode **on**. | "You need a connection to create an account or sign in." Both buttons are unavailable, with that reason (`DQ-STATE-105`). Turn Airplane Mode **off**: both are available again. | | pass — flow 07, all 6 conditions |
| 4.3 | Tap **Create account**. Fill Name `Ben QA`, Email `qa-ios-en@example.test`, Password `qa-password-2`, choose **English** under "App language", tick consent. Tap **Create account**. | The English learning path, "Your path starts here. Take your first step with this lesson." — **none of account A's progress** (`DQ-STATE-040`, `128`). | | pass — flow 02 (en) |
| 4.4 | Open the lesson, **Start lesson**, answer **Fixed expense**, **Check answer**, **Continue**, then choose a wrong answer, **Check answer**, **Continue**. | "That’s right!", then "That’s not the right answer. Let’s look at the key idea." with the correct option marked, then "Question 3 of 3" with nothing selected — the lesson goes on (`DQ-STATE-155`, `156`; `DQ-DEC-015`). | | partly — flow 05 (en): a wrong answer continues to the next question; this exact order not run (`DQ-AI-017`) |
| 4.5 | Tap the **✕**, then **Leave lesson**. | The path: the lesson is **not** completed and is still "Next step"; energy shows 22. | | pass — flow 09 (es, en): B not completed (`DQ-AI-017`) |
| 4.6 | Delete and reinstall Expo Go; choose **English**; **Sign in** with account A (`qa-ios-es@example.test`). | The app switches to account A's language (Spanish) and shows A's path with the lesson **Completada** — B's attempt is not shown (`DQ-CAP-001` criterion 4, `DQ-STATE-128`). | | pass — flows 03 and 09 (the language switch itself not asserted) |
| 4.7 | Sign in with a wrong password (reinstall first if already signed in). | "No pudimos iniciar tu sesión con esos datos. Revísalos e inténtalo otra vez." — neither field is blamed; the password is cleared, the email kept (`DQ-STATE-071`). | | not automated |

### Part 5 — Layout and system (5 minutes)

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 5.1 | On every screen visited, check the top and bottom edges. | No button under the notch/Dynamic Island, home indicator, or keyboard (`DQ-STATE-193`, `09` section 4). | | not automated (screenshots in the evidence folder) |
| 5.2 | Rotate the phone on the path and on a question. | The app stays in portrait and does not crash (`app.config.ts` orientation: portrait). | | not automated |
| 5.3 | Android only: press the system Back button on a question after selecting an option. | The "¿Salir de la lección?" dialog, same as the on-screen control (`06` section 6.2 rule 9). | n/a | not automated |

### Part 6 — Colours changed by `DQ-DEC-009` (5 minutes, light appearance, iPhone)

Light appearance only; dark values did not change. These are judgements by eye: the ratios are already enforced by `tests/unit/contrast.test.ts`, and the emulator run confirms the new values are drawn, so what is asked here is whether they look right on the phone.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 6.1 | Look at any primary button (**Continuar**, **Comenzar lección**, **Revisar respuesta**). | A deeper green (`#0E8760`) with a crisp white label, easy to read in daylight. | | drawn at `#0E8760` on every screen with an enabled primary button; `#1E8F67` absent there (pixel census, 4 light conditions) |
| 6.2 | On "Crea tu cuenta" and on a question, look at unfocused text fields and unselected options. | Each boundary is clearly visible as a mid-grey line (`#948F88`), not faint. The lines under the lesson header, above the footer, and around the exit dialog are lighter (`color.border.divider`, `DQ-DEC-014`); note if any control looks hard to find. | | drawn at `#948F88`; `#E5E0D8` absent on every screen (pixel census, 4 light conditions); looks not judged |
| 6.3 | If step 2.5 produced the uncertain message, look at its border. | A darker amber (`#BC8600`), still reading as "caution", not brown. Write `not run` if 2.5 did not produce it. | | drawn at `#BC8600` (9 520 px), `#EAB308` absent — flow 08 (es, en) |
| 6.4 | Compare the "¡Correcto!" border and the completion "✓" with the primary buttons. | Since `DQ-DEC-014` they are the same green as the buttons (`#0E8760`). In dark appearance, unselected boundaries are a lighter grey (`#6F6C65`) and easy to see. | | `#1E8F67` found only on the correct-result and completion screens, as expected; difference not judged |

### Part 7 — Step 7 lesson-flow changes (`DQ-DEC-012`, 10 minutes, iPhone)

Judgements a person makes: the behaviour itself is covered by automated tests and the emulator run.

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 7.1 | On a question, answer and check. | The result panel rises from the bottom quickly and smoothly and the screen scrolls to the explanation; **Continuar** stays in view and can be tapped at once. | | pass — panel with result and **Continuar** asserted visible, options locked (flow 05, all 6 conditions); the motion itself not judged |
| 7.2 | Settings › Accessibility › Motion › **Reduce Motion** on; answer and continue. | No sliding: the panel and the next question simply appear. Turn it off after. | | pass — flows and tour with animation scales 0; a component test asserts nothing animates under reduced motion; appearance not judged |
| 7.3 | Answer one right and one wrong (Part 1). | A light, distinct vibration for each; the wrong one feels gentle, not like an alarm. With System Haptics off (Settings › Sounds & Haptics), none. | | not automated (haptics) |
| 7.4 | Look at the question header. | The ✕ is easy to hit; the progress bar reads as progress; nothing overlaps at your usual text size. | | pass — tour step 09 in all 6 conditions: ✕ labelled, at least 48 dp, no clipping suspect |
| 7.5 | **(human)** VoiceOver on: answer a question. | The result and explanation are spoken **once**, then focus is on the result heading, then **Continuar**. | | n/a (human) |

### Part 8 — Energy (`DQ-DEC-015`, 15 minutes, iPhone)

Setup E1 — on the PC, with account A signed in on the phone, run (one line; it sets only that account's energy to 0, with the next unit due in about two minutes):

```text
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 0, now() - interval '28 minutes' from auth.users where email = 'qa-ios-es@example.test' on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at"
```

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 8.1 | **(human)** VoiceOver on, before E1: swipe to the energy meter on the path, the lesson start, and a question. | Read as "Energía: [n] de 25"; the symbol itself is not read (`DQ-STATE-195`). | | n/a (human) |
| 8.2 | Run E1, pull to refresh the path. | "Te quedaste sin energía", "La energía se recarga sola: 1 cada 30 minutos.", "Siguiente energía en 2 min" (or 1) — calm, no red, no alarm (`DQ-STATE-196`). | | pass — flow 11, all 6 conditions (notice and minutes line asserted) (`DQ-AI-017`) |
| 8.3 | Open the lesson, tap **Comenzar lección**. | No question opens; **Comenzar lección** becomes unavailable with the reason "Te quedaste sin energía"; the notice and minutes stay. | | pass — flow 11, all 6 conditions (`DQ-AI-017`) |
| 8.4 | Wait on that screen (about 2 minutes). | Without touching anything: "Ya tienes energía. Puedes continuar." and **Comenzar lección** works again (`DQ-STATE-197`). | | pass — flow 11, all 6 conditions (refill by server time within 4 minutes) (`DQ-AI-017`) |
| 8.5 | Run E1 again while a question is open with an answer selected, then tap **Revisar respuesta**. | Nothing is sent; the selection stays; the out-of-energy notice appears on the question. After the refill, **Revisar respuesta** sends the same answer. | | not automated |
| 8.6 | **(human)** VoiceOver on during 8.2–8.4. | The notice is read once; the minutes are not announced again every minute; "Ya tienes energía" is read when it appears. | | n/a (human) |
| 8.7 | **(human)** Judge the whole. | Running out reads as information, not punishment; nothing urges you to come back or to pay. Note anything that feels like pressure. | | n/a (human) |

### Part 9 — Polish Pass 01 (`DQ-DEC-018`, 30 minutes, iPhone)

Gates B (real device) and C (experiential) of `11_TEST_STRATEGY.md` section 11.2. Use a new account C
(`qa-ios-polish@example.test`, Spanish) so energy starts at 25. Settings › Sounds & Haptics › **System
Haptics on** unless a step says otherwise. Two setup commands, run on the PC in a second terminal:

```text
P1 (energy 6, so the next answer crosses into low):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 6, now() from auth.users where email = 'qa-ios-polish@example.test' on conflict (user_id) do update set balance = 6, computed_at = excluded.computed_at"

P2 (energy 0, next unit in about 2 minutes):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 0, now() - interval '28 minutes' from auth.users where email = 'qa-ios-polish@example.test' on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at"
```

| # | Do this | Expected (state) | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 9.1 | Register account C; look at the path and the lesson start. | An amber energy chip with the symbol and **25** in bold, easy to find at a glance (`DQ-STATE-195`). | pass — fresh registration of `qa-ios-polish@example.test` completed; no unresolved reconciliation state | pass — flows 05, 11 (chip present), `DQ-AI-020` run; legibility not judged |
| 9.2 | Tap the chip. | "Cómo funciona la energía": your balance and four short rules; **Entendido** closes it. | pass with polish issues — chip and explainer work. (1) While the sheet enters, a hard horizontal edge where the darkened background begins moves up with the sheet (owner video, Drive `QA`). (2) Owner decision: no separate visible energy cost ("−2 energía" / "−2 Energy") after an answer; the chip's balance is enough. (3) The chip should stay anchored top right; just before the lesson starts it shifts down because other header text crowds it | not automated |
| 9.3 | Start the lesson; tap an option, then another. | A light tap on each selection; the row presses down into its edge and stays raised-looking when selected. | pass | not automated (haptics, feel) |
| 9.4 | Choose a **wrong** answer and tap **Revisar respuesta**. | A strong error vibration; a red sheet rises with a ✕ disc, "No es la respuesta correcta…", "Respuesta correcta: …", "−2 energía", and a red **Continuar**; the chosen option shakes once and turns red, the right one green with ✓; the chip counts 25 → 23 with "−2" rising into it, and a second, lighter tap a quarter-second after the first. | pass with product change request — works; too much text. Owner direction: say clearly it is wrong, show the correct answer at once, do not show the explanation paragraph by default, and offer a clear details control that reveals it; keep the explanation content | pass — flow 05 (heading, explanation, locked options); the correct-answer line and "−2 energía" appear in screenshot 05-1 but are not asserted; motion and haptics not judged |
| 9.5 | Continue; answer the next two **correctly**. | A green sheet each time with a ✓ disc and a different praise line ("¡Exacto!", "¡Muy bien!"); the chip drops by 1 each time; the progress bar fills. | pass with product change request — works. Owner direction: keep the positive feedback short, no explanation paragraph by default, a clear details control for the explanation | pass — flow 10 (any approved praise line) |
| 9.6 | Continue after the third question. | "Hora de repasar" card in blue, then the missed question with a blue **Repaso** tag; the progress bar shows a blue review segment. Nothing looks like a repeat or a glitch. | pass with polish issue — review works, but "Pregunta 1 de 3" / "Question 1 of 3" restarts during review and makes the flow feel reset or glitched; remove the ordinary counter during review and give review its own presentation | pass — flow 10 and tour 15–16 (card, title, tag); the blue progress segment is not asserted |
| 9.7 | Answer it correctly, then **Continuar**. | "¡Ahora sí!", then "¡Lección completada!" with the round mark scaling in and a success vibration. | pass | pass — flow 10 (completion); feel not judged |
| 9.8 | Run P1; open the lesson again and answer once. | The chip turns orange with **Poca energía** when it reaches 5 or less; a warning vibration once; VoiceOver (if on) says "Te queda poca energía…" once. | pass — set up at 6; crossed into the ≤ 5 state: low treatment, orange, "Poca energía" shown. The post-answer balance was not reported | not automated (crossing) |
| 9.9 | Run P2; pull to refresh the path; open the lesson. | The path and the lesson show "Tu energía se está recargando" with the ring nearly full and "Siguiente energía en 2 min" — a calm, intentional state, not an error. | pass | pass — flow 11 (path and lesson, minutes caption); the ring is not asserted |
| 9.10 | Wait on the lesson start (about 2 minutes). | The ring completes; the chip shows **1**; a green "¡Tu energía volvió!…" banner and a success vibration; **Comenzar lección** works. | pass | pass — flow 11 (banner text, start enabled) |
| 9.11 | Settings › Accessibility › Motion › **Reduce Motion** on; repeat 9.4–9.6. | Nothing slides, shakes, pops, or counts; the same information appears at once; haptics still play. | pass | pass — reduced-motion condition (animation scales 0): 7/7 flows, tour 18/18; that nothing moves is not judged |
| 9.12 | **(human)** VoiceOver on: 9.4, 9.6, 9.9. | The result and explanation, then "Usaste 2 de energía. Te quedan 23." — each once, the second not cutting off the first; the review card read once; the zero state's title and body once, the minutes in full words, not re-read every minute. | pass — scope: this step only (VoiceOver on the Polish Pass 01 surfaces of 9.4, 9.6, 9.9), run separately from the baseline pass; language not stated. Not an app-wide VoiceOver verification | n/a (human) |
| 9.13 | English (account B or a new English account): 9.4–9.7. | "Correct answer: …", "−2 Energy", "Time to review", "Review", "Got it this time!" — nothing truncated. | pass — for the tested flow; no Spanish leakage. Owner copy direction: no em dashes in learner-facing copy; no verbose or AI-sounding phrasing; concise, intentional consumer-app copy. (The owner did not name the account; the local database shows `qa-ios-polish-eng@example.test` registered 2026-10-02 22:48 UTC.) | pass — baseline English: 11/11 flows, tour 18/18 |
| 9.14 | Dark appearance and the largest text size: 9.4, 9.6, 9.9. | Every state still distinct; nothing clipped; **Continuar** reachable. | pass with observation — at first the layout appeared to clip, then adjusted (owner screenshot, Drive `QA`, 5:57 PM: path title, all-complete notice, and Refresh cut off). Recorded as an observation to watch for delayed layout; not a defect unless reproduced | pass — dark, largest text, dark + largest: 7/7 flows and tour 18/18 each; no clipping suspect |

**Part 9 evidence record — iPhone (`11_TEST_STRATEGY.md` section 3.1).** The results above are the owner's, as
reported in the owner's directive of 2026-10-02 and transcribed by Claude Code (`DQ-AI-021`); Claude Code ran
nothing on the device and records no verification of its own (section 3.2 rule 6).

| Field | Value |
| --- | --- |
| Capability IDs covered | Polish Pass 01 surfaces of `DQ-CAP-016`–`018`, `020`, `026`, `027`, `030`, `035`–`037` (steps 9.1–9.14) |
| Acceptance criterion reference | Steps 9.1–9.14; `POLISH_PASS_01_PROPOSAL.md` section 5, gate B |
| Verification type | Device; Accessibility (step 9.12 scope only); Localization (step 9.13, tested flow only) |
| Commit SHA | Effective `80f8da4`, as stated by the owner. At the time, `HEAD` was `58c2707` with uncommitted changes that return `src/hooks/useEnergy.ts` to its `80f8da4` content; the app code then differed from `80f8da4` only by the unused `AnswerResult.tsx` being absent (`DQ-AI-021`) |
| Build identifier and EAS profile | Expo Go development session via Metro; no EAS build (owner, `DQ-DEC-020`). Expo Go version: not stated |
| Environment | development — local Supabase (the account is in the local database: registered 2026-10-02 22:08:46 UTC) |
| Platform and OS version | iOS 26.6.1 |
| Physical device model | iPhone 13 Pro Max |
| Account state | new: `qa-ios-polish@example.test` (Spanish); English parity on a separate account (see 9.13) |
| Language | Spanish (primary); English parity tested separately |
| Settings | Light; text size at the slider midpoint; Reduce Motion off for the baseline; System Haptics on; VoiceOver, English, dark + largest text each tested separately |
| Date | 2026-10-02 |
| Result (overall) | Gate B **PASS** for Polish Pass 01 within the scope above, with polish findings (9.2, 9.6), product change requests (9.4, 9.5), a copy-style direction (9.13), and an observation (9.14) |
| Recorded by (named human) | Hector Davila (Product Owner) — results as reported; transcription by Claude Code |
| Not covered | The post-QA fixes `cb15a3e`, `badf9f8`, `58c2707` (`DQ-DEC-020`). Gate B does not extend to them until the targeted recheck in `POLISH_PASS_02_CHECKPOINTS.md` section 1 is run on the iPhone. |

**Experiential QA (gate C) — the owner's ratings, in the owner's words.** Targets from `DQ-DEC-017`.

| Dimension | Before (`9b1b79e`) | Target | After (`80f8da4`, 2026-10-02) | Notes |
| --- | --- | --- | --- | --- |
| Energy visibility and readability | 3/10 | ≥ 8 | **7/10** | below target |
| Immediacy and clarity of losing energy | 3/10 | ≥ 8 | **7/10** | below target |
| Wrong-answer feedback | 7/10 | ≥ 8 | **6/10** | below target; "too much text" (9.4) |
| Transition to a re-queued question | 5/10 | ≥ 8 | **6/10** | below target; counter restarts (9.6) |
| Zero-energy experience | 6/10 | ≥ 8 | **8/10** | meets target |
| Countdown freshness | PASS | PASS | not re-rated | 9.9–9.10 passed |
| Background → foreground refresh | PASS | PASS | not re-rated | — |
| Overall: still "prototype-y"? | "strongly prototype-like" | no | "Still prototype-y, but materially more polished than before." | — |

**Gate C: NOT PASSED** — four of five dimensions are below 8. Polish Pass 01 is not experientially complete
(`11_TEST_STRATEGY.md` section 11.2: a failed C returns the change to work). Proposed follow-up:
`POLISH_PASS_02_PROPOSAL.md`.

### Part 10 — Polish Pass 02 and the post-QA energy fixes (`DQ-DEC-020`, about 35 minutes, iPhone)

The minimum targeted run: gate B for Polish Pass 02, the recheck that lets gate B cover the retained fixes
`58c2707` and `cb15a3e` (`POLISH_PASS_02_CHECKPOINTS.md` section 1; `badf9f8` has no runtime change), and gate C.
It replaces nothing in Part 9, which stays the record for `80f8da4`. Use new accounts so the lesson has questions
left: **D** `qa-ios-pp02@example.test` (Spanish) for 10.1–10.10, then **E** `qa-ios-pp02-en@example.test` (English)
for 10.11–10.14. System Haptics on, light, midpoint text, Reduce Motion off, unless a step says otherwise.

```text
R-zero (account D, energy 0, next unit in about 30 minutes, so no automatic refill interferes):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 0, now() from auth.users where email = 'qa-ios-pp02@example.test' on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at"

R-three (account D, energy 3 at once: a refill of more than one unit):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 3, now() from auth.users where email = 'qa-ios-pp02@example.test' on conflict (user_id) do update set balance = 3, computed_at = excluded.computed_at"
```

| # | Do this | Expected | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 10.1 | Register D. On the path, tap the energy chip; then **Entendido**. | The chip is top right, alone in the top bar; the title is on its own line below. The whole screen dims evenly as the sheet rises: **no hard edge moves up with it** (9.2). Closing reverses it the same way. | pass — the full-screen scrim dims evenly; no moving hard edge; sheet motion clean; Entendido closes cleanly. Finding: the progress bar looks thicker/larger than before (possible visual regression; cause to be determined, not fixed yet) | not automated (the chip is not tapped in E2E); a component test asserts the scrim only fades and never moves |
| 10.2 | Open the lesson, then **Comenzar lección**. Watch the chip. | The chip stays in exactly the same place on the path, the lesson start, and the question. The rule on the lesson start is a single quiet line, not a card. | pass — chip stable top right across path, lesson start, question; no jumping or crowding; the lesson rule is a plain line. Observation: the path header now feels visually empty | pass — chip at the same right edge and centre on path, lesson start, question in all six conditions (`DQ-AI-022`) |
| 10.3 | Question 1: choose a **wrong** answer, **Revisar respuesta**. | A short red sheet: ✕, "No es correcto", "Respuesta correcta: …", a "¿Por qué?" control, red **Continuar**. **No "−2" anywhere**, in the sheet or over the chip. The chip counts 25 → 23 with a pulse; the error haptic, then a lighter tap. No explanation paragraph is visible. | pass — "No es correcto"; correct option immediately identifiable; "¿Por qué?" and Continuar present; explanation hidden; no visible or floating energy cost; 25 → 23; both haptics distinguishable. Findings: move "¿Por qué?" away from directly under the heading, toward the right of the composition (IMG_4509); the visible "Respuesta correcta: …" line feels redundant with the marked option (IMG_4510), to investigate removing it while keeping the correct answer communicated accessibly, never by highlight alone | pass — flow 05, all six conditions: heading, correct-answer line, explanation not visible; no cost drawn is asserted by component tests, not E2E |
| 10.4 | Tap **¿Por qué?**, read, tap **Entendido**. | The explanation opens in a sheet over the lesson, titled "¿Por qué?", with the dim even over the whole screen; **Entendido** closes it and the feedback is as before. | pass — "¿Por qué?" opens the separate explanation sheet; correct title; readable; even scrim, no hard edge; Entendido closes only that sheet and returns to the same feedback state | pass — flow 05, all six conditions (open, explanation visible, close); tour 12a |
| 10.5 | **Continuar**. On question 2 choose an option but do not check it. Run **R-zero**, send the app to the home screen, open it again, tap **Revisar respuesta**. | Nothing is sent; the zero-energy state (a centred ring, title, one line, "Volver a mi camino") sits above the question; the selection is kept; the chip shows 0. (R1–R2) | pass — zero energy correctly blocks answer submission | partly — flow 11 (zero energy on path and lesson start); a set-to-zero mid-question with a kept selection is not automated |
| 10.6 | Run **R-three**, send the app to the home screen, open it again. | The chip shows 3; "¡Ya tienes energía!" appears **once**. (R3) | pass — the refill from 0 to 3 behaves correctly | not automated (a multi-unit refill needs a second runner write) |
| 10.7 | Tap **Revisar respuesta** (a correct answer), then **Continuar**. | A short green sheet with praise and "¿Por qué?", no paragraph. On question 3 the "energy back" banner is **not** shown again. (R4) | pass — the energy-back banner clears after continuing | not automated (follows 10.6) |
| 10.8 | Answer question 3 correctly; **Continuar**. | The review introduction: a centred blue moment ("Hora de repasar", one line), **Empezar repaso** at the bottom. The header shows **Repaso**, **not** "Pregunta 1 de 3". | pass — the review introduction is distinct from the ordinary lesson flow | pass — flow 10 and tours 15–16, all six conditions: review label shown, no counter |
| 10.9 | **Empezar repaso**; answer the returning question correctly; **Continuar**; go to the path. | The returning question shows **Repaso** in the header and no counter. Completion; on the path the lesson is **Completada** and **no** "energy back" banner offers to continue it. (R5) | pass — the returning review question, completion, and path behaviour all function correctly | pass — flow 10 (returning question without counter, completion); the path banner after completion is not asserted |
| 10.10 | Throughout 10.3–10.9. | The chip never counts **up** after an answer, and at 0 it never says energy is back unless R-three was run. Note any exception with the time. (R7) | pass — energy did not count upward incorrectly after answering; no exception noted | not automated |
| 10.11 | Register E (English); 10.3, 10.4, 10.7, 10.8. | "That’s not correct", "Correct answer: …", "Why?", "Got it", "Time to review", "Review"; no Spanish; nothing truncated; no em dash in any text. | pass — English parity | pass — baseline English 11/11 flows, tour 19/19; copy test: no em dash in any string |
| 10.12 | **(human)** VoiceOver on, account E: 10.3, 10.4, 10.8. | After checking: "That’s not correct. Correct answer: …." then "You used 2 energy. 23 left.", each once; **the explanation is not read**. "Why?" is read as a button, collapsed, with its hint; activating it moves focus to "Why?" (heading), then the explanation, then "Got it"; closing returns focus to "Why?". During review the header reads "Questions to review" and the prompt "Let’s review this one. …". | pass — VoiceOver | n/a (human) |
| 10.13 | Reduce Motion on: the chip explainer, then "Why?". | Both sheets appear and go without sliding; the dim appears at once; nothing waits. | **fail** at `721f76a` — the "Why?" explanation respects Reduce Motion; the energy-chip explainer does not (it still slides). Accessibility defect; fixed in `cda0331`, iPhone recheck 10.13R below | pass — reduced-motion 7/7 flows, tour 19/19 (rerun); that nothing moves is not judged on screen; component tests assert no timing under Reduce Motion |
| 10.14 | Dark appearance and the largest text size: 10.3, 10.4, 10.8. Then, with the app open, change the text size in Settings and return to the app. | Every state readable; nothing clipped; **Continuar** reachable. The explanation sheet scrolls and "Got it" stays in view. Note if any text appears clipped for a moment and then corrects itself (9.14 observation). | **pass with limited confidence** — the owner marked it "PASS (assumed)"; not recorded as fully verified | pass — largest and dark + largest: 7/7 flows, tour 19/19 each; one heuristic target finding on 05-register, a false positive (report summary); the mid-session text-size change is not automated |
| 10.13R | Recheck at `cda0331` (or later), account E or D. With the app open on the path and Reduce Motion **off**, leave the app, turn Reduce Motion **on** in Settings, return. Tap the energy chip, then **Got it** / **Entendido**. Then turn Reduce Motion **off** the same way and tap the chip again. | Reduce Motion on: the explainer is simply there, no slide; the dim is there at once; title, balance line, four rules and the close button all present; closing is also instant. Reduce Motion off: it slides up as before. | pass at `cda0331` (owner, 2026-10-05; Expo Go via Metro, iPhone 13 Pro Max): no additional issues observed | not automated as a mid-session change (the reduced-motion condition sets the scales before launch); component test `energy-explainer-reduce-motion` runs the real preference hook with no change event delivered |

**Part 10 record — tranche 1 (10.1–10.4), as reported by the owner on 2026-10-03; transcribed by Claude Code.**

| Field | Value |
| --- | --- |
| Commit SHA | `721f76a` |
| Build identifier and EAS profile | Expo Go development session via Metro; no EAS build. Expo Go version: not stated |
| Environment | development — local Supabase |
| Platform and OS version | iOS 26.6.1 |
| Physical device model | iPhone 13 Pro Max |
| Account state | new: `qa-ios-pp02@example.test` |
| Language | Spanish |
| Settings | Light; text size at the slider midpoint; Reduce Motion off; System Haptics on; VoiceOver off |
| Date | 2026-10-03 |
| Result | 10.1–10.4 **pass**, with the findings below. 10.5–10.14 not yet run |
| Recorded by (named human) | Hector Davila (Product Owner) — results as reported; transcription by Claude Code |

Tranche 1 ratings, in the owner's terms (not the gate C table, which is filled once Part 10 is complete): energy HUD
stability **8/10**; scrim and sheet polish **8/10**; wrong-answer feedback **7/10**; explanation interaction **7/10**.
Overall: "still prototype-y, though materially improved."

Findings to remediate after Part 10 (nothing changed during QA; `721f76a` stays the Part 10 baseline):

| # | Finding | Kind | Evidence |
| --- | --- | --- | --- |
| T1-1 | The progress bar looks thicker/larger than in Polish Pass 01. Determine why it changed before deciding anything. **Measured 2026-10-05 (emulator tour screenshots, not device):** about 24 dp at `f3e0c5b`, 48 dp at `09f18c8`, against a 16 dp token: a regression; probable cause in `POLISH_PASS_03_PROPOSAL.md` section B | Visual regression (confirmed on the emulator) | Owner, 10.1 |
| T1-2 | Move "¿Por qué?" away from directly under the result heading, toward the right side of the feedback composition | Owner preference | Drive `QA/IMG_4509` |
| T1-3 | "Respuesta correcta: [answer]" duplicates the option already marked correct. Investigate removing the visible line while keeping the correct answer communicated accessibly; highlight alone must never be the only signal (`DQ-STATE-191`; `DQ-DEC-013`) | Owner preference, with an accessibility constraint | Drive `QA/IMG_4510` |
| T1-4 | **Defect:** on the registration form, descenders (q, j, g, p) in the email field are clipped | UI defect | Drive `QA/IMG_4507.PNG` |
| T1-5 | The path header now feels visually empty | Design observation | Owner, 10.2 |

Design insight recorded, not a scope change: the new Drive `Inspiration` references (`ScreenRecording_10-03-2026
02-03-59_1`, `IMG_4511`–`IMG_4514`) show a persistent top utility and status area (course/level, streak/social, shop
and currency, energy). The owner notes that DineroQuest's sparse top bar may eventually hold a coherent status and
utility system rather than an isolated energy chip. Reference for interaction and composition only: it authorizes no
shop, currency, streak, course switching, or any other capability.

Separate observations, not tranche 1 failures: account management and sign-out remain absent (inventory in
`POLISH_PASS_02_PROPOSAL.md` section F); the owner asks when mascot integration should happen. Neither is
implemented in this QA.

Owner decision recorded 2026-10-03: the English spoken result after a miss stays "That’s not correct. Correct answer:
[answer]." so it matches the visible heading.

**Part 10 record — tranche 2 (10.5–10.10), as reported by the owner on 2026-10-05; transcribed by Claude Code.**

| Field | Value |
| --- | --- |
| Commit SHA | `721f76a` |
| Build identifier and EAS profile | Expo Go development session via Metro; no EAS build. Expo Go version: not stated |
| Environment | development — local Supabase |
| Platform and OS version | iOS 26.6.1 |
| Physical device model | iPhone 13 Pro Max |
| Account state | `qa-ios-pp02@example.test`, continued from tranche 1; R-zero and R-three run as scripted |
| Language | Spanish |
| Settings | Light; text size at the slider midpoint; Reduce Motion off; System Haptics on; VoiceOver off |
| Date | reported 2026-10-05; run date not stated |
| Result | 10.5–10.10 **pass**; no functional failure observed. 10.11–10.14 not yet run |
| Recorded by (named human) | Hector Davila (Product Owner) — results as reported; transcription by Claude Code |

Tranche 2 experiential ratings, in the owner's terms (product / borderline / prototype; carried into the eight-state
walk below where a state matches):

| State | Rating | The owner's main issue |
| --- | --- | --- |
| Right-answer feedback | Borderline | Functional and clear, but static; more intentional motion would make the positive feedback feel rewarding |
| Zero energy | Borderline | Still somewhat wordy. Say only the immediate situation and the next action; explanation belongs in a dedicated energy explainer, not the blocking state |
| Energy-back banner | Borderline | Works correctly; subtle celebratory motion would make the refill feel like a meaningful state change |
| Review introduction | Borderline | No functional defect; needs stronger visual and motion differentiation so Review feels like an intentional mode change |
| Returning review question | **NOT RATED** | The earlier prompt was unclear. The question to answer: "Does the returning review question feel intentionally like Review, or does it still feel like the lesson simply looped backward?" |
| Lesson completion | Borderline | Works, but not yet as satisfying or polished as a finished consumer learning app; a stronger completion animation or visual reward, without more text |
| Path / home after completion | **Prototype** | The weakest state in this tranche; needs a broader visual and compositional overhaul, not another small isolated fix |

Findings to remediate after Part 10 (nothing changed during QA; `721f76a` stays the Part 10 baseline):

| # | Finding | Kind | Evidence |
| --- | --- | --- | --- |
| T2-1 | Purposeful motion at the state changes that matter: correct-answer feedback, energy refill, the transition into Review, and lesson completion. **Not** "animate everything": motion reinforces state change and hierarchy, stays restrained, and keeps Reduce Motion behaviour | Experiential, top issue | Owner, 10.7–10.9 |
| T2-2 | The path/home surface is substantially more prototype-like than the lesson surfaces and needs a broader redesign (see also T1-5) | Experiential, top issue | Owner, 10.9 |
| T2-3 | Trim the zero-energy state to the situation and the next action; move explanation to an energy explainer | Copy and hierarchy | Owner, 10.5 |

**Part 10 record — tranche 3 (10.11–10.14), as reported by the owner on 2026-10-05; transcribed by Claude Code.**

| Field | Value |
| --- | --- |
| Commit SHA | `721f76a` |
| Build identifier and EAS profile | Expo Go development session via Metro; no EAS build. Expo Go version: not stated |
| Environment | development — local Supabase |
| Platform and OS version | iOS 26.6.1 |
| Physical device model | iPhone 13 Pro Max |
| Account state | account E (`qa-ios-pp02-en@example.test`) per the script; not separately stated |
| Language | English |
| Settings | per row: VoiceOver on (10.12); Reduce Motion on (10.13); dark appearance and the largest text size (10.14) |
| Date | reported 2026-10-05; run date not stated |
| Result | 10.11 **pass**; 10.12 **pass**; 10.13 **fail**; 10.14 **pass with limited confidence** (the owner's "PASS (assumed)") |
| Recorded by (named human) | Hector Davila (Product Owner) — results as reported; transcription by Claude Code |

10.13 failure, as reported: the "Why?" explanation respects Reduce Motion; the energy-chip explainer does not. The
owner classes it as a real accessibility defect that must be fixed before Polish Pass 02 is complete, and limited
the fix to giving the explainer the behaviour the "Why?" sheet already has: no slide under Reduce Motion, the scrim
at once, no information lost, normal motion unchanged.

Fix (`cda0331`, Claude Code; not device evidence): both sheets are the same `BottomSheet`. The chip, and the
explainer it owns, stays mounted for the whole session and kept the preference it read when it mounted; the "Why?"
sheet is mounted afresh and read the current one. `useReducedMotion` now reads the preference again each time the
app becomes active, as well as on the change event. The cause is inferred from that difference, not observed in
native code. Automated: a component test with the real hook and no change event (4 tests fail without the fix);
`npm run check` 502/502 in 30 suites; the emulator reduced-motion condition (report
`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-023.md`). The owner's iPhone recheck 10.13R at `cda0331` passed on 2026-10-05, with
no additional issues observed; the Reduce Motion regression is closed.

10.14 is **pass with limited confidence**: the owner marked it "PASS (assumed)", so it is not recorded as fully
verified.

Owner's experiential finding on Review: the returning review question still feels somewhat like the lesson looped
backward, though improved. The owner floated remixing answers or questions as one way to set Review apart; **not
to be implemented**. First, an analysis of whether the same goal can be met without changing assessment or content
semantics (Review-mode framing, transition and motion, progress treatment, question-shell composition,
Review-specific feedback); if changing answer order or question wording is still recommended, it comes to the owner
as a separate decision before any implementation.

| # | Finding | Kind | Evidence |
| --- | --- | --- | --- |
| T3-1 | **Closed:** the energy-chip explainer slid under Reduce Motion. Fixed in `cda0331`; iPhone recheck 10.13R **pass** on 2026-10-05 | Accessibility defect | Owner, 10.13 and 10.13R |
| T3-2 | The returning review question still feels somewhat like a loop backward, though improved; analysis first, as above | Experiential | Owner, Review |

Account management and sign-out remain a separate product gap, outside this remediation.

**Part 10 result (2026-10-05).** 10.1–10.12 pass; 10.13 fail at `721f76a`, fixed in `cda0331`, recheck 10.13R
pass; 10.14 pass with limited confidence. Gate C: the five ratings meet ≥ 8; the owner's overall assessment is
Borderline, so "no longer prototype-y" is not treated as satisfied. Open findings and the proposed next pass:
`POLISH_PASS_03_PROPOSAL.md` (PROPOSED).

**Experiential QA (gate C) — the owner's ratings, in the owner's words.** Targets from `DQ-DEC-017`; the
before column is Polish Pass 01 (`80f8da4`). Ratings reported by the owner on 2026-10-05 for `721f76a`.

| Dimension | Before | Target | After (this build) | Notes |
| --- | --- | --- | --- | --- |
| Energy visibility and readability | 7/10 | ≥ 8 | 8/10 | met |
| Immediacy and clarity of losing energy | 7/10 | ≥ 8 | 10/10 | met |
| Wrong-answer feedback | 6/10 | ≥ 8 | 8/10 | met |
| Transition to a re-queued question | 6/10 | ≥ 8 | 8/10 | met; the owner's "Re-queue / Review transition" |
| Zero-energy experience | 8/10 | ≥ 8 | 8/10 | met |
| Overall polish, 1–10, and "prototype-y?" (yes / borderline / no) | "Still prototype-y, but materially more polished than before." | no | Borderline | **not met**: recorded separately from the numerical result |

Gate C, as the owner reported it: the **numerical** threshold (≥ 8) is met on all five dimensions. The owner's
**overall** assessment is still **Borderline**, recorded separately; `DQ-DEC-017` also asks that the product no
longer be reasonably described as "prototype-y", so whether gate C is passed is the owner's call, not this record's.

**Eight-state walk** (`POLISH_PASS_02_PROPOSAL.md` section D): for each state, the one thing the screen wants you
to look at, and product / borderline / prototype, with one line of why. Target: none called "prototype".

| State | The one thing to look at | Product / borderline / prototype | Why |
| --- | --- | --- | --- |
| Question | | | |
| Wrong-answer feedback | | | |
| Right-answer feedback | not stated | Borderline (tranche 2) | Functional and clear, but static |
| Review start | not stated | Borderline (tranche 2) | No defect; not yet distinct enough as a mode change |
| Returning question | | NOT RATED on this scale | Tranche 3, in the owner's words: still feels somewhat like the lesson looped backward, though improved |
| Zero energy | not stated | Borderline (tranche 2) | Still somewhat wordy |
| Path | not stated | Prototype (tranche 2) | Weakest state; needs a broader overhaul |
| Completion | not stated | Borderline (tranche 2) | Works; not yet as satisfying as a finished consumer app |

### Part 11 — Polish Pass 03 (`DQ-DEC-021`, about 40 minutes, iPhone)

Gate B for Polish Pass 03, and the ratings for gate C, which for this pass judge **the lesson loop only** (`DQ-DEC-021`
D4): the path/home surface is a separate redesign item and is not rated here. Use new accounts so the lesson has
questions left: **F** `qa-ios-pp03@example.test` (Spanish) for 11.1–11.12, then **G** `qa-ios-pp03-en@example.test`
(English) for 11.13–11.16. Reload Expo Go first so it loads the Polish Pass 03 build. System Haptics on, light,
midpoint text, Reduce Motion off, unless a step says otherwise. Question 1's correct answer is the second option.

```text
R-zero-F (account F, energy 0, next unit in about 30 minutes):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 0, now() from auth.users where email = 'qa-ios-pp03@example.test' on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at"

R-three-F (account F, energy 3 at once):
docker exec supabase_db_dineroquest psql -U postgres -c "insert into public.learner_energy (user_id, balance, computed_at) select id, 3, now() from auth.users where email = 'qa-ios-pp03@example.test' on conflict (user_id) do update set balance = 3, computed_at = excluded.computed_at"
```

| # | Do this | Expected | iPhone | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| 11.1 | Register F. While typing the email, look at q, j, g, p, y. Repeat at the largest text size, then return to midpoint. (T1-4) | Every letter is whole: no descender is cut off at the bottom of the field, at midpoint or at the largest size. The password field the same. | | not automatable (the defect was iOS-specific); unit test: the input sets no line height |
| 11.2 | Open the lesson, **Comenzar lección**. Look at the progress bar. (T1-1) | A slim bar, clearly thinner than the chip beside it, not a thick pill filling the row. | | measured in the matrix tour screenshots at `1a7faa9`: 15.2–16.0 dp first pass, 16.0 dp in review, every condition (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-024.md`) |
| 11.3 | Question 1: choose the **first** option (wrong), **Revisar respuesta**. | The red sheet: ✕, "No es correcto", and **"¿Por qué?" at the right end of the heading row**; **no** "Respuesta correcta: …" line. The correct option (the second) is on screen with ✓, a green fill, a heavier border, **and a check tick at its right edge**: it is clear without relying on colour. | | flow 05: the correct option on screen, named as the correct answer; no answer line |
| 11.4 | Tap **¿Por qué?**, then **Entendido**. | The explanation sheet opens and closes as in Part 10; the feedback is unchanged after it. | | flow 05, tour 12a |
| 11.5 | **Continuar**; answer question 2 **correctly**. Watch the chosen option and the bar. | The chosen option swells slightly and settles; a soft highlight runs along the progress bar once. Restrained and quick; **Continuar** works at once. | | not judged on screen; component tests |
| 11.6 | **Continuar**. On question 3 choose an option but do not check it. Run **R-zero-F**, send the app to the home screen, open it again. | The zero-energy state: the ring, **"Sin energía por ahora"**, **"Podrás seguir en N min"**, and "Volver a mi camino"; no sentence about 30 minutes or saved progress. Tap the chip: the explainer now ends with "Mientras se recarga, tu progreso queda guardado." | | flow 11 (path and lesson start) |
| 11.7 | Run **R-three-F**, home screen, open again. | "¡Ya tienes energía!" rises in and its bolt pops once; the chip counts up to 3. | | not automated (needs a second runner write) |
| 11.8 | Check question 3 (answer it correctly), **Continuar**. | The review introduction: the mark springs in, then "Hora de repasar" and its line rise in just after it; "Empezar repaso" in the footer. | | flow 10, tour 15 |
| 11.9 | **Empezar repaso**. | The returning question: the top bar turns light blue; a band above the prompt with the review mark and "Repasemos esta pregunta"; the question rises into place (not from the side); **no count**; the same prompt and the same options in the same order as before. | | flow 10, tour 16 |
| 11.10 | Answer it correctly. | "¡Ahora sí!" with a small review mark on the green result disc; the bar's highlight runs in blue. | | flow 10 |
| 11.11 | **Continuar** to completion. | The completion mark with small coins and diamonds spreading from behind it and coming to rest; "¡Lección completada!"; **no** "Respondiste correctamente…" line; "Ver mi siguiente lección" works at once. | | flow 04, flow 10, tour 17 |
| 11.12 | **Reduce Motion, turned on in Settings with the app open** (leave the app, turn it on, come back), then in a new lesson attempt (a new account, or account G before 11.13) go through 11.3, 11.5, 11.8–11.11. | Nothing moves: no swell, no sweep, no rise, no spread; every state, the celebration's shapes included, is simply there, with nothing missing. Turn Reduce Motion off the same way: motion returns. | | reduced-motion condition (set before launch); the mid-session change is covered by component tests |
| 11.13 | Register G (English); 11.3, 11.6, 11.9, 11.10, 11.11. | "That’s not correct", "Why?", "Out of Energy for now", "You can keep going in N min", "Let’s review this one", "Got it this time!", "Lesson complete!"; no Spanish; nothing truncated. | | baseline English flows and tour |
| 11.14 | **(human)** VoiceOver on, account G: 11.3 and 11.9. | After checking a miss: "That’s not correct. Correct answer: …." once; the correct option is read with "Correct answer"; "Why?" comes after the heading and before Continue. On the returning question the prompt is read as "Let’s review this one. …" **once** (the band is not read separately). | | n/a (human) |
| 11.15 | **(human)** VoiceOver on: the zero-energy state (11.6 on account G). | Read once: "Out of Energy for now. You can keep going in N minutes."; the time line in full words. | | n/a (human) |
| 11.16 | Dark appearance and the largest text size, **in full**: 11.3 (the correct option is on screen while the feedback shows, without scrolling), 11.4, 11.6, 11.9, 11.11. Then change the text size in Settings with the app open and return. | Every state readable; nothing clipped; **Continue** reachable; after a miss the correct option is visible with its tick; "Why?" wraps below the heading if it does not fit beside it. This run replaces 10.14's limited confidence. | | largest and dark + largest: flows and tour |

**Part 11 record** — to be filled from the owner's report.

| Field | Value |
| --- | --- |
| Commit SHA | |
| Build identifier and EAS profile | |
| Environment | development — local Supabase |
| Platform and OS version | |
| Physical device model | |
| Account state | F and G, new |
| Language | |
| Settings | |
| Date | |
| Result | |
| Recorded by (named human) | |

**Gate C for Polish Pass 03 — the lesson loop only** (`DQ-DEC-021` D4; never a statement about the whole app).

| Dimension | Part 10 | Target | After | Notes |
| --- | --- | --- | --- | --- |
| Energy visibility and readability | 8/10 | ≥ 8 | | |
| Immediacy and clarity of losing energy | 10/10 | ≥ 8 | | |
| Wrong-answer feedback | 8/10 | ≥ 8 | | |
| Transition to a re-queued question | 8/10 | ≥ 8 | | |
| Zero-energy experience | 8/10 | ≥ 8 | | |
| Lesson loop "prototype-y?" (yes / borderline / no) | Borderline (overall) | no | | |

| State | Part 10 | Target | After | Why |
| --- | --- | --- | --- | --- |
| Right-answer feedback | Borderline | Product | | |
| Review start | Borderline | Product | | |
| Returning Review question (intentionally Review, or a loop backward?) | not rated; "somewhat like a loop backward, though improved" | Product, and "intentionally Review" | | |
| Zero energy | Borderline | Product | | |
| Completion | Borderline | Product | | |
| Wrong-answer feedback | not rated in the walk | at least as good as Part 10 | | |

## 5. Timing

| Part | iPhone | Emulator |
| --- | --- | --- |
| Setup (PC + phone) | 10 min | 5 min |
| 0 — restoration | 5 min | — |
| 1 — Spanish loop | 25 min | 20 min |
| 2 — offline / uncertain | 15 min | 10 min |
| 3 — accessibility settings | 35 min | 15 min (no screen-reader rows) |
| 4 — English, signed-out | 20 min | 15 min |
| 5 — layout | 5 min | 5 min |
| 6 — colours (`DQ-DEC-009`) | 5 min | automated |
| 7 — Step 7 parity (`DQ-DEC-012`) | 10 min | automated in part |
| 8 — energy (`DQ-DEC-015`) | 15 min | automated in part |
| 9 — Polish Pass 01 (`DQ-DEC-018`) | 30 min | automated in part |
| 10 — Polish Pass 02 and post-QA fixes (`DQ-DEC-020`) | 35 min | automated in part |
| 11 — Polish Pass 03 (`DQ-DEC-021`) | 40 min | automated in part |
| **Total** | **about 4 h 10 min** | **about 1 h 20 min** |

## 6. After the run

- Copy the evidence record and the result columns into this file (or attach them) and commit, or send them to Claude Code to record verbatim.
- The scratch accounts (`qa-ios-*`, `qa-emu-*` at `example.test`) stay in the local database until deleted. Claude Code can delete them by that pattern without touching the owner's account; never use `supabase db reset` for this.
- A `fail` is a defect for review; it does not by itself change any capability status. No row here moves `05_FEATURE_LEDGER.md` until a named human records a complete evidence record.

## Informal observations — not evidence

An observation below is recorded so that it is not lost. It is **not** an evidence record under `11_TEST_STRATEGY.md` section 3.1, it does not execute any item of this checklist, and it changes no capability status.

| Date | Reported by | What was reported | What was not supplied |
| --- | --- | --- | --- |
| 2026-09-29 | Hector Davila (Product Owner) | After Slice 01 Step 5 (`82cc5bb`), opened the app on an iPhone in Expo Go against the local Supabase stack; the Step 5 flow "appeared fine" in initial use. | A documented pass or fail for any specific case (wrong answer, retry, restoration, offline, accessibility, two-account); build identifier; iPhone model and iOS version; language; account state. |
| 2026-10-02 | Hector Davila (Product Owner) | Before Part 9, registering `Hectortest@test.test` showed "Estamos verificando lo que pasó. No intentes enviarlo de nuevo todavía." (`DQ-STATE-072`) and "Todavía no podemos abrir este documento. Aún no está publicado." (`DQ-STATE-145`). The designated QA account then registered normally. Read by Claude Code (`DQ-AI-021`), not a cause: the `DQ-STATE-145` line is drawn on every registration form while no policy URL is configured, so it is unrelated to the outcome. No account with that email exists in the local database and no auth audit entry names it, which does not support "it already existed". The local stack's containers started at 21:59:40 UTC (auth crashed once on start and was up at 21:59:44); the gateway and auth logs since then hold no request for that email; earlier logs were not retained. Consistent with, but not proof of, a `signUp` sent while the local API was unreachable, which `DQ-DEC-011` reports as unknown. That is a plausible explanation, not a proven one; no registration defect is established, and registration code is not changed for this observation (`DQ-DEC-020`). | The time of the attempt; whether the PC's stack was running then; network state. No registration change is proposed. |

## Where the earlier Step 5 checks went

The twelve "targeted Slice 01 Step 5 checks" listed here before Step 6 are all in the script above: 1 → 1.13–1.14; 2 → 1.16–1.17; 3 → 1.18; 4 → 1.23–1.24; 5 → 1.25 and 4.6; 6 → 1.21–1.22; 7 → 2.2 and 2.4; 8 → 2.5–2.6; 9 → 3.9–3.15; 10 → 3.1–3.6; 11 → 3.7; 12 → `TWO_ACCOUNT_QA_CHECKLIST.md`.
