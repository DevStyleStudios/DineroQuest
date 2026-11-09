# DineroQuest Design System

**Document:** `docs/09_DESIGN_SYSTEM.md`  
**Version:** 0.10  
**Status:** ACTIVE — CANONICAL  
**Last updated:** 2026-11-09 (v0.10: beta WP4 tab bar, account screens, XP placement, `DQ-DEC-023`, `DQ-DEC-024`; v0.9: Polish Pass 03, `DQ-DEC-021`; v0.8: Polish Pass 02, `DQ-DEC-019`, `DQ-DEC-020`)  
**Governs:** Visual language, components, interaction design, accessibility, asset governance, and design versioning.  
**Does not govern:** Product scope, data authority, screen/state behavior, or final copy; those remain in documents 02–08 and the Copy Deck.

## 1. Product expression

DineroQuest is a practical, respectful guide to the U.S. financial system, bilingual by design and built for English and Spanish—not a bank, lecturer, disciplinarian, or “get rich” product. Interfaces should feel warm, composed, specific, and energetic without becoming childish. Favor clarity, breathing room, and meaningful progress over ornamental gamification.

Design and write for Spanish and English together from inception; neither language is positioned as secondary, and Spanish is never a later translation layer (`DQ-DEC-007`). Use natural, neutral Spanish and natural, plain English. Each is a complete peer language, not a literal translation of the other. Explain unfamiliar U.S. financial terms in plain language, and in Spanish copy retain an English term only when it improves practical recognition.

## 2. Tokens

### 2.1 Color

| Token | Light value | Dark value | Use |
| --- | --- | --- | --- |
| `color.surface.canvas` | `#FAF7F2` | `#171715` | App background |
| `color.surface.raised` | `#FFFFFF` | `#24231F` | Cards, sheets, inputs |
| `color.surface.subtle` | `#F0EBE1` | `#302E29` | Grouping, selected-neutral areas |
| `color.text.primary` | `#2C2B29` | `#F5F1EA` | Primary copy |
| `color.text.secondary` | `#4A4845` | `#D1CCC3` | Supporting copy |
| `color.text.muted` | `#6D6964` | `#ABA59B` | Metadata; never sole status cue |
| `color.border.default` | `#948F88` ¹ | `#6F6C65` ² | Boundaries of controls and containers that identify one |
| `color.border.divider` | `#E5E0D8` ² | `#48453E` ² | Non-interactive lines only: separators under and above fixed chrome, a dialog outline, an explanation card. Never a control boundary. |
| `color.action.primary` | `#0E8760` ¹ | `#56C89A` | Primary action, positive progress |
| `color.action.primaryPressed` | `#0E5B40` | `#A0E5C9` | Pressed/focus treatment |
| `color.action.secondary` | `#BC8600` ¹ | `#F1C84B` | Limited emphasis / streak accent |
| `color.feedback.error` | `#E05D52` | `#F08A80` | Errors and incorrect-result icon |
| `color.feedback.success` | `#0E8760` ² | `#56C89A` | Correct/completion icon |
| `color.focus.ring` | `#0E5B40` | `#A0E5C9` | Visible focus outline |

¹ Changed in v0.4 (2026-09-30) by `DQ-DEC-009`, approved by Hector Davila — Product Owner. The v0.3 light values `#E5E0D8`, `#1E8F67`, and `#EAB308` failed the rule below (white on the primary fill 4.05:1; the default boundary 1.23–1.31:1; the uncertain-status boundary 1.79–1.92:1). Each was darkened, hue and chroma kept, only as far as the rule requires; `tests/unit/contrast.test.ts` enforces it. `color.feedback.success` keeps `#1E8F67`; dark values are unchanged.

² Changed in v0.5 (2026-10-01) by `DQ-DEC-014`, approved by Hector Davila — Product Owner. Dark `color.border.default` `#48453E` measured 1.64–1.88:1 as a boundary; lightened with hue and chroma kept to `#6F6C65` (3.43:1 on the canvas, 3.00:1 on raised). Light `color.feedback.success` now equals `color.action.primary` (`#0E8760`), one green throughout. `color.border.divider` is new: it keeps the previous light (`#E5E0D8`) and dark (`#48453E`) boundary values for lines that identify no control, to which WCAG 1.4.11 does not apply; it must never mark a control.

