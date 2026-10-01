# Duolingo Interaction-Flow Parity — Gap Analysis (Slice 01)

**Status:** PROPOSAL — NOT AUTHORITATIVE. Prepared by Claude Code, `DQ-AI-015`, 2026-09-30, at
`bba7aeb`. Nothing here changes scope, a flow, a state, or a decision until the Product Owner
approves it and the governing document is updated. Direction recorded as `DQ-DEC-012`.

**Benchmark basis.** Duolingo's public iOS/Android app, from widely documented behaviour. Two
points were checked against current sources: hearts were replaced by an "energy" system in 2025
([Duolingo blog](https://blog.duolingo.com/duolingo-energy/)), and the first lesson is played
before an account is requested ([UserGuiding teardown](https://userguiding.com/blog/duolingo-onboarding-ux)).
Items marked *(verify)* were not re-checked against a current build and should be confirmed on a
device before they drive a decision. Duolingo's assets, code, trademarks, and content are not
copied; only interaction patterns are compared.

**Classes.** **GAP** — implementation gap, no documented DineroQuest reason: parity is the
direction. **REQ** — required difference: a canonical requirement or approved decision
demands it. **INT** — intentional difference: DineroQuest-specific and low cost to keep.
**DEC** — needs a Product Owner decision, usually because parity conflicts with governance.

**Evidence available.** Emulator E2E runs through `DQ-AI-014`. **No physical-device result is
recorded** (`DEVICE_QA_CHECKLIST.md` iPhone column is empty); nothing below cites device evidence.

## 1. Gap table

| ID | Area | DineroQuest now (`bba7aeb`) | Duolingo | Proposed DineroQuest | Class | Screens / files | Governance | Test impact |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P-01 | First launch | Neutral startup, then language choice (Spanish preselected) | Splash, "Get started" / "I already have an account", then course choice | No change: language choice is the course-choice analogue | INT | `DQ-SCR-001`, `002` | `DQ-CAP-001` | — |
| P-02 | Onboarding sequence | Language → one onboarding screen → account entry → register → path | Course → motivation → level → daily goal → notification prompt → first lesson | No motivation, goal, or notification steps | REQ | `DQ-SCR-003` | Charter (no coercive engagement); `07` §13 data minimisation; XP/streak excluded in Slice 01 (`DQ-DEC-006`) | — |
| P-03 | Account timing | Account required before the first lesson | First lesson before any account; sign-up prompts escalate later | Anonymous first lesson converted at registration (Supabase anonymous sign-in) | DEC | `DQ-FLOW-001`–`004`, `009`; auth, RLS | **Conflict:** `02` §7 "Anonymous trial before registration — DEFERRED"; `DQ-CAP-005` excludes anonymous access; consent timing `DQ-CAP-011`; requires `02` §12 scope change | New auth/RLS/pgTAP suites; E2E flows 01–05 |
| P-04 | Lesson entry | Path row → full lesson-start screen with the rule, then **Comenzar lección** | Tap a path node → popover with **Start** → lesson | Popover or sheet on the path carrying title, length, and the `DQ-DEC-001` rule | DEC | `DQ-SCR-009`, `010`; `learn.tsx`, `lesson/[id]/index.tsx` | `04` defines `DQ-SCR-010` as a screen with its own states; `10` layout note; the rule disclosure (`DQ-DEC-001`) must survive | Flows 04–09, tour 07–08 |
| P-05 | Question header | "Pregunta 1 de 3" text; **Salir de la lección** text button at top right | ✕ at top left, progress bar, energy at right | ✕ (labelled "Salir de la lección") at top left, progress bar, counter kept as a caption | GAP | `DQ-SCR-011`; `question.tsx`, new `IconButton`, `ProgressBar` | None; `09` §5 icon controls must be labelled | Component tests; tour 09 checks labels and 48 dp |
| P-06 | Answer selection | Radio rows; no auto-submit; submit disabled with a stated reason; options still look tappable after the result | Tiles; no auto-submit; **Check** disabled until a choice; choices locked after checking; chosen answer coloured | Keep; after the result, lock the options (disabled) and mark the chosen one ✓ or ✗ plus a border | GAP (lock and mark) / INT (stated reason) | `ChoiceRow.tsx`, `question.tsx` | `DQ-FLOW-010` (no auto-submit; an accepted answer is not withdrawn) | Screen tests |
| P-07 | Correct feedback | Result card inline **below the options** inside the scroll area; only **Continuar** is fixed | Bottom banner slides up with praise and **Continue**; sound; haptic | Fixed bottom panel holding the result heading and **Continuar**; the explanation follows the options in the scrolling body, which scrolls to it; short slide-up (none under reduced motion); success haptic. *Implemented this way after the emulator run showed a long explanation inside the panel pushed Continuar out of view (`DQ-AI-015`).* | GAP | `DQ-SCR-012`; `question.tsx`, `AnswerResult.tsx` | Supported: `10` `DQ-SCR-012` "Fixed result/continue action"; `DQ-DEC-010` still moves it inline at the largest sizes | Screen tests; tour 12, 14 |
| P-08 | Incorrect feedback | Same card, ✗, "No es la respuesta correcta. Veamos la idea clave." and the explanation | Red banner, "Correct solution: …", **Continue**; the item returns later | Same panel as P-07 with a gentle warning haptic; chosen option marked ✗ | GAP | as P-07 | — | as P-07 |
| P-09 | Correct solution shown | The server returns only `is_correct` and the explanation | Shows the correct answer after a mistake | Return `correct_option_index` from `submit_answer` **after** the answer is recorded, and mark that option | DEC | migration, `lessons.ts`, types, `question.tsx` | `07` §7.2 answer-key exposure rules; migration and pgTAP required | pgTAP, lesson-loop tests |
| P-10 | Explanation | Always shown, correct or incorrect | Usually none for a correct answer | Keep | REQ | — | `DQ-FLOW-011` steps 3 and 7; `DQ-CAP-018` | — |
| P-11 | Continue | Fixed footer button | Button inside the feedback banner | Inside the P-07 panel | GAP | with P-07 | — | Flows 04–06 use the same test ID |
| P-12 | Progress | Text only | Animated progress bar | Bar filled by answered questions, animated only when motion is allowed; text kept | GAP | with P-05 | `09` §3 Progress | Component test |
| P-13 | Transitions | Stack transitions only; the next question swaps in place | Next exercise slides in; banner slides up; bar animates | Short enter motion for the next question, the panel, and the bar; none under reduced motion; never blocks a control | GAP | `question.tsx`, `useReducedMotion` | `09` §5; `DQ-STATE-190` (motion never gates navigation) | Reduced-motion tests; E2E reduced-motion condition |
| P-14 | Attempt ending | First wrong answer ends the attempt → "Este intento terminó" → immediate retry | Mistakes cost energy; missed items return at the end *(verify)*; the lesson continues | Keep | REQ → DEC if parity is wanted | `DQ-SCR-015` | **Conflict:** `DQ-DEC-001` (single mistake ends the attempt), `DQ-DEC-002` (no refill), `DQ-FLOW-011` step 6 (no heart deducted) | — |
| P-15 | Completion | Restrained: "¡Lección completada!", static ✓, next step | Celebration animation, XP, accuracy, time, streak | Keep; add a success haptic | REQ (+ GAP haptic) | `DQ-SCR-014`; `complete.tsx` | `DQ-CAP-020` "restrained"; `09` §3; XP and streaks excluded in Slice 01 | Screen test |
| P-16 | Quit dialog | Destructive **Salir de la lección** first and prominent; **Seguir en la lección** as plain text below | "Keep learning" primary; "End session" secondary | **Seguir en la lección** primary and first; **Salir** secondary-destructive below | GAP | `DQ-SCR-013`; `ConfirmDialog.tsx` | Supported: `10` `DQ-SCR-013` "leave action secondary to continue" | Component test; flow 06 |
| P-17 | Quit consequence | Accepted answers kept; a confirmed attempt resumes ("Continúas donde te quedaste") | Progress in the lesson is lost | Keep | REQ | — | `DQ-DEC-006` (resumable attempts), `DQ-FLOW-012` | — |
| P-18 | Navigation constraints | Swipe-back disabled in a lesson; Android Back opens the quit dialog | Same | No change | — (parity) | — | `06` §6.2 rules 8–9 | — |
| P-19 | Loading | One announced loading line | Full-screen loading with illustration and tips *(verify)* | Keep for Slice 01 | INT | — | Art requires the Asset Registry (`09` §6) | — |
| P-20 | Errors | Truthful taxonomy; uncertain outcomes offer only **Comprobar de nuevo** | Generic error, retry | Keep | REQ | — | `03` §5.2–5.3; `DQ-STATE-072` | — |
| P-21 | Keyboard | Only registration and sign-in use it; keyboard-aware forms | Typed exercises use it; not in Slice 01's question types | No change | — | — | — | — |
| P-22 | Haptics | None | Haptics on results *(verify)* | Success on correct and on completion; warning on incorrect; never the only signal | GAP | new `src/lib/haptics.ts`, `expo-haptics` | Permitted: `09` §5 "Haptics can supplement feedback but never convey required meaning" | Mocked unit tests |
| P-23 | Sound | None | Correct and incorrect sounds, with a setting to turn them off | Optional sounds behind a setting | DEC | assets, settings | Assets need Asset Registry approval (`09` §6); no settings surface in Slice 01 | — |
| P-24 | Energy / XP / streak in header | None | Energy, streak, gems | Keep | REQ | — | `DQ-DEC-002`, `DQ-DEC-006` | — |
| P-25 | Returning user | Neutral startup → path | Home path | No change | — (parity) | — | — | — |
| P-26 | Accessibility | Labels, focus moves, announcements, large text, non-colour results | Comparable | Keep; the new ✕, bar, panel, and locked options follow the same rules | REQ | new components | `09` §5; `DQ-STATE-185`–`193` | Tour label, 48 dp, and clipping checks |

## 2. Implemented in `DQ-AI-015` (GAP rows only)

P-05, P-06 (lock and mark), P-07, P-08, P-11, P-12, P-13, P-15 (haptic only), P-16, P-22. Each is
either required by an existing canonical line (`10` `DQ-SCR-012`, `DQ-SCR-013`) or permitted by
one (`09` §3, §5) and conflicts with nothing. No copy key is added: the ✕ control reuses
`DQ-SCR-013.leave` as its accessibility label. Duolingo keeps a short correction in its banner;
DineroQuest's explanations run to several sentences, so only the heading and **Continuar** are
in the fixed panel and the explanation scrolls in the body — as `10` `DQ-SCR-012` reads
("explanation scrolls at large text") — which keeps **Continuar** in view.

## 3. Decisions needed from the Product Owner

**Decided 2026-10-01** (Hector Davila): P-09 approved and built (`DQ-DEC-013`). P-04 keep the
lesson-start screen for now. P-03 not in Slice 01. P-23 planned (`OWNER_ACTIONS.md` OA-006,
OA-007). P-14 replaced by an energy system built into Slice 01 (`DQ-DEC-015`, record approved
2026-10-01; implemented in `DQ-AI-017`, which also closes P-24 for energy — streak and gems
remain out). O-3, O-4, O-6 approved and built (`DQ-DEC-014`). O-5, O-7
approved and built (`COPY_DECK.md` v0.9). O-1 kept open for the iPhone pass. The table below is
the original proposal.

| ID | Decision | Recommendation |
| --- | --- | --- |
| P-03 | Anonymous first lesson before registration | Decide deliberately: highest parity impact, but it is a scope change touching auth, RLS, consent, and privacy |
| P-04 | Replace the lesson-start screen with a path popover | Approve if the rule disclosure stays visible before **Start** |
| P-09 | Show the correct answer after a mistake | Approve; it teaches better and the answer is already recorded when it is revealed |
| P-14 | Keep the one-mistake attempt, or move to Duolingo-style continuation | Keep for Slice 01 (`DQ-DEC-001`); revisit with beta evidence |
| P-23 | Answer sounds | Defer until assets and a settings surface exist |

## 4. Open observations (investigated, not changed)

| # | Observation | Finding | Proposal |
| --- | --- | --- | --- |
| O-1 | Duplicate `/signup` (`DQ-AI-013`) | Auth audit log: `user_signedup` and `login` at 08:39:31 UTC, then `user_repeated_signup` at 08:40:44 for the **same hand-named address** (`e2e+try…-a@example.test`), 13 minutes before the first recorded run and before the runner — which generates unique addresses — was committed. In the app, `signUp` is behind a single-flight guard, reconciliation signs in and never signs up, and Enter on the password field does not submit. | A second manual registration of the same test address while the flows were being written. Close as a test-harness artifact; keep checklist step 1.8's watch until the device run. |
| O-2 | React "state update on a component that hasn't mounted yet" | 1 of 386 flow logcats (2026-09-30); no component stack. Startup hooks update state only from effects; no startup code changed since `7ce8213`. Development-only LogBox toast. | Likely library-internal during a development render. Keep observing; no change. |
| O-3 | Dark default boundary 1.64–1.88:1 | `#48453E` → `#6F6C65` (OKLCH lightness, hue and chroma kept) gives canvas 3.43:1, raised 3.00:1. | Approve `#6F6C65` as `DQ-DEC-009`'s dark counterpart. |
| O-4 | Success green differs from the button green | `color.feedback.success` `#1E8F67` vs `color.action.primary` `#0E8760`; as a mark, `#0E8760` also scores higher (raised 4.05 → 4.51:1). | Set `color.feedback.success` light to `#0E8760`. |
| O-5 | `state.071.registrationNotConfirmed` wording | "We couldn't confirm an account with these details. You can try creating it again." If the address already has an account, "creating it again" leads to a duplicate error. | ES "No pudimos confirmar una cuenta con estos datos. Revisa tu correo y contraseña, o intenta iniciar sesión." / EN "We couldn't confirm an account with these details. Check your email and password, or try signing in." — keeps non-enumeration. |
| O-6 | Heavier dividers after `DQ-DEC-009` | Header, footer, and dialog lines use `color.border.default`, now `#948F88`. Dividers identify no control, so WCAG 1.4.11 does not apply to them. | Add `color.border.divider` = `#E5E0D8` light / `#48453E` dark for non-interactive lines only; control boundaries keep `#948F88`. A new token needs approval (`09` §7). |
| O-7 | `DQ-SCR-002.helper` "Puedes cambiarlo después en tu perfil." | Slice 01 has no profile surface; the language can be changed only on the registration form. | Approve a Slice 01 wording, e.g. "Puedes cambiarlo al crear tu cuenta." / "You can change it when you create your account." |
