# DineroQuest Design Handoff

**Version:** 0.7 · **Status:** ACTIVE — CANONICAL · **Updated:** 2026-10-02 (Polish Pass 02)  
**Editable design source:** [Canva Design Source Index](https://www.canva.com/d/KIpwg-6RfaG5YRz) in `DineroQuest — Product Design`.

## 1. Shared implementation treatment

All active screens use `09_DESIGN_SYSTEM.md`, `COPY_DECK.md`, and `04_SCREEN_STATE_MATRIX.md`. Light/dark tokens, 48pt targets, screen reader labels, scalable text, reduced motion, safe-area ownership, and non-color status treatment are mandatory. Every screen owns one vertical scroll area at most; forms use keyboard-aware scrolling; no CTA sits beneath keyboard/system insets.

| Shared treatment | State IDs | Requirement |
| --- | --- | --- |
| Loading | `DQ-STATE-003`–`005` | Skeleton/progress only where structure is known; announce pending state; prevent duplicate submit. |
| Error / unavailable | `DQ-STATE-071`, `090`–`094`, `140`–`142` | Explain scope and safe next action; no raw technical text. |
| Offline / stale | `DQ-STATE-107`, `115` | Read-only last-known presentation is labeled; protected write is blocked. |
| Uncertain outcome | `DQ-STATE-072`–`073` | Reconciliation replaces blind retry. |
| Session / destructive | `DQ-STATE-126`, `130`–`131` | Remove private data before sign-in; focus modal warning; explicit consequence. |
| Lesson feedback | `DQ-STATE-155`–`163`, `166`–`167` | Result text + icon + color; server result only. Under `DQ-DEC-015` a wrong answer does not end the attempt: the correct option is shown and the question returns later. |
| Energy (`DQ-DEC-015`) | `DQ-STATE-195`–`199` | Meter on the path, lesson start, and question header (`09` section 3 Energy). At 0: an information notice — title, "refills on its own", and the minutes to the next unit (`09` section 5 exception) — with start or check unavailable and the reason stated; the selection is kept. When energy is back: "Ya tienes energía. Puedes continuar." A re-asked question carries "Repasemos esta pregunta" above its prompt, read as part of it. Unknown energy: nothing shown. |
| Streak | `DQ-STATE-164`–`165` | Neutral/no-loss presentation; server-derived local day; no time-zone setting. |

## 2. Screen coverage

For every row, the frame group name is the Screen ID and the source reference is the Canva Design Source Index page group to be created/maintained. Fixed/scroll, safe area, keyboard, focus, accessibility, state, copy, and assets use the shared treatment above unless an exception is stated.

| Screen ID / name | Capability / flow | Layout and interaction notes | State / Copy / asset refs |
| --- | --- | --- | --- |
| `DQ-SCR-001` Startup | 001,005,032,039 / 001 | Non-scroll; centered status; no protected content before session resolves. | 003,090,126 / startup / icon placeholder |
| `DQ-SCR-002` Language | 001–003 / 002 | Scroll only at large text; language cards and continue CTA. | validation / language / none |
| `DQ-SCR-003` Onboarding | 001–003,010,033 / 003 | Scrollable content, fixed CTA; policies legible and reachable. | loading, policy unavailable / onboarding / `DQ-ONB-DEV-001` |
| `DQ-SCR-004` Account entry | 004,005,010 / 001,004,005 | Non-scroll normally; auth choices and policy links. | unavailable / account entry / none |
| `DQ-SCR-005` Register | 004,010,011,032,033 / 004 | Keyboard-aware form; CTA moves above keyboard; validation focus to first error. | validation, pending, error / registration / none |
| `DQ-SCR-006` Sign-in | 005,032,039 / 005 | Keyboard-aware form; password recovery visible. | validation, 071,090,126 / sign-in / none |
| `DQ-SCR-007` Recovery request | 007 / 006 | Keyboard-aware email form; non-enumerating confirmation copy. | validation, pending, error / recovery / none |
| `DQ-SCR-008` Reset password | 007 / 006 | Keyboard-aware secure form; expired-link state is distinct. | validation, unavailable / reset / none |
| `DQ-SCR-009` Learning path | 012–015,022,024,026–028 / 008,015 | Single virtualized path; sticky context permitted; refresh action. Polish Pass 02: the energy chip is in the trailing slot of the fixed top bar (`09` v0.8), not beside the title; the title has its own line. The out-of-energy state follows the title in its compact form; information notices are quiet lines. | loading, empty, 107,115,140,164–165,195–197,199 / path, energy / unit art required; energy glyph pending (OA-008) |
| `DQ-SCR-010` Lesson start | 013,014,016,023,026,027,039 / 009 | Scrollable lesson intro, fixed start CTA; disclose the energy rule (`scr010.rule`, `DQ-DEC-015`) before start, as a quiet information line. Polish Pass 02: the energy chip is in the fixed top bar, in the same place as on the path and the question; the out-of-energy state is a centred moment in the body; after a refusal at 0, start is unavailable with its reason. | loading, unavailable, offline / lesson start / unit art optional |
| `DQ-SCR-011` Question | 016,017,026,027,030,034 / 010 | Question body scrolls; fixed progress/submit; one selected answer only. Header: the top bar (`09` v0.8) with the ✕ exit control (accessibility label `DQ-SCR-013.leave`, 48 pt), a progress bar filled by questions answered correctly (`DQ-DEC-015`), and the energy chip; under it, "Pregunta n de N" in the first pass. During review (`DQ-STATE-198`, `DQ-DEC-019`) the counter is not shown: the review label ("Repaso", read as "Preguntas para repasar") takes its place and the bar takes the review tint. The first returning question is introduced by a centred moment that replaces the body, with "Empezar repaso" as the footer's primary action; each returning prompt is read as "Repasemos esta pregunta" (`DQ-CAP-030` criterion 3). At 0 energy the out-of-energy moment sits above the paused question and **Revisar respuesta** is unavailable with its reason. Options lock while an answer is checked and after the result; the next question enters with a short motion unless reduced motion is on (`DQ-DEC-012`). | 005,107,141,166–167,195–199 / question, energy / energy glyph pending (OA-008) |
| `DQ-SCR-012` Feedback | 018,026,037,038 / 011 | Fixed result/continue action. The result heading and **Continuar** are one panel in the fixed footer (inline at the largest sizes, `DQ-DEC-010`). Progressive disclosure (`DQ-DEC-020`): the panel shows the concise result (praise, or the incorrect state with the correct answer at once), the "¿Por qué?" details control, and **Continuar**. The explanation is not shown and not announced until the control is activated; it then opens in the bottom sheet (`09` v0.8) over the lesson, titled with the control's label, with focus on that title, the explanation next in reading order, and "Entendido" to close, which returns focus to the control. The control has a clear accessible label and hint and exposes expanded/collapsed state. **Deviation from the proposal's first wording (approved v0.6 of this row), recorded here:** the explanation opens in the bottom sheet rather than inside the panel, because growing the fixed footer would, at default text on a large phone, push the chrome past the `DQ-DEC-010` half-screen rule and move the top bar into the scroll content; the sheet keeps the panel's size fixed and the top bar in place. No energy cost is drawn in the panel (`DQ-DEC-019`). The chosen option is marked ✓ or ✗, and after a mistake the server-revealed correct option is marked ✓ and read as "Respuesta correcta" (`DQ-DEC-013`); the panel enters with a short motion unless reduced motion is on; a success or error haptic supplements the result; the result (and on a miss the correct answer) is announced once per result (`DQ-DEC-012`). | 155–158 / feedback / correct/incorrect icons required |
| `DQ-SCR-013` Exit confirm | 019 / 012 | Modal; focus title; destructive-ish leave action secondary to continue: **Seguir en la lección** first as the primary action, **Salir de la lección** after it in the destructive treatment (`DQ-DEC-012`). | pending / exit confirmation / none |
| `DQ-SCR-014` Completion | 020–022,024,030,034 / 013 | Scrollable result; fixed next-step CTA; restrained celebration. A success haptic supplements a confirmed completion (`DQ-DEC-012`). | 160,162–163,072–073 / completion / success icon required |
| `DQ-SCR-015` Restart attempt | 026 / 009–011 | **Retired for Slice 01 (`DQ-DEC-015`).** A wrong answer no longer ends an attempt; the route and its frames are removed. | — |
| `DQ-SCR-016` Reconciliation | 021,022,034,039 / 014 | Modal or independent interruption; non-dismissive while checking. | 072–073,090 / reconciliation / none |
| `DQ-SCR-017` Profile | 001,002,008,015 / 016 | Scrollable summary; private stats grouped semantically. | loading, stale, 164–165 / profile / none |
| `DQ-SCR-018` Edit profile | 001,008 / 016 | Keyboard-aware sheet/form; no time-zone control. | validation, pending / edit profile / none |
| `DQ-SCR-019` Settings | 009,010,043 / 017,018 | Scrollable settings list; destructive account action visually separated. | offline/stale / settings / none |
| `DQ-SCR-020` Policies/support | 010,043 / 017 | Scrollable resource list; external links announced. | resource unavailable / policies / none |
| `DQ-SCR-021` Delete account | 009,032,033 / 018 | Destructive, reauth first; confirmation names permanent consequences. | 130–131,072 / deletion / none |
| `DQ-SCR-022` Sign-out | 006,032 / 007 | Action/transition; no destructive confirmation required. | pending/error / sign out / none |
| `DQ-SCR-023` Feedback/support | 040,042 / 019 | Keyboard-aware text form; sensitive-information warning before input. | validation, pending, uncertain / support / none |
| `DQ-SCR-024` Offline/reconnect | 039 / 001,008,015 | Global embedded banner/sheet; no false success. | 107,115 / offline / offline icon required |
| `DQ-SCR-025` Session expired | 005,032 / 001,005,015 | Global interruption; remove data and send to sign-in. | 126 / session / none |
| `DQ-SCR-026` Error boundary | 039,040 / 001 | Global interruption; recovery/support routes; no diagnostics. | 090–094 / error / none |

## 3. Deliberate deviations and exclusions

`DQ-SCR-027` is blocked; `DQ-SCR-028`–`030` are deferred and must not be designed as active MVP frames. DQ-CAP-045 time-zone preference is deferred. DQ-CAP-027 refill is time-based only (`DQ-DEC-015`); no refill action, purchase, or advertisement is designed. Each Canva frame must record screen ID, relevant state coverage, Copy Deck keys, asset IDs, and any deviation record before engineering handoff.

### 3.1 Recorded deviations and design-system changes

| Record | Affected IDs | Treatment | Approval |
| --- | --- | --- | --- |
| `DQ-DEC-010` — deviation from `09` sections 3 and 4 | `DQ-SCR-002`–`006`, `010`–`012`, `014`–`016`; `DQ-STATE-060`, `187`, `188` | When the fixed header and footer would take more than half of the available height (largest text sizes, keyboard excluded), both join the scroll content — header first, footer last. Below that share the fixed layout is unchanged. Every control remains reachable by scrolling; the primary action is not always in view at those sizes. No light/dark difference. | Hector Davila — Product Owner, 2026-09-30 |
| `DQ-DEC-014` — `09` v0.5 token change, not a deviation | Every active screen | Dark `color.border.default` `#6F6C65`; light `color.feedback.success` `#0E8760` (the primary green); new `color.border.divider` (`#E5E0D8` / `#48453E`) for the header and footer separators, the dialog outline, and the explanation card only. | Hector Davila — Product Owner, 2026-10-01 |
| `DQ-DEC-012` — Duolingo interaction-flow parity (direction) | `DQ-SCR-011`–`014` | Parity gaps with no governance conflict are implemented as recorded in the rows above; conflicting ones await decisions in `DUOLINGO_PARITY_GAP_ANALYSIS.md` section 3. Not a deviation from `09`: haptics and motion follow `09` section 5. | Hector Davila — Product Owner, 2026-09-30 |
| `DQ-DEC-009` — `09` v0.4 token change, not a deviation | Every active screen; `DQ-STATE-072`, `185`, `192` | Light values only: `color.action.primary` `#0E8760`, `color.border.default` `#948F88`, `color.action.secondary` `#BC8600`, each darkened from its v0.3 value to meet WCAG 2.2 AA. Dark values unchanged; the dark `color.border.default` boundary remains under 3:1, open for a decision. Any design-source frame that uses the v0.3 light values needs updating (not checked by Claude Code). | Hector Davila — Product Owner, 2026-09-30 |