### 2.1.1 Feedback, energy, and review roles (v0.7, `DQ-DEC-018`, Polish Pass 01)

Approved by Hector Davila — Product Owner, 2026-10-01, with the contrast evidence below. No earlier token changed. A tinted surface is never the only signal: every state that uses one also has a ≥ 3:1 edge or icon and a text label (`DQ-STATE-191`). `tests/unit/contrast.test.ts` enforces every pair.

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

Contrast evidence (WCAG 2.2; text and numbers 4.5:1, icons, edges, and control fills 3:1):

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

All text/background and control states must meet WCAG 2.2 AA. Semantic meaning must pair color with localized text and an icon or shape. Do not use the legacy `muted #8B8884` for small essential copy if it fails contrast in context.

### 2.2 Type, spacing, elevation

System fonts are required for MVP: SF Pro on iOS and Roboto/system sans on Android. Do not add a branded typeface until Spanish diacritics, numerical legibility, scaling, and Android rendering are reviewed.

| Token family | Values |
| --- | --- |
| `space` | `4, 8, 12, 16, 24, 32, 48` |
| `radius` | `6, 12, 20, 999` |
| `type.display` | 32/38, 800 |
| `type.h1` / `h2` / `h3` | 28/34, 800 · 22/28, 700 · 18/24, 700 |
| `type.body` / `bodyStrong` | 16/24, 400 · 16/24, 700 |
| `type.label` / `caption` | 14/20, 700 · 12/16, 500 |
| `elevation` | 0 for default; level 1 uses low-opacity neutral shadow only; no shadow is needed to communicate selection, error, or hierarchy |

At large Dynamic Type/font scale, type may grow but must not be reduced below the base token. Use intrinsic height; never clip, truncate essential text, or rely on two-line labels. Spanish labels often require 20–35% more width than English—buttons wrap only when needed and preserve a 48-point minimum target.

### 2.3 Depth and lesson sizes (v0.7, `DQ-DEC-018`)

| Token | Value | Use |
| --- | --- | --- |
| `elevation.press.depth` | 4 pt | The visible edge under a raised button or option; pressing moves the face down by this amount |
| `elevation.press.depthSmall` | 2 pt | Chips and the ✕ control |
| `radius.lg` (existing 20) | — | Options, buttons, sheets, cards — one radius for every lesson surface |
| `size.lesson.progress` | 16 pt | Progress bar height (from 12) |
| `size.lesson.option` | 56 pt min | Option row minimum height (from 48; the 48 pt target stays the floor elsewhere) |

Disabled controls have no depth: flat, tinted surface, muted label, and the visible reason, so disabled differs from enabled by shape as well as colour.

## 3. Component rules

