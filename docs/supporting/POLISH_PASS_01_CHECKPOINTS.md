# Polish Pass 01 — D2 token checkpoint and D8 copy checkpoint

**Status:** PROPOSED for owner sign-off (`DQ-DEC-018` D2 and D8). Nothing here is canonical or implemented
until approved. Prepared by Claude Code, `DQ-AI-019`, 2026-10-01.

# Part 1 — D2: colour, depth, motion, and haptic roles

## 1.1 Colour roles

All values are new roles; **no existing token changes.** Names follow `09` §7 (`color.<role>.<state>`).
Contrast is the WCAG 2.2 formula already used by `tests/unit/contrast.test.ts`; text and numbers need
4.5:1, icons, edges, and fills that identify a control need 3:1. `onAction` is white in light and the canvas
colour (`#171715`) in dark, as today.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `color.feedback.successSurface` | `#E3F3EB` | `#14301F` | Correct-answer sheet background; correct option fill |
| `color.feedback.successText` | `#0B6B4C` | `#7DD8B1` | Correct heading and praise on the success surface |
| `color.feedback.errorSurface` | `#FCE9E6` | `#3A1E1A` | Incorrect-answer sheet background; chosen-wrong option fill |
| `color.feedback.errorText` | `#A8281E` | `#F7A79F` | Incorrect heading and "Respuesta correcta" line on the error surface |
| `color.feedback.errorStrong` | `#B3362B` | `#F08A80` | **Continuar** fill after a miss; ✕ badge; chosen-wrong option border |
| `color.feedback.errorStrongPressed` | `#7E241C` | `#F7B8B1` | Its pressed state and depth edge |
| `color.energy.accent` | `#9A5B00` | `#F5C451` | Energy icon; refill ring |
| `color.energy.surface` | `#FFF2D1` | `#3A2F14` | Energy chip and zero-state background |
| `color.energy.text` | `#7A4700` | `#F8D47E` | Energy labels and explainer emphasis on the energy surface |
| `color.energy.low` | `#B4400F` | `#FF9F6B` | Low-energy (≤ 5) chip icon, number, and label |
| `color.energy.lowSurface` | `#FDE7DA` | `#3D2216` | Low-energy chip background |
| `color.energy.empty` | `#6D6964` | `#ABA59B` | Chip number and icon at 0 (calm, not an error) |
| `color.energy.emptySurface` | `#F0EBE1` | `#302E29` | Chip background at 0 |
| `color.review.accent` | `#23609E` | `#8DB8EB` | Review badge, review progress segment, review card accent |
| `color.review.surface` | `#E6F0FA` | `#172536` | Review card and badge background |
| `color.control.edge` | `#C9C2B6` | `#0E0E0C` | The depth edge under neutral buttons and options — decorative only; the control boundary stays `color.border.default` |

Why these hues: success and error keep the existing green and red families; energy uses the brand mustard family
(`09` §6 "mustard accent") so it reads as its own resource; low energy shifts to orange so it is unmistakable
without borrowing the error red; empty is the neutral palette so zero reads as a calm state, not a failure;
review uses a calm blue so a returning question cannot be mistaken for an energy or error state. Blue is new to
the palette — an alternative is the existing `color.action.secondary` mustard, but then the review badge and the
energy chip, which appear on the same screen, would share a hue.

### Contrast evidence

| Pair | Light | Dark | Needs |
| --- | --- | --- | --- |
| `text.primary` on `successSurface` | 12.32 | 12.67 | 4.5 |
| `successText` on `successSurface` | 5.68 | 8.37 | 4.5 |
| `feedback.success` (icon, edge) on `successSurface` | 3.93 | 6.88 | 3.0 |
| `onAction` on `action.primary` (existing Continuar) | 4.51 | 8.65 | 4.5 |
| `text.primary` on `errorSurface` | 12.08 | 13.51 | 4.5 |
| `errorText` on `errorSurface` | 6.00 | 7.96 | 4.5 |
| `errorStrong` (icon, edge) on `errorSurface` | 5.16 | 6.27 | 3.0 |
| `onAction` on `errorStrong` (Continuar after a miss) | 6.04 | 7.40 | 4.5 |
| `errorStrong` on `surface.canvas` (control identified) | 5.65 | 7.40 | 3.0 |
| `errorStrong` on `surface.raised` (option border) | 6.04 | 6.48 | 3.0 |
| `action.primary` on `surface.raised` (correct option border) | 4.51 | 7.58 | 3.0 |
| `text.primary` on `energy.surface` (chip number, zero-state body) | 12.71 | 11.68 | 4.5 |
| `energy.text` on `energy.surface` | 6.92 | 9.21 | 4.5 |
| `energy.accent` on `energy.surface` (icon) | 4.88 | 8.08 | 3.0 |
| `energy.accent` on `surface.canvas` | 5.08 | 11.03 | 3.0 |
| `energy.accent` on `surface.subtle` (refill ring on its track) | 4.57 | 8.33 | 3.0 |
| `energy.low` on `energy.lowSurface` (number and label) | 4.79 | 7.24 | 4.5 |
| `energy.low` on `surface.canvas` | 5.34 | 8.91 | 3.0 |
| `energy.empty` on `energy.emptySurface` (number) | 4.59 | 5.55 | 4.5 |
| `review.accent` on `review.surface` (badge text) | 5.62 | 7.52 | 4.5 |
| `review.accent` on `surface.canvas` (progress segment) | 6.07 | 8.71 | 3.0 |
| `review.accent` on `surface.raised` | 6.48 | 7.63 | 3.0 |