| Component | Required behavior |
| --- | --- |
| Buttons | One dominant primary action per screen. Minimum effective target: 48×48 pt. Disabled is legible, not merely faded. Primary, secondary, tertiary, destructive variants each expose default/pressed/focus/disabled/loading states. |
| Forms | Persistent label; visible validation message adjacent to field; keyboard next/done actions follow reading order; password visibility control is labeled. |
| Answer choice | Single selection never auto-submits. Selected state has border/fill/icon, not color alone. Submit remains disabled until selected. The correct option after a result (v0.9, `DQ-DEC-021` D3) carries, besides its ✓ and success fill, a heavier border (4 pt against 3) and a check tick at its trailing edge, so it reads without colour; its accessible name ends with "Respuesta correcta" / "Correct answer". |
| Cards | Use for bounded content and progress; avoid cards-within-cards. All interactive cards have a single accessible action. Information is not a card (see Notices); a moment is not a card (see Moments). |
| Progress | Show clear completion/progress meaning; never imply financial value. XP is nonredeemable. |
| Energy (`DQ-DEC-015`, `DQ-DEC-018`, `DQ-DEC-019`) | The energy chip: symbol plus the number in a pill, the whole read as "Energía: [n] de 25"; the symbol is decorative. Shown only with a server value, always in the trailing slot of the top bar. Never styled as an error, at 0 included. A change of the server's value counts and pulses the chip (section 5.1); no separate cost is drawn anywhere, in a sheet or floating over the chip, and screen readers hear the cost once after the result. The symbol is a placeholder until a DineroQuest glyph is approved through the Asset Registry (section 6); it must not imitate another product's energy artwork. |
| Top bar (`DQ-CMP-nav-app-bar`, v0.8) | One row, at least 48 pt tall, first in the fixed header of the path, the lesson start, and the question: leading slot (the ✕ or nothing), centre slot (the progress bar or nothing), trailing slot (the energy chip). It never wraps, so the chip is in the same place on every screen. Text that belongs under it (the question counter, the review label) sits on a line below, never in the row. v0.10 (`DQ-DEC-024`): on the path the leading slot holds the **XP total** ("20 XP" in a quiet pill: `color.surface.subtle` fill, divider border, body-strong text; no glyph; not a control; one spoken phrase, "Tienes 20 XP"), shown only with a server value. On the account screens pushed from Profile (Edit profile, Settings, Privacy and terms) the leading slot holds the back control (a chevron, 48 pt, "Volver" / "Go back"). |
| XP (v0.10, `DQ-CAP-024`, `DQ-DEC-023`, `DQ-DEC-024`) | A progress signal, never a balance: no coin, gem, or currency glyph, no money colour, no "earn" or "spend" language beyond "Ganaste [xp] XP" on completion. Shown in three places only: the completion line (`DQ-SCR-014`, only when the server awarded more than 0), the path's top bar (compact), and Profile (with the one line that XP has no money value). Unconfirmed totals are not shown (no 0, no guess). |
| Tab bar (v0.10, `DQ-DEC-023`) | Two tabs, Aprender / Learn and Perfil / Profile (`06` section 6.1), each a 24 pt outline icon over a 12 pt bold label that scales with text size; active tab in `color.action.primary`, inactive in `color.text.secondary`, on `color.surface.raised` with a divider above. Hidden inside a lesson (lessons sit outside the tab group). |
| Details control (v0.8, `DQ-DEC-020`) | Secondary content (the answer explanation) is behind a labelled control with an info icon: a button whose visible label is its accessible name, with a hint and an expanded/collapsed state. It opens the content in a bottom sheet; the content is not announced until the learner opens it. |
| Notices (v0.8) | Two weights. Attention (error, offline, uncertain, out of energy): a bordered panel. Information (a rule, all complete, up to date, resumed): a quiet line, marker and text with no border or raised surface. Both are announced and may carry one safe action. |
| Moments (v0.8) | A state that stands alone (review starting, out of energy on a lesson surface) is one centred composition: a single focal mark, a title, at most one short line, and one action in the fixed footer. No border around it. Not used for routine information. |
| Tabs/navigation | Navigation labels always visible or accessible; active state has text/indicator as well as color. Deferred features never appear as empty tabs. |
| Modal/sheet/dialog | Modal receives focus on title or destructive warning; blocks background accessibility; one clear dismissal route; destructive confirmation names the consequence. Bottom sheets (`DQ-CMP-overlay-bottom-sheet`, v0.8) never use a built-in sliding modal: the scrim covers the whole screen and only fades, and the sheet alone travels (section 5.1). The sheet is its own surface with one scroll owner and its close action always in view; closing returns focus to the control that opened it. |
| Loading | Preserve structure where useful, use non-deceptive skeletons, announce loading sparingly, and never show a skeleton as empty content. |
| Empty/error/offline/stale | State includes what happened, what remains available, and a safe next action. Offline blocks protected writes and labels any last-known data. Stale is distinct from offline. |
| Uncertain outcome | Never pair with a generic retry that might duplicate a write. Explain that DineroQuest is checking the result and route to reconciliation. |
| Lesson UI | Fixed progress context and primary action; question body is the sole vertical scroll owner; feedback is explicit, respectful, bilingual, and concise: the result first, after a miss the correct answer, then the next action; the explanation is on request (`DQ-DEC-020`). During review the ordinary "Pregunta n de N" counter is replaced by the review label (`DQ-DEC-019`). v0.9 (`DQ-DEC-021`): after a miss the correct answer is shown by the revealed option, not by a line of text, at every text size, and the screen's reveal keeps the chosen and correct options in view; the spoken result still names it. The details control sits at the trailing end of the result row and wraps below it when they do not fit. |
| Review mode (v0.9, `DQ-DEC-021` D2) | Review is a mode, set apart without a count and without changing what is asked: the top bar's surface becomes `color.review.surface`; a returning question has a review band above its prompt (the review mark and "Repasemos esta pregunta", hidden from screen readers because the prompt already says it); it rises into place rather than sliding in; a correct answer to it shows "¡Ahora sí!" with the review mark beside the result; the progress fill's sweep is drawn in the review colour. Question order, wording, options, their order, and scoring never change in review. |
| Completion | Restrained celebration, semantic confirmation, and immediate next-step clarity. Motion never gates navigation. v0.9: the title, the completion mark with a placeholder shape celebration behind it (section 6, `DQ-ASSET-009`), and one action; no explanatory line. |