Every pair passes in both appearances. The surfaces themselves are tints (success 1.07:1 and 1.26:1 against the
canvas): they are never the only signal — each sheet also has a ≥ 3:1 edge, an icon badge, and a text heading
(`DQ-STATE-191`). `color.control.edge` (1.65:1 light) is decorative depth and is not a boundary. On
implementation each pair becomes a row in `tests/unit/contrast.test.ts`.

## 1.2 Depth and shape

| Token | Value | Use |
| --- | --- | --- |
| `elevation.press.depth` | 4 pt | The visible edge under a raised button or option; pressing moves the face down by this amount |
| `elevation.press.depthSmall` | 2 pt | Chips and the ✕ control |
| `radius.lg` (existing 20) | — | Options, buttons, sheets, cards — one radius for every lesson surface |
| `size.lesson.progress` | 16 pt | Progress bar height (from 12) |
| `size.lesson.option` | 56 pt min | Option row minimum height (from 48; the 48 pt target stays the floor elsewhere) |

Disabled controls have **no** depth: flat, tinted surface, muted label, and the visible reason — so disabled is
distinguishable from enabled by shape as well as colour.

## 1.3 Motion roles

Durations are upper bounds; easing names are Reanimated presets. **Rule for every role: no control waits on
motion** (`DQ-STATE-190`).

| Token | Allowed motion | Reduce Motion |
| --- | --- | --- |
| `motion.press` | Face travels `depth` down, 80 ms, ease-out; back in 120 ms | Colour change only, no travel |
| `motion.select` | Selected badge scales 0.8 → 1, 140 ms, ease-out | Badge appears at full size |
| `motion.sheet.enter` | Feedback sheet rises 24 pt with fade, 220 ms, ease-out-cubic | Sheet appears; no rise, no fade |
| `motion.result.pop` | ✓ / ✕ badge scales 0.6 → 1.08 → 1, 260 ms, spring (damping 14) | Badge appears at full size |
| `motion.result.nudge` | Chosen-wrong option shifts ±6 pt three times, 240 ms total | No movement; the error fill and ✕ carry it |
| `motion.energy.delta` | "−n" rises from the sheet's cost line to the chip, 420 ms; chip number counts down over the same time | "−n" shown in the sheet; the chip shows the new number at once |
| `motion.energy.pulse` | Chip scales 1 → 1.12 → 1, 300 ms, on spend and on crossing into low | None |
| `motion.energy.refill` | Ring completes, "+1" rises into the chip, chip glows, 450 ms | Ring and chip show the new state at once |
| `motion.review.enter` | Review card slides in from the right 24 pt with fade, 250 ms; the badge on the returning question pops (`result.pop`) | Card and badge appear |
| `motion.question.enter` | Existing 200 ms entrance (kept) | Existing: none |
| `motion.progress.fill` | Bar fill animates, 300 ms, ease-in-out (from 250) | Set directly (existing) |
| `motion.mark` | Geometric feedback mark draws or turns, 500–600 ms | Mark shown in its end state |

Reduce Motion is read from the OS (`useReducedMotion`, existing). It removes movement, scaling, and repeated
motion; it never removes information, and haptics are unaffected by it.

## 1.4 Haptic signatures (`expo-haptics`)

| Event | Haptic | Note |
| --- | --- | --- |
| Option selected | `impactAsync(Light)` | |
| Correct answer | `notificationAsync(Success)` | existing |
| Incorrect answer | `notificationAsync(Error)` | D5; was Warning |
| Energy spent | `impactAsync(Light)`, 250 ms after the result haptic | so the two read as separate events |
| Energy becomes low | `notificationAsync(Warning)`, once per crossing | |
| Energy reaches 0 | `notificationAsync(Warning)` | |
| Energy refilled | `notificationAsync(Success)` | |
| Review starts | `impactAsync(Soft)` | |
| Lesson complete | `notificationAsync(Success)` | existing |

All are supplements: each event is also stated in text, by an icon, and to screen readers; the OS setting decides
whether any play.

# Part 2 — D8: new bilingual copy

Written in the voice of the approved Copy Deck: *tú*, warm, brief, adult, never childish or alarming. Spanish is
written for Spanish-speaking adults in the U.S., not translated line by line; where the two languages say it
differently on purpose, the note says why. `[n]` and `[minutes]` are runtime values; singular and plural forms
follow `copyForms.ts`. All new strings remain subject to bilingual review under `OA-004`.

## 2.1 Review-start card (`DQ-STATE-198`)

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `review.title` | Hora de repasar | Time to review | |
| `review.body.one` | Vuelve 1 pregunta que fallaste. Ya viste la respuesta: ahora confírmala. | 1 question you missed is coming back. You've seen the answer — now lock it in. | "lock it in" / "confírmala": both invite, neither scolds |
| `review.body.other` | Vuelven [n] preguntas que fallaste. Ya viste las respuestas: ahora confírmalas. | [n] questions you missed are coming back. You've seen the answers — now lock them in. | |
| `review.start` | Empezar repaso | Start review | Card CTA |
| `review.badge` | Repaso | Review | Short badge on each returning question; replaces the 14 pt line, while `scr011.reasked` stays as its screen-reader label |

## 2.2 Low energy (≤ 5)

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `energy.lowLabel` | Poca energía | Low energy | On the chip, beside the number |
| `energy.lowAnnounce` | Te queda poca energía: [n] de 25. | You're running low on energy: [n] of 25 left. | Announced once when crossing into low |

## 2.3 Zero energy (replaces the card; `DQ-STATE-196`)

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `energy.emptyTitle` | Tu energía se está recargando | Your energy is recharging | Replaces "Te quedaste sin energía": names what is happening, not what was lost (Charter v0.4) |
| `energy.emptyBody` | Recuperas 1 de energía cada 30 minutos. Tu progreso está guardado. | You get 1 energy back every 30 minutes. Your progress is saved. | |
| `energy.next` (existing, kept) | Siguiente energía en [minutes] min | Next energy in [minutes] min | Ring caption |
| `energy.nextA11y` | Siguiente energía en [minutes] minutos | Next energy in [minutes] minutes | Full word for screen readers |
| `energy.emptyAction` | Volver a mi camino | Back to my path | Same wording as `scr015.backToPath` |
| `energy.outTitle` (existing) | Te quedaste sin energía | You're out of energy | Kept only as the reason on an unavailable control |

## 2.4 Energy explainer sheet (D7)

| Key | Español | English |
| --- | --- | --- |
| `energyInfo.title` | Cómo funciona la energía | How energy works |
| `energyInfo.status` | Tienes [n] de 25. | You have [n] of 25. |
| `energyInfo.point1` | Cada respuesta usa 1 de energía. | Each answer uses 1 energy. |
| `energyInfo.point2` | Si te equivocas, usa 1 más. | A mistake uses 1 more. |
| `energyInfo.point3` | Recuperas 1 cada 30 minutos, hasta llegar a 25. | You get 1 back every 30 minutes, up to 25. |
| `energyInfo.point4` | Las preguntas que falles vuelven al final para que las repases. | Questions you miss come back at the end so you can review them. |
| `energyInfo.close` | Entendido | Got it |
| `energyInfo.chipHint` | Toca para ver cómo funciona la energía | Tap to see how energy works |

## 2.5 Energy cost feedback

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `energy.cost.one` | −1 de energía | −1 energy | In the feedback sheet |
| `energy.cost.other` | −[n] de energía | −[n] energy | "de" is natural in Spanish ("2 de energía"); English needs none |
| `energy.costA11y` | Usaste [n] de energía. Te quedan [left]. | You used [n] energy. [left] left. | Announced once, after the result |

## 2.6 Refill

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `energy.refilledTitle` | ¡Energía recargada! | Energy's back! | Replaces "Ya tienes energía. Puedes continuar." as the visible line |
| `energy.refilledBody` | Ya puedes seguir con tu lección. | You can pick up your lesson again. | |
| `energy.refilledAction` | Seguir | Keep going | |
| `energy.refilled` (existing) | Ya tienes energía. Puedes continuar. | You have energy again. You can continue. | Kept as the announcement |

## 2.7 Praise variants (correct-answer heading)

Shown in rotation by question position, so a learner does not see the same word every time and tests stay
deterministic; the incorrect heading stays the approved "No es la respuesta correcta. Veamos la idea clave."
with the new line below.

| Key | Español | English |
| --- | --- | --- |
| `praise.1` (existing `scr012.correct`) | ¡Correcto! | That's right! |
| `praise.2` | ¡Exacto! | Exactly! |
| `praise.3` | ¡Muy bien! | Nicely done! |
| `praise.4` | ¡Así es! | That's it! |
| `praise.5` | ¡Bien pensado! | Good thinking! |
| `praise.reviewed` — a returning question answered correctly | ¡Ahora sí! | Got it this time! |
| `feedback.correctAnswer` — on a miss | Respuesta correcta: [answer] | Correct answer: [answer] |

`praise.reviewed` is the one place the product acknowledges that a missed question was mastered; it is the
success moment the review exists for.

# Part 3 — what I need from you

1. **Colours:** approve the sixteen roles as listed, or name changes. In particular, blue for review (recommended)
   or the existing mustard.
2. **Depth, motion, and haptics:** approve sections 1.2–1.4, or name changes.
3. **Copy:** approve, edit, or reject each string in Part 2. In particular, the zero-energy title change
   ("Tu energía se está recargando") and the praise set.

On approval: `09` becomes v0.7 with these tables, the Copy Deck takes the approved strings, the contrast test
gains every pair above, and implementation starts with step 1 of the proposal (tokens and the signature
module), then the dependency install (`npx expo install react-native-svg react-native-reanimated`).