## 4. Interaction, layout, and responsiveness

Every full-screen route explicitly owns its safe area. Interactive top content respects the top inset. Fixed CTAs use bottom padding `max(bottom inset, 16)` and never sit beneath the home indicator, gesture bar, keyboard, or tab bar. Decorative background may bleed; interactive content may not.

Each screen has one primary vertical scroll owner. Onboarding uses a content scroll area with CTA outside; auth uses keyboard-aware scroll; path uses a single virtualized list; lesson uses question-body scroll with fixed progress/CTA; completion uses content scroll with fixed finish CTA; profile and policy use one scroll view. Do not nest vertical scrolling. Bottom sheets own scrolling only when open.

Phone portrait is the MVP layout. Rotation must not crash. On narrow screens retain 16pt outer gutters; on wide phones cap readable content at 640pt and center it. Layout changes at text scale or keyboard appearance must preserve the focused field, its label/error, and the primary action in view.

## 5. Accessibility

VoiceOver and TalkBack are first-class requirements. Focus order follows visual/reading order; focus moves to a modal title or destructive warning; answer result, completion, error, session-expiration, and uncertain-outcome changes are announced. Every icon control has a localized label; decorative art is hidden from the accessibility tree; meaningful images have localized descriptions.

Respect system reduced-motion preference. Use no timed questions, countdowns, streak-loss warnings, or animation-only feedback. **One exception (`DQ-DEC-015`):** while energy is 0, the out-of-energy notice may state the whole minutes until the next unit ("Podrás seguir en [minutes] min" since v0.9; it was "Siguiente energía en [minutes] min"), from the server's time. It appears nowhere else — never on a question, never while energy remains — updates at most every 15 seconds without motion, is not re-announced as it changes, and carries no urgency colour, styling, or language. Haptics can supplement feedback but never convey required meaning. Support dark mode, high text scales, and non-color communication on every active surface.

### 5.1 Motion roles (v0.7, `DQ-DEC-018`)

Durations are upper bounds. No control waits for motion to finish (`DQ-STATE-190`). Reduce Motion removes movement, scaling, and repetition, never information, and does not affect haptics.

| Token | Allowed motion | Reduce Motion |
| --- | --- | --- |
| `motion.press` | Face travels `depth` down, 80 ms, ease-out; back in 120 ms | Colour change only, no travel |
| `motion.select` | Selected badge scales 0.8 → 1, 140 ms, ease-out | Badge appears at full size |
| `motion.sheet.enter` | Feedback sheet rises 24 pt with fade, 220 ms, ease-out-cubic. Bottom sheet (v0.8): the scrim fades in place from 0 to 0.35, and the sheet translates up by its own height over the same 220 ms; leaving runs the reverse | Sheet appears; no rise, no fade. Bottom sheet: scrim and sheet appear and go at once |
| `motion.result.pop` | ✓ / ✕ badge scales 0.6 → 1.08 → 1, 260 ms, spring (damping 14) | Badge appears at full size |
| `motion.result.nudge` | Chosen-wrong option shifts ±6 pt three times, 240 ms total | No movement; the error fill and ✕ carry it |
| `motion.energy.delta` | The chip's number counts from the previous server value to the new one, 420 ms. No "−n" is drawn (v0.8, `DQ-DEC-019`) | The chip shows the new number at once |
| `motion.energy.pulse` | Chip scales 1 → 1.12 → 1, 300 ms, on spend and on crossing into low | None |
| `motion.energy.refill` | Ring completes and the energy-back banner settles in, 450 ms; no "+1" is drawn (v0.8) | Ring and chip show the new state at once |
| `motion.review.enter` | Review introduction fades in and scales 0.96 → 1, 250 ms (v0.8; it was a card sliding in) | The introduction appears |
| `motion.question.enter` | Existing 200 ms entrance (kept) | Existing: none |
| `motion.progress.fill` | Bar fill animates, 300 ms, ease-in-out (from 250) | Set directly (existing) |
| `motion.mark` | Geometric feedback mark draws or turns, 500–600 ms | Mark shown in its end state |
| `motion.option.settle` (v0.9) | The option the learner chose swells to 1.03 and back when the server says it is correct, 280 ms | No movement; the fill, ✓, and tick carry it |
| `motion.progress.sweep` (v0.9) | When the progress fill grows, a soft highlight travels along it once, 500 ms; in the review colour during review | None |
| `motion.banner.enter` (v0.9) | The energy-back banner rises 12 pt as it fades in, 320 ms, then its bolt pops (spring); replaces the 450 ms settle of `motion.energy.refill` for the banner | Banner shown at once |
| `motion.review.stagger` (v0.9) | In the review introduction, the title and line follow the mark by 150 ms, rising 12 pt over `motion.review.enter` | Introduction shown at once |
| `motion.celebrate` (v0.9) | The completion shapes spread from behind the mark and come to rest, 600 ms | Shapes shown at rest |

Every role above reads the system preference through one source that is read again whenever the app returns to the foreground, and a newly shown state starts from the last known answer, so turning Reduce Motion on in Settings applies to surfaces already on screen and to states that appear afterwards (v0.9; Part 10 iPhone QA 10.13).

### 5.2 Haptic signatures (v0.7, `DQ-DEC-018`)

Defined once in `src/lib/feedbackSignatures.ts`; every one is a supplement to text, an icon, and a screen-reader announcement, and the operating-system setting decides whether it plays.

| Event | Haptic | Note |
| --- | --- | --- |
| Option selected | `impactAsync(Light)` | |
| Correct answer | `notificationAsync(Success)` | existing |
| Incorrect answer | `notificationAsync(Error)` | D5; was Warning |
| Energy spent | `impactAsync(Light)`, 250 ms after the result haptic | only when the server's balance actually went down; never for a repeat that spent nothing |
| Energy becomes low | `notificationAsync(Warning)`, once per crossing | |
| Energy reaches 0 | `notificationAsync(Warning)` | |
| Energy refilled | `notificationAsync(Success)` | |
| Review starts | `impactAsync(Soft)` | |
| Lesson complete | `notificationAsync(Success)` | existing |

## 6. Asset governance

Production icon, splash, onboarding art, and unit art are **REQUIRED — NOT YET CREATED**. Polish Pass 01 (`DQ-DEC-018` D9, D10) adds original geometric feedback marks and an energy-symbol placeholder drawn as vectors in code; each is labelled a placeholder in the code and the Asset Registry, is never presented as final art, and `OA-008` stays open for production art. Polish Pass 02 adds one more interface icon of the same kind, an info mark (a circle with an "i") for the details control, recorded with the close and review icons (`DQ-ASSET-008`). Polish Pass 03 (`DQ-DEC-021` D5) adds a **provisional** completion celebration (`DQ-ASSET-009`): a ring of small coins and diamonds in brand tokens, drawn in code, with no character or mascot and nothing from another product's expressive assets; it is one replaceable component, to be swapped when the mascot system is approved. Development placeholders may use a simple DQ monogram, emerald field, mustard accent, and flat vector geometry; no stock-photo faces, national flags as identity, dollar-sign mascot, or imitation of another learning product.

Every asset requires an Asset Registry record before implementation use: ID, source, author/license, version, approval state, intended screens/states, light/dark variant, export requirements, and localized accessibility description. Production assets require explicit approval.

## 7. Naming, deviations, and versioning

Use `DQ-CMP-<category>-<name>` for reusable components, `color.<role>.<state>` / `space.<step>` / `type.<role>` for tokens, and `DQ-ASSET-###` for asset IDs. Design sources must link each frame/component to the applicable `DQ-SCR-###`, `DQ-STATE-###`, and Copy Deck entries.

A deviation from this system requires: affected IDs, reason, accessibility impact, light/dark treatment, approving human, version/date, and a link in `10_DESIGN_HANDOFF.md`. Do not silently change tokens or ship a one-off treatment as a new rule.
