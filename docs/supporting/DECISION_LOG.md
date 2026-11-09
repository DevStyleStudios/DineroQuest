# DineroQuest Decision Log

**Purpose:** Permanent record of material, human-approved DineroQuest decisions. This log is authoritative only for an entry that is `APPROVED` and linked by its governing canonical document. It does not open the implementation gate.

## DQ-DEC-024 — Account copy approved as working copy; XP on Learn and Profile; diagnostics direction; CLI pin

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-024` |
| Date | 2026-11-09 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `BETA_WP4_CHECKPOINT.md` section C; `BETA_XP_SPEC.md`; `04` section 7; `09` v0.10; `10` v0.9; `BETA_ANALYTICS_DIAGNOSTICS.md` section B4; `MIGRATION_LEDGER.md` "Local stack versions" |
| 1. Push | APPROVED and done: the six commits `5917c90`…`0a90ca5` pushed to `origin/slice-01/beta-critical` (normal push, after checking the branch, remote, commits, tree, diff, and for secrets). `main` and `slice-01/step-1-environment` untouched. |
| 2. Account copy | The WP4 copy table is **approved as working copy**, with: **"Términos de uso"** in Spanish and **"Terms of Use"** in English when the named document is meant (C3; amends the English casing in `DQ-DEC-023` item 3); the shorter navigation labels **"Privacidad y términos" / "Privacy and terms"** kept. The consent wording must be reviewed against the final privacy policy and terms before external beta. Claude Code, for consistency, also capitalised the English row label "Privacy Policy" (it names the document, as in the consent sentence); flagged for the owner. |
| 3. XP "no money value" line | Checked: **required.** `03` `DQ-FLOW-013` ("XP must be identified as nonredeemable and must not imply financial value where clarification is needed"), `05` `DQ-CAP-024` criterion 4, and `04` `DQ-STATE-162`. Retained on Profile only. |
| 4. XP placement | **XP total on both Learn and Profile**; the Learn display compact and accessible. Consistent with `04` section 7 (no deviation); `09` and `10` record the leading-slot placement. |
| 5. Diagnostics | **Platform crash reports plus the `error_shown` event** accepted as the initial direction, instead of a separate custom error record. Collection stays disabled until configuration, the privacy review (OA-003), and the owner's approval are complete. |
| 6. Supabase CLI | **Pinned to 2.119.0 on the beta branch** (every documented and scripted invocation names the version; a unit test enforces it). The QA checkout, its tooling, containers, and database are untouched and reconciled after Part 11. The Postgres difference (QA 17.6.1.171, beta 17.11.0.002) and its effect on evidence are documented. |
| 7. Continue building | In the isolated worktree and database: finish the account screens, update the E2E flows for the tab bar and run the emulator suite, build the six-unit path and other unblocked beta requirements, continue preparing the lesson drafts. Push completed work to the beta branch after verification; no merge to `main`. |
| Limits | Unchanged from `DQ-DEC-022` item 9: no analytics enabled, no policy published, no testers invited, no spending, no release; lesson content stays marked unreviewed; device QA and reviews are recorded only with evidence. |
| Documents changed | This log; `BETA_WP4_CHECKPOINT.md`; `BETA_XP_SPEC.md`; `09` (v0.10); `10` (v0.9); `BETA_ANALYTICS_DIAGNOSTICS.md`; `MIGRATION_LEDGER.md`; `README.md`; `CLAUDE.md`; `BETA_FAST_TRACK_PLAN.md`; `AI_EXECUTION_LOG.md` (`DQ-AI-027`). |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-11-09 (items 1–6 of the third follow-up directive). |

## DQ-DEC-023 — Navigation, terms naming, curriculum target, XP rule, streaks deferred, analytics preparation

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-023` |
| Date | 2026-11-09 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `02_MVP_SCOPE.md` sections 5, 6, 12, 14.4; `05_FEATURE_LEDGER.md` `DQ-CAP-024`, `DQ-CAP-028`; `06_ARCHITECTURE.md` section 6.1; `BETA_WP4_CHECKPOINT.md`; `BETA_FAST_TRACK_PLAN.md` sections 4–7 |
| 1. Beta branch push | APPROVED and done: `slice-01/beta-critical` pushed as a new remote branch (`55d8155`), after checking the branch, commits, files, and for secrets. `main` untouched. |
| 2. Navigation | **Two tabs, Learn and Profile**, as `06` section 6.1 specifies (checkpoint option N1). |
| 3. Terms naming | **"Términos de uso" / "Terms of use"**, used consistently, including the existing registration and consent strings. The rest of the WP4 copy table is **not yet approved**; the owner reviews it in full first. Account-screen work may proceed with working copy clearly marked pending. |
| 4. Curriculum | **Six lessons remain the working beta target.** Taxes, Investing, and Remittances are drafted for human financial and language review and stay drafts, never presented to testers as reviewed. The smaller beta (`BETA_FAST_TRACK_PLAN.md` section 4, option B) stays documented as a contingency; any change follows `02` section 12. |
| 5. XP rule | **10 XP for the first accepted completion of a lesson; 0 for any later completion**, decided server-side with duplicate protection, in the simplest form consistent with `DQ-CAP-024`. |
| 6. Streaks | **`DQ-CAP-028` is deferred beyond the first external beta.** This is a scope decision through `02` section 12: the `02` classification and the `05` implementation status become `DEFERRED` under this record's explicit authority. It records no implementation or verification. `DQ-DEC-004` stays the recorded mechanism should streaks return; `DQ-CAP-045` stays bound to it and is unchanged. |
| 7. Analytics and diagnostics | Claude Code may prepare the minimal analytics implementation **with collection disabled**, and documents each event or derived measure, its purpose, fields, and the outstanding review. Diagnostics: proposal only; neither the custom error record nor any third-party collection is enabled. |
| 8. Isolated development database | Beta development may use a separate local Supabase stack, verified isolated before any migration; the QA stack and database are not reset or altered. |
| Limits | Unchanged from `DQ-DEC-022` item 9. |
| Documents changed | This log; `02` section 5 (`DQ-CAP-028` row) and 14.4; `05` (`DQ-CAP-028` row and record, sections 9.1, 11, 13, 14); `CLAUDE.md`; `MIGRATION_LEDGER.md`; `BETA_FAST_TRACK_PLAN.md`; `BETA_XP_SPEC.md`; `AI_EXECUTION_LOG.md` (`DQ-AI-026`). |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-11-09 (items 1–8 of the follow-up directive). |

## DQ-DEC-022 — Beta-critical work authorized; fast-track targets; DQ-AI-024 items accepted

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-022` |
| Date | 2026-11-09 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `00_PROJECT_INDEX.md` section 3; `02_MVP_SCOPE.md` sections 5, 6, 9, 11, 12, 14; `05_FEATURE_LEDGER.md` section 11; `11_TEST_STRATEGY.md`; `12_RELEASE_AND_OPERATIONS.md` section 4; `docs/supporting/BETA_FAST_TRACK_PLAN.md` |
| 1. Push | APPROVED and done: `a9ebf82..b6a09a6` to `origin/slice-01/step-1-environment` as a fast-forward. `main` untouched. |
| 2. `DQ-AI-024` items | ACCEPTED, subject to the owner's iPhone QA (checklist Part 11) and gate C: (1) the Reduce Motion hook seeds new instances from the last known answer; (2) the reveal rule applies at every text size; (3) the correct-option tick and border also mark a chosen correct answer; (4) the three motion variations — the review introduction replaces the lesson body and fades/scales in with its mark springing and words staggered (no fade-out of the body), the completion screen has no bar to pulse (the last fill gets the sweep on the question screen), and the energy-back bolt pops rather than fills; (5) `energy.nextA11y` is retired after a reference check (Copy Deck v1.4). A Part 11 failure reopens the affected item. |
| 3. Authorization | The implementation gate is extended from Slice 01 to **beta-critical work**: what is needed to meet `02_MVP_SCOPE.md` section 9 for a controlled external beta, limited to approved capability IDs and their existing flow, state, and acceptance specifications, plus `DQ-CAP-024` XP (item 5). The `DQ-DEC-006` Slice 01 exclusions of XP, sign-out, profile, and multi-unit content no longer apply to that work; published-lessons-only (no empty or fake units) still applies. AI controls are unchanged: `slice-01/...` branches, no push without the owner's approval, no merge to `main`, `Assisted-by: Claude Code`, every session in `AI_EXECUTION_LOG.md`. |
| 4. Targets | A **beta-candidate build by 2026-12-11** and a **controlled external beta in the week of 2027-01-11**, earlier if feasible. Targets are not permission to skip any beta-entry requirement, evidence rule, or review. A controlled external beta is not a public store launch (`02` section 10, `DQ-DEC-005`). |
| 5. XP | `DQ-CAP-024` stays in the beta plan with the simplest implementation that meets its criteria. The award amount and rule are an open owner decision (recommendation in the plan). |
| 6. Streaks | `DQ-CAP-028` is **deferred for beta**: not designed, built, or collected. `DQ-DEC-004` stays the recorded mechanism should streaks return. No `activity_days` write and no time-zone input. The classification and status edits in `02` section 5 / 14.4 and `05` are **not yet applied**; they follow the owner's confirmation of the scope-change record. |
| 7. Analytics and diagnostics | Recommendations only (plan sections 6 and 7). **No collection is enabled** before the owner's decisions and the legal/privacy review `DQ-DEC-003` requires. |
| 8. Curriculum | The six-lesson beta floor (`02` section 6, `DQ-DEC-005`) is **unchanged**. A smaller beta is compared in the plan; any change goes through `02` section 12. |
| 9. Limits | No spending, policy publication, tester invitation, or public deployment without the owner's approval. No device, screen-reader, two-account, localization, or gate C result is claimed or recorded except as the owner reports it. No `05` status changes except under the owner's explicit authority. |
| Alternatives considered | External beta on 2026-12-11 (rejected as not achievable under the beta-entry requirements: `BETA_FAST_TRACK_PLAN.md` section 2); a reduced-scope beta by 2026-12-11 (not chosen; comparison in section 4). |
| Documents changed | This log; `00_PROJECT_INDEX.md` section 3; `CLAUDE.md`; `COPY_DECK.md` v1.4; `BETA_FAST_TRACK_PLAN.md` (new); `OWNER_ACTIONS.md`; `AI_EXECUTION_LOG.md` (`DQ-AI-025`). |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-11-09 ("Proceed with the DineroQuest fast-track plan", items 1–7). |

## DQ-DEC-021 — Polish Pass 03 decisions D1–D6 and authorization

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-021` |
| Date | 2026-10-05 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `POLISH_PASS_03_PROPOSAL.md` sections C–E; `04_SCREEN_STATE_MATRIX.md` `DQ-STATE-196` (to be amended in the implementation); `09_DESIGN_SYSTEM.md` section 5.1; `10_DESIGN_HANDOFF.md` `DQ-SCR-012`; Asset Registry |
| D1. Zero energy | APPROVED. `DQ-STATE-196` is amended so the blocking state need not state the "1 every 30 minutes" rule. It communicates the blocked state, the time until the next usable energy, and the immediate action; the full refill rule lives in the energy explainer. Bilingual and accessibility parity preserved. |
| D2. Review count | APPROVED: no numeric review count. No client-derived "1 of N" and no server work for counting. Review is set apart by review-specific visual, progress (without a number), transition, success feedback, and header/shell treatment. Question order, wording, scoring, and answer order do not change in this pass. |
| D3. Correct-answer line | MODIFIED from the recommendation. The visible "Respuesta correcta: [answer]" / "Correct answer: [answer]" line is removed at **all** text sizes; learner-facing behaviour does not depend on font size. The correct option stays clearly identifiable visually, not by colour alone; after a miss it is brought into view or otherwise remains discoverable at the largest supported text size; VoiceOver still announces the correct answer explicitly. If that cannot be done reliably at the largest size without duplicate visible copy, Claude Code stops and returns it as an owner decision. |
| D4. Gate C scope | APPROVED with a clarification. For Polish Pass 03, gate C's "prototype-y" judgement applies to the **lesson loop only**; it is never to be represented as the whole application being product-like. The path/home surface remains a known larger redesign item outside this pass. |
| D5. Completion celebration | APPROVED as a temporary placeholder: restrained and shape-based; no mascot or character; registered as provisional placeholder artwork; nothing copied from Duolingo's expressive assets; a Reduce Motion fallback; easy to replace when the mascot system arrives. |
| D6. Authorization | AUTHORIZED as scoped, with the copy checkpoint approved before implementation. First: push the completed checkpoint as a normal fast-forward (done: `721f76a..a9ebf82`, local and origin matched). Included: the email-field descenders; the progress bar to 16 dp; "¿Por qué?" toward the right; the visible correct-answer line removed with visual and screen-reader clarity kept; a shorter zero-energy state; motion for correct answer, energy refill, entering Review, and completion; stronger Review differentiation without changing content, scoring, wording, or answer order; the placeholder celebration. Excluded: path/home redesign; account management and sign-out; mascot integration; answer shuffling; question rewording; server or database changes unless a genuine blocker is found and reported first. |
| Acceptance | Gate A: full checks and the full emulator matrix pass; the progress bar measures 16 dp; no clipping, target-size, or contrast regression; Reduce Motion removes timing from every new motion; no server behaviour changed. Gate B (iPhone): email descenders; progress bar; correct-answer presentation; "Why?" placement; the four motion states; Reduce Motion; VoiceOver; dark + largest text in full. Gate C, lesson loop only: the five existing ratings stay ≥ 8; right-answer feedback, Review start, returning Review question, zero energy, and completion each "Product"; the returning question feels intentionally like Review; the lesson loop judged no longer prototype-y. |
| Alternatives considered | D2 (b) client-derived count, (c) server count; D3 keeping the line at the largest sizes. |
| Documents changed | This log; `POLISH_PASS_03_PROPOSAL.md`; `POLISH_PASS_03_CHECKPOINTS.md` (copy checkpoint). `04`, `09`, `10`, `COPY_DECK.md`, and the Asset Registry change in the implementation. |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-10-05. |

## DQ-DEC-020 — Explanation disclosure, post-QA commits, QA build, Polish Pass 02 authorized

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-020` |
| Date | 2026-10-02 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `POLISH_PASS_02_PROPOSAL.md` section E; `03_USER_FLOWS.md` `DQ-FLOW-011`; `05_FEATURE_LEDGER.md` `DQ-CAP-018`; `10_DESIGN_HANDOFF.md` `DQ-SCR-012`; `11_TEST_STRATEGY.md` sections 3 and 11.2 |
| 1. Explanation behaviour | Progressive disclosure. The learner must have access to the explanation; it need not be visible by default. Correct: concise result or praise, an optional accessible details control, the explanation only after activation. Incorrect: a concise incorrect state, the correct answer shown at once, the same details control, the explanation only after activation. **The hidden explanation is not announced automatically** when an answer is submitted; screen-reader and sighted users get equivalent disclosure. The control has a clear accessible label, exposes expanded/collapsed state, reveals the explanation, and makes it available in a logical reading order. The explanation content is kept. `DQ-FLOW-011`, `DQ-CAP-018` criteria, and `10` `DQ-SCR-012` are amended accordingly (criteria text only; no status change). This replaces the proposal's E1 recommendation to keep announcing the explanation. |
| 2. Post-QA commits | `cb15a3e`, `badf9f8`, `58c2707` are kept. The uncommitted state found on top of them is preserved first, then the files are restored, the four accessibility assertions retired with `AnswerResult` are restored against the component that owns the behaviour, and the suites are run before anything new is pushed. No force push without reporting first. **Gate B stays attributed to the effective `80f8da4` code exercised on the iPhone**; the post-QA fixes are not device-verified until a targeted recheck. |
| 3. QA build identifier | "Expo Go development session via Metro; no EAS build", effective baseline `80f8da4`. The Expo Go version was not captured and is recorded as not stated. |
| 4. Polish Pass 02 | Authorized after repository reconciliation, in the direction of the proposal: stable top HUD, corrected modal/scrim, progressive-disclosure explanations, simplified feedback sheet, no visible floating energy cost and no cost line in the sheet (accessible energy feedback kept), two notice weights, a review presentation without the ordinary counter, less prose, stronger hierarchy and composition, copy tightening. Client-side unless a genuine server or database need is found and reported. Learner-facing copy goes through a checkpoint before implementation. Account management is not part of this pass. |
| Gates | A: PASS for the `80f8da4` verification baseline. B: PASS for the recorded iPhone scope at effective `80f8da4`. C: NOT PASSED. |
| Registration anomaly | Recorded as observed: `Hectortest@test.test` is not in local account state or logs, so "already existed" is not supported; the local Supabase restart shortly before is a plausible, unproven explanation for the uncertain outcome; no registration defect is established; no registration change. |
| Alternatives considered | Keep announcing the explanation (proposal E1); revert the post-QA commits. |
| Documents changed | This log; `DEVICE_QA_CHECKLIST.md`; `POLISH_PASS_02_PROPOSAL.md`; `POLISH_PASS_02_CHECKPOINTS.md`; `AI_EXECUTION_LOG.md` (`DQ-AI-021`); `03` `DQ-FLOW-011`, `05` `DQ-CAP-018` criteria 2 and 5, `10` `DQ-SCR-012` (amended ahead of the Polish Pass 02 code, which still shows the explanation in the body until that pass lands). |
| Approval record | Hector Davila, explicit decisions in the owner's directive of 2026-10-02 ("Repository reconciliation + Polish Pass 02 Authorization"). |

## DQ-DEC-019 — Owner directions from the Polish Pass 01 iPhone QA

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-019` |
| Date | 2026-10-02 |
| Status | APPROVED — direction only. The canonical-document amendments it needs (`03` `DQ-FLOW-011`, `05` `DQ-CAP-018` criteria wording, `10` `DQ-SCR-012`, `COPY_DECK.md`) are proposed in `POLISH_PASS_02_PROPOSAL.md` sections A.3 and E (E1) and are not made until the owner approves their wording. No implementation is authorized by this entry. |
| Decision owner | Hector Davila — Product Owner |
| Basis | Owner real-device QA of `80f8da4`, `DEVICE_QA_CHECKLIST.md` Part 9 (gate B PASS within its recorded scope; gate C NOT PASSED: 7, 7, 6, 6, 8 against ≥ 8; "Still prototype-y, but materially more polished than before.") |
| Directions | (1) **No separate visible energy cost.** After an answer, no floating or textual "−2 energía" / "−2 Energy"; the balance changing in the persistent chip is enough, and the link between a mistake and the energy it costs must still be understandable. Changes the `DQ-DEC-018` D8 energy-cost string and the chip's floating delta. (2) **Concise feedback, progressive disclosure.** After a wrong answer: say clearly it is wrong and show the correct answer at once; after a right answer: short positive feedback. In both, the explanation is not shown by default but behind a clear details control; the explanation content is kept. Changes `DQ-DEC-018` D6's placement of the explanation in the body. (3) **Review has its own presentation.** The ordinary "Pregunta n de N" counter is not shown while missed questions return. (4) **Stable energy HUD.** The chip stays anchored in the top-right region and does not move between adjacent lesson states. (5) **Copy style.** Learner-facing copy uses no em dashes and no verbose or AI-sounding phrasing; it is concise and intentional, written for a consumer learning product. (6) **Completion standard kept.** The ≥ 8/10 targets for the five dimensions stand; Polish Pass 01 is not experientially complete. |
| Not decided here | Account management is recorded as a product gap, separate from Polish Pass 01, with no scope change (`POLISH_PASS_02_PROPOSAL.md` section F). The `Hectortest@test.test` registration message is an observation, not a defect (`DEVICE_QA_CHECKLIST.md`, informal observations). |
| Alternatives considered | Keep the energy cost line and the explanation in the body (`DQ-DEC-018` D6, D8). |
| Rationale | Owner QA: the feedback surface carries too much text, and the cost line duplicates what the chip already shows. Interaction benchmark `DQ-DEC-012`. |
| Documents changed | This log; `DEVICE_QA_CHECKLIST.md` Part 9; `POLISH_PASS_02_PROPOSAL.md` (proposal); `AI_EXECUTION_LOG.md` (`DQ-AI-021`). |
| Approval record | Hector Davila, explicit directions in the owner's directive of 2026-10-02 ("iPhone QA Reconciliation & Polish Pass 02 Planning"). |

## DQ-DEC-018 — Polish Pass 01 owner decisions D1–D12

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-018` |
| Date | 2026-10-01 |
| Status | APPROVED — D2 and D8 each with a checkpoint before implementation (`POLISH_PASS_01_CHECKPOINTS.md`) |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `POLISH_PASS_01_PROPOSAL.md` section 6; `09_DESIGN_SYSTEM.md`; `11_TEST_STRATEGY.md`; `COPY_DECK.md` |
| D1 | The proposed architecture is approved: central feedback system, upgraded components, energy chip, designed zero-energy state, stronger feedback sheet, deliberate review presentation, original geometric marks, and motion, haptics, Reduce Motion, and screen-reader behaviour defined centrally. No server, database, route, or flow change — a blocker that seems to need one is stopped and reported first. |
| D2 | New semantic colour and motion roles approved **with a checkpoint**: names, exact values, use, light/dark behaviour, WCAG evidence, and Reduce Motion behaviour are presented first, then implemented once documented. |
| D3 | `react-native-svg` and `react-native-reanimated` approved as direct dependencies, installed with `npx expo install` so the versions match the Expo SDK. |
| D4 | Low energy is a balance ≤ 5. |
| D5 | The incorrect-answer haptic is the stronger Error pattern. |
| D6 | No per-question "key idea" field in this pass; the explanation stays in the body. |
| D7 | Tapping the energy chip opens a short "How energy works" sheet. |
| D8 | New bilingual copy **checkpoint**: review-start card, low energy, zero energy, energy explainer, energy cost, refill, praise variants — drafted in both languages before implementation; Spanish natural consumer-app Spanish, not literal translation. |
| D9 | Original geometric DineroQuest feedback marks for this pass; a character system may be evaluated later. |
| D10 | Claude Code may create clearly labelled temporary geometric marks and energy-symbol placeholders; `OA-008` stays OPEN for production art; placeholders are never presented as final. |
| D11 | Reference media lives in a local, Git-ignored `inspiration/` folder; copyrighted reference media is never committed. |
| D12 | The A/B/C completion standard is added to `11_TEST_STRATEGY.md`. |
| Experiential target | Not decoration: state changes must be unmistakable and the prototype feel materially reduced. Principles to keep from the reference: high-contrast state changes, substantial feedback surfaces, action→consequence immediacy, persistent progress context, tactile feedback, clear button states, purposeful motion, strong hierarchy, intentional success and failure moments. No Duolingo branding, characters, illustrations, or assets. |
| Checkpoints | **Signed off 2026-10-01.** D2: every role, value, depth, motion, and haptic in `POLISH_PASS_01_CHECKPOINTS.md` Part 1 approved, blue for review; the energy-spend haptic fires only when the server's balance actually went down and stays separate in time from the result haptic. D8: approved with the owner's edits (review body, low announcement, zero body, explainer title, "−2 energía" / "−2 Energy", refill line, praise 4 and 5), recorded in `COPY_DECK.md` v1.1. Recorded in `09` v0.7. |
| Approval record | Hector Davila, explicit decisions in this project session, 2026-10-01. |

## DQ-DEC-017 — Interaction & Visual Polish Pass 01, and a three-part completion standard

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-017` |
| Date | 2026-10-01 |
| Status | APPROVED — direction; the system, tokens, dependencies, and copy await the decisions in `POLISH_PASS_01_PROPOSAL.md` section 6 |
| Decision owner | Hector Davila — Product Owner |
| Basis | Owner real-device QA of `9b1b79e`: energy visibility 3/10, energy-loss immediacy 3/10, wrong-answer feedback 7/10, re-queue transition 5/10, zero-energy behaviour 6/10, countdown freshness PASS, background/foreground refresh PASS, overall "strongly prototype-like". |
| Decision | Before the next vertical-slice feature, a dedicated polish pass on, in order: energy feedback and visibility; correct/incorrect feedback; wrong-answer → feedback → re-queued-question choreography; lesson shell; a DineroQuest-native personality/feedback layer; a motion and haptic system. Duolingo is a reference for interaction principles and quality only — no proprietary asset, illustration, character, shape, branded animation, or branding is copied. Claude Code first returns a gap analysis, proposed system, acceptance criteria, and owner decisions; no implementation before then. |
| Completion standard | User-facing interaction work is complete only when it passes **A.** functional correctness, **B.** real-device QA, and **C.** experiential QA — not because automated tests pass. Targets for this pass: owner ratings ≥ 8/10 on the five dimensions above, and the product no longer reasonably described as "prototype-y". |
| Documents changed | `POLISH_PASS_01_PROPOSAL.md` (proposal); this log. `11_TEST_STRATEGY.md` to carry the standard on approval of D12. |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-10-01. |

## DQ-DEC-016 — Pre-device-QA checkpoint after energy

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-016` |
| Date | 2026-10-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Decision | (1) The renumbering of the energy states to `DQ-STATE-195`–`199` is accepted; no existing state ID is reused. (2) The ⚡ energy symbol is kept temporarily; `OA-008` stays open for the final energy visual treatment. (3) `9b1b79e` is the pre-device-QA baseline, and, after the owner's QA, the pre-polish baseline — preserved as branch `backup/pre-polish-01-9b1b79e` and tag `pre-polish-01-9b1b79e`. (4) No further product implementation until the next step is authorized. |
| Documents changed | This log; `AI_EXECUTION_LOG.md` (`DQ-AI-018`). |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-10-01. |

## DQ-DEC-015 — Energy replaces the one-mistake attempt

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-015` |
| Date | 2026-10-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `01_PRODUCT_CHARTER.md` v0.4 (energy amendment); `02_MVP_SCOPE.md` v0.4 §5 and §14.2–14.3; `05_FEATURE_LEDGER.md` v0.4; `03`, `04`, `06`, `07`, `08`, `09`, `10`, `11` as listed below |
| Record | `docs/supporting/SCOPE_CHANGE_DQ-DEC-015_ENERGY.md` (all ten `02` §12 elements, schema design, state IDs, copy, test plan) |
| Affected capability IDs | `DQ-CAP-026` (resolved as account-level energy), `DQ-CAP-027` (time-based refill only), `DQ-CAP-030` (restated); lesson loop `DQ-CAP-016`–`018`, `020`–`022` |
| Affected flow IDs | `DQ-FLOW-009`–`DQ-FLOW-013` |
| Affected screen/state IDs | `DQ-SCR-009`–`012`; `DQ-SCR-015` retired for Slice 01; new `DQ-STATE-195`–`DQ-STATE-199` |
| Decision | Account-level energy: max 25, a new account starts full; 1 per answer, +1 for a wrong answer (never below 0); +1 per 30 minutes of server time up to 25, the remainder carried; with 0 energy no lesson can be started or resumed and no answer submitted, and the path and lesson show the time until the next unit; a wrong answer no longer ends the attempt — its result and the correct option are shown and the question returns after the first pass, until answered correctly; a lesson completes when every question has been answered correctly once. Ads, gems, and subscriptions are future intent only and remain PROHIBITED IN MVP (`02` §7). |
| Alternatives considered | Keep the one-mistake attempt (`DQ-DEC-001`); hearts without a time gate; refill by review. |
| Rationale | `DQ-DEC-012` (Duolingo as the interaction benchmark): learners keep going after a mistake and see the right answer, and energy paces learning. |
| Consequences | Migration `202610010002`; pgTAP suite `05_energy` and changes to `01`–`04`; the client follows the server's `next` item and shows energy from the server; `DQ-SCR-015` and its route are removed. Approved state IDs `DQ-STATE-194`–`198` were renumbered `DQ-STATE-195`–`199` on implementation because `DQ-STATE-194` (Foreground return) already existed; the states are otherwise exactly as approved. The energy symbol is a text placeholder until the glyph is chosen (`OWNER_ACTIONS.md` OA-008). |
| Documents changed | `01` v0.4; `02` v0.4; `03`; `04`; `05` v0.4; `06`; `07` v0.4; `08`; `09` v0.6; `10`; `11`; `COPY_DECK.md` v1.0; `MIGRATION_LEDGER.md`; `DEVICE_QA_CHECKLIST.md`; `DUOLINGO_PARITY_GAP_ANALYSIS.md`; `OWNER_ACTIONS.md`; `CLAUDE.md`; this log. |
| Supersedes / superseded by | Supersedes `DQ-DEC-001` and `DQ-DEC-002`. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-10-01, of the written record "as written" — the element 2 rules, the Charter v0.4 wording, the `09` §5 countdown exception, the new states, the copy, and authority for Claude Code to apply the `02` and `05` status-field edits for `DQ-CAP-026`, `027`, `030`. |

## DQ-DEC-014 — Contrast follow-ups: dark boundary, one green, divider token (`09` v0.5)

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-014` |
| Date | 2026-10-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `09_DESIGN_SYSTEM.md` §2.1 and §7; `DQ-DEC-009` |
| Affected IDs | Every active screen; `DQ-STATE-155`, `160`, `185`, `192` |
| Decision | (1) Dark `color.border.default` `#48453E` → `#6F6C65` (OKLCH lightness raised, hue and chroma kept): 1.88 → 3.43:1 on the canvas, 1.64 → 3.00:1 on raised. (2) Light `color.feedback.success` `#1E8F67` → `#0E8760`, the primary green (4.05 → 4.51:1 on white). (3) New `color.border.divider`: `#E5E0D8` light, `#48453E` dark, for lines that identify no control — the separators under and above fixed chrome, the dialog outline, and the explanation card — and never a control boundary. |
| Alternatives considered | Treat the dark boundary as exempt; keep two greens; keep dividers on the control-boundary token. |
| Rationale | Closes the last contrast pair under AA; one green reads as one meaning; separators that identify nothing do not need 3:1 (WCAG 1.4.11), and the heavier lines from `DQ-DEC-009` were noted as visually heavy. |
| Consequences | `tests/unit/contrast.test.ts` no longer records any exempt pair and asserts the three changes. The E2E colour census checks both appearances and treats `#1E8F67` and `#EAB308` as retired (drawn nowhere); the old boundaries are expected, as dividers. |
| Documents changed | `09` v0.5; `10` §3.1; `DEVICE_QA_CHECKLIST.md` Part 6; this log. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-10-01. |

## DQ-DEC-013 — Show the correct option after a mistake

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-013` |
| Date | 2026-10-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `07_DATABASE_AND_PRIVACY.md` §7.2 (v0.3); `03_USER_FLOWS.md` `DQ-FLOW-011`; `10_DESIGN_HANDOFF.md` `DQ-SCR-012` |
| Affected IDs | `DQ-CAP-017`, `DQ-CAP-018`; `DQ-FLOW-011`; `DQ-SCR-011`, `DQ-SCR-012`; `DQ-STATE-156` |
| Decision | After an incorrect answer, the learner is shown which option was correct (Duolingo parity gap P-09). `submit_answer` returns `correct_option_index` only after the learner's answer is recorded; the client marks that option ✓ with a success border and reads it as "Respuesta correcta" / "Correct answer". |
| Alternatives considered | Explanation text only, as before. |
| Rationale | Showing the right answer at the moment of the mistake teaches better, and the key is revealed only after the learner has committed an answer, so `DQ-CAP-017` is unaffected. |
| Consequences | Migration `202610010001`; three pgTAP assertions; client parser, option marking, and one new accessibility string (`a11y.optionCorrect`, Claude Code wording pending the owner's confirmation). If `DQ-DEC-015` (energy) re-asks a missed question later in the lesson, the learner will already know its answer, as on Duolingo. |
| Documents changed | `07` v0.3 §7.2; `10` `DQ-SCR-012`; `COPY_DECK.md`; `MIGRATION_LEDGER.md`; this log. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-10-01. |

## DQ-DEC-012 — Duolingo as the interaction-flow benchmark

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-012` |
| Date | 2026-09-30 |
| Status | APPROVED — direction only; each resulting change still follows its governing document |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `01_PRODUCT_CHARTER.md`; `03_USER_FLOWS.md`; `04_SCREEN_STATE_MATRIX.md`; `09_DESIGN_SYSTEM.md`; `10_DESIGN_HANDOFF.md`; `13_AI_OPERATING_GUIDE.md` §6 |
| Scope | Onboarding, lesson, question, answer-feedback, progression, attempt-completion, navigation, and related learning-flow behaviour |
| Decision | DineroQuest's learning-flow interaction should match Duolingo's as closely as practical. Where current behaviour differs from Duolingo without a documented DineroQuest reason, Duolingo parity is the preferred direction, and an existing behaviour is not kept merely because it is implemented. Limits: no Duolingo visual asset, source code, trademark, or copyrighted content is copied; DineroQuest keeps its own branding, financial-education content, tokens, copy, and identity; privacy, accessibility, security, and approved governance stay intact. Where parity conflicts with a canonical requirement or an approved decision, that change stops and the conflict is surfaced for a decision rather than overriding governance. |
| Alternatives considered | Keep the existing DineroQuest flow as the benchmark. |
| Consequences | The proposal `DUOLINGO_PARITY_GAP_ANALYSIS.md` classifies each difference. Gaps with no governance conflict are implemented (`DQ-AI-015`); conflicts — anonymous trial before registration (`02` §7 DEFERRED), the one-mistake attempt (`DQ-DEC-001`), the lesson-start screen model (`04` `DQ-SCR-010`), showing the correct answer (`07` §7.2) — await separate decisions. No capability status changes. |
| Documents changed | This log; `DUOLINGO_PARITY_GAP_ANALYSIS.md` (proposal); `CLAUDE.md`; `AI_EXECUTION_LOG.md` (`DQ-AI-015`). |
| Approval record | Hector Davila, explicit instruction in this project session, 2026-09-30. |

## DQ-DEC-011 — Uncertain account-creation recovery accepted under `DQ-FLOW-004`

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-011` |
| Date | 2026-09-30 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `03_USER_FLOWS.md` `DQ-FLOW-004` (reconcile an uncertain registration; proceed through sign-in or safe session restoration if the account exists); `08_DATA_FRESHNESS_CONTRACT.md` section 8.2 |
| Affected IDs | `DQ-CAP-004`, `DQ-CAP-032`; `DQ-FLOW-004`; `DQ-SCR-005`; `DQ-STATE-071`, `DQ-STATE-072`, `DQ-STATE-074` |
| Decision | Accept the recovery implemented in `DQ-AI-011` as the Slice 01 behaviour for a `signUp` request whose reply was lost. A transport failure (status 0) or a 504 on `signUp` is an unknown outcome, never a definite failure. Reconciliation reads the session and finishes registration by reads if one exists; otherwise it checks the account by signing in with the email and password still in the form, which creates nothing and reveals nothing the sign-in screen does not. Signed in → registration finishes. Invalid credentials → the neutral "not confirmed" outcome, and a new submission is enabled. Rate limit, network failure, failed session read, or offline → still unknown, with only another check offered. `signUp` is never repeated automatically, and the `DQ-STATE-074` "account created" notice is used only when `signUp` succeeded without a session. |
| Alternatives considered | Keep the auth-js classification (a lost reply treated as a definite failure with a plain retry, and "Your account was created" shown without evidence); new copy only, with no account check. |
| Rationale | After a lost reply the client cannot know whether the account exists. The check reads rather than guesses, and nothing in it can create a duplicate account or tell a learner an account exists that the app did not confirm. |
| Consequences | The auth-js misclassification reported in `DQ-AI-010` is closed by this decision. The recovery's learner-facing message, `state.071.registrationNotConfirmed` in `COPY_DECK.md`, is **not** approved by this decision and remains pending. The one duplicate `/signup` observed during `DQ-AI-013` (cause not established) stays open for Step 7 observation. No capability status changes. |
| Documents changed | This log; `AI_EXECUTION_LOG.md` (`DQ-AI-014`). No code change: the behaviour exists since `57f317d`. |
| Follow-up requirements | Device QA observes registration under poor connectivity where practical; the pending copy needs the owner's approval. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-30. |

## DQ-DEC-010 — Screen chrome joins the scroll content at the largest text sizes

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-010` |
| Date | 2026-09-30 |
| Status | APPROVED — deviation from `09_DESIGN_SYSTEM.md` sections 3 and 4, recorded under section 7 and linked from `10_DESIGN_HANDOFF.md` section 3 |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `09_DESIGN_SYSTEM.md` section 3 ("Lesson UI: Fixed progress context and primary action"), section 4 (fixed CTAs; layout at text scale keeps the primary action in view), section 7 (deviations); `04_SCREEN_STATE_MATRIX.md` `DQ-STATE-187`, `DQ-STATE-188` |
| Affected IDs | `DQ-SCR-002`–`006`, `DQ-SCR-010`–`012`, `DQ-SCR-014`–`016` (every screen that uses the shared `Screen` header or footer); `DQ-STATE-060`, `DQ-STATE-187`, `DQ-STATE-188` |
| Decision | When a screen's fixed header and footer would together take more than half of the height available to the screen (keyboard excluded), both are placed inside the scroll content instead — header first, footer last (`src/components/screenChrome.ts`, `MAX_FIXED_CHROME_SHARE = 0.5`). Below that share, the section 3 and section 4 fixed layout is unchanged. |
| Reason | At the largest accessibility text sizes, a fixed progress line and wrapped buttons can leave the question, field, or explanation almost no room; `DQ-STATE-188` prohibits truncating explanations, errors, or warnings. |
| Accessibility impact | Content is never squeezed out of view for large-text readers; every control stays present and reachable by scrolling, in reading order (header, content, footer). At those sizes the primary action is not always in view, which is the departure from section 4. |
| Light/dark treatment | None: placement only; no token changes. |
| Alternatives considered | Keep header and footer fixed at every size and accept a cramped or empty content area at the largest sizes. |
| Consequences | Emulator runs at font scale 2.0 exercise the inline placement (`DQ-AI-013`, `DQ-AI-014`); confirmation at the iPhone's largest accessibility size remains for Step 7. |
| Documents changed | This log; `10_DESIGN_HANDOFF.md` v0.3 section 3; `AI_EXECUTION_LOG.md` (`DQ-AI-014`). No code change: the behaviour exists since Step 6. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-30. |

## DQ-DEC-009 — Light-appearance contrast tokens (`09_DESIGN_SYSTEM.md` v0.4)

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-009` |
| Date | 2026-09-30 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `09_DESIGN_SYSTEM.md` section 2.1 ("All text/background and control states must meet WCAG 2.2 AA") and section 7; `11_TEST_STRATEGY.md` section 5.3 |
| Affected IDs | Every active screen; `DQ-STATE-072` (uncertain status), `DQ-STATE-185`, `DQ-STATE-192` |
| Decision | Darken three light-appearance tokens until they meet WCAG 2.2 AA, keeping each hue: `color.action.primary` so white button labels reach 4.5:1; `color.border.default` so control boundaries reach 3:1 against the page and the control's own fill (WCAG 1.4.11 applied even though the controls also carry text labels); and `color.action.secondary`, the uncertain-status boundary, to 3:1 likewise. |
| Values | Computed by lowering OKLCH lightness with chroma and hue held, stopping at the first value that meets the threshold: `color.action.primary` `#1E8F67` → `#0E8760` (white label 4.05 → 4.51:1); `color.border.default` `#E5E0D8` → `#948F88` (canvas 1.23 → 3.00:1, raised 1.31 → 3.21:1); `color.action.secondary` `#EAB308` → `#BC8600` (raised 1.92 → 3.21:1, canvas 1.79 → 3.00:1). |
| Alternatives considered | Dark label text on the existing green (no existing token reaches 4.5:1; a new token would be needed); record the pairs as accepted exceptions; treat the boundaries as exempt from 1.4.11 because every control has a text label. |
| Rationale | Darkening the existing colours meets AA with the least visual change and no new token or treatment. |
| Consequences | `tests/unit/contrast.test.ts` enforces these pairs as failures, not findings. `color.border.default` is also the divider under fixed headers, above fixed footers, and around the exit dialog, so those lines are darker too. `color.feedback.success` keeps `#1E8F67`, so the correct-result border and completion mark are a slightly lighter green than primary buttons. **Not covered:** the dark-appearance boundary `#48453E` (1.64–1.88:1) remains under 3:1 and needs its own decision. |
| Documents changed | `09_DESIGN_SYSTEM.md` v0.4 section 2.1; `10_DESIGN_HANDOFF.md` v0.3; this log; `AI_EXECUTION_LOG.md` (`DQ-AI-014`). |
| Follow-up requirements | Device QA judges the darker boundaries and the new green on the iPhone in light appearance; the owner decides the dark boundary and whether `color.feedback.success` should follow `color.action.primary`. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-30 (the approach; the exact values were computed under that approval and reported to him with this change set). |

## DQ-DEC-008 — Maestro for Android emulator end-to-end flows

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-008` |
| Date | 2026-09-30 |
| Status | APPROVED — linked from `11_TEST_STRATEGY.md` section 14 (v0.3) |
| Decision owner | Hector Davila — Product Owner |
| Proposed by | Claude Code, `DQ-AI-013` (Slice 01 Step 6b), as the task instructed when no canonical authority names an E2E tool |
| Governing documents | `11_TEST_STRATEGY.md` section 14 open decision 1 ("Whether an end-to-end automated suite is used in addition to manual device QA"); `06_ARCHITECTURE.md` section 5 (`tests/e2e/`) |
| Scope | Development-only automated flows on an Android emulator: `tests/e2e/maestro/`, run by `scripts/e2e/android.mjs` (`npm run e2e:android`, `npm run e2e:android:matrix`). No application, schema, or release change. |
| Proposal | Use Maestro (CLI 2.11.0) to drive the Slice 01 flows through Expo Go on an Android emulator, selecting elements by test ID and accessibility label. Record the results as **emulator-verified, not physical-device-verified**. Evidence media stay in git-ignored `e2e-evidence/`; a committed markdown report (`docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md`) carries the manifest and results. |
| Alternatives considered | Detox and Appium were excluded by the task instruction. Maestro needs no native build, which fits the established Expo Go run path. |
| Consequences if approved | `11_TEST_STRATEGY.md` section 14 decision 1 would be answered "yes, as development evidence"; section 2.1 still applies, so emulator results never substitute for Device, Two-account, or Accessibility verification on physical hardware. Maestro's anonymous analytics are disabled in every run by environment variable; one `--version` call during installation ran before that setting was applied. Expo Go itself initialises Firebase Crashlytics; that is Expo Go's own telemetry, present on the existing run path. |
| Follow-up requirements | Done: linked from `11_TEST_STRATEGY.md` section 14. CI: no CI workflow runs the suite; the owner decided on 2026-09-30 not to add one yet and to revisit after further green runs. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-30. |

## DQ-DEC-007 — Bilingual-by-design public positioning

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-007` |
| Date | 2026-09-11 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `01_PRODUCT_CHARTER.md` §3–§5; `09_DESIGN_SYSTEM.md` §1; `COPY_DECK.md` header |
| Scope | Public product positioning and language parity of product, content, and design work. Documentation only; no capability, flow, screen, state, schema, or code change. |
| Decision | “DineroQuest is bilingual by design. Public-facing product and marketing language must describe the product as available in English and Spanish, without positioning either language as secondary. Product, content, and design work must support both languages from inception; Spanish may not be treated as a later translation layer.” |
| Alternatives considered | Retain the prior “Spanish-first” public positioning in the Charter and Design System. |
| Rationale | As stated in the decision text. No further rationale was supplied with the approval. |
| Consequences | Public-positioning wording in the governing documents changes from “Spanish-first” to “bilingual by design” / “built for English and Spanish.” The requirement that Spanish and English are complete, peer-quality experiences is unchanged, as are the localization, accessibility, bilingual-review, and content-review requirements (`DQ-CAP-002`, `DQ-CAP-003`, `DQ-CAP-038`, `09_DESIGN_SYSTEM.md` §5, `11_TEST_STRATEGY.md`). The Charter's primary-user definition (§3) and the Spanish default language selection in `DQ-CAP-001` are not changed by this decision. No capability status changes. |
| Documents changed | `01_PRODUCT_CHARTER.md` (v0.3), `09_DESIGN_SYSTEM.md` (v0.3), `COPY_DECK.md` (v0.2), this log, and `AI_EXECUTION_LOG.md`. |
| Follow-up requirements | “Spanish-first” product-position wording remains in `00_PROJECT_INDEX.md` §2, `02_MVP_SCOPE.md` §2–§3 and the `DQ-CAP-001` rationale, `03_USER_FLOWS.md` §9 closing statement and §10.1 assumption 1, `README.md`, and `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md`. Reconciling those requires a separately authorized documentation change. |
| Supersedes / superseded by | Supersedes the “Spanish-first” public positioning previously stated in `01_PRODUCT_CHARTER.md` v0.2 and `09_DESIGN_SYSTEM.md` v0.2; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-11. |

## DQ-DEC-006 — Controlled Slice 01 implementation boundary and AI governance

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-006` |
| Date | 2026-09-10 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `00_PROJECT_INDEX.md`, `02_MVP_SCOPE.md`, `06_ARCHITECTURE.md`, `07_DATABASE_AND_PRIVACY.md`, `08_DATA_FRESHNESS_CONTRACT.md`, `11_TEST_STRATEGY.md`, `13_AI_OPERATING_GUIDE.md` |
| Scope | Controlled implementation — Slice 01 only |
| Decision | Initialize Git in the DineroQuest workspace. AI implementation uses a `slice-01/...` branch and may not push or merge to `main` without Hector's review. Every AI-assisted implementation commit includes `Assisted-by: Claude Code`; each session is recorded in `AI_EXECUTION_LOG.md`. |
| Slice boundary | The first wrong answer terminates that attempt; a retry starts a new attempt with one fresh allowance. No account-level allowance, refill operation, stored timezone, streak capability, XP schema/logic, analytics, sign-out surface, profile surface, or empty/fake units belongs in Slice 01. The development fixture is one bilingual Budgeting lesson only. |
| Approved implementation details | Registration uses `create_own_profile` RPC, not Auth display-name metadata. Navigation is one Learn experience with the tab bar hidden. `attempt-ended` and `reconcile` are approved routes. Reconciliation has no automatic support escalation. Exit/recovery, resumable attempts, global offline/session/error carriers, dark mode, non-color feedback, device-size safety, reduced motion, and an eight-character minimum password are required. Two-account QA uses two devices; a user-facing sign-out is not required in this slice. |
| Development-review boundary | Hector acts as the internal development-only financial-content and bilingual reviewer for the single Budgeting fixture. Consent records may use clearly labeled `DRAFT v0.1 — INTERNAL DEVELOPMENT ONLY` privacy/terms placeholders. No external tester, beta, or public release may rely on those placeholders. |
| Consequences | The implementation gate is OPEN only for controlled Slice 01 work. Verification, beta, production, legal review, public policy publication, and any capability-status promotion remain subject to their governing documents and human evidence requirements. |
| Alternatives considered | Direct work on `main`; retaining an XP schema; publishing six empty units; waiting for formal policy/reviewer before development implementation. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-10. |


## DQ-DEC-001 — Single-mistake, perfect-score lesson attempts (SUPERSEDED by `DQ-DEC-015`)

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-001` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.2–14.3 |
| Affected capability IDs | `DQ-CAP-026`, `DQ-CAP-030` |
| Affected flow IDs | `DQ-FLOW-010`–`DQ-FLOW-013` |
| Affected screen/state IDs | `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-012`, `DQ-SCR-014`, `DQ-SCR-015`; `DQ-STATE-156`–`DQ-STATE-161` |
| Decision | Each lesson attempt has one mistake allowance. The first incorrect answer ends that attempt immediately after respectful feedback and explanation. A new attempt starts with a fresh allowance of one. Completion requires every answer in that attempt to be correct. The rule is disclosed before a learner starts the lesson. |
| Alternatives considered | Multi-mistake perfect-score attempt; threshold completion with a multi-mistake allowance; defer the allowance. |
| Rationale | Preserves a clear mastery signal, prevents a learner from continuing in an attempt that cannot complete, and avoids coercive or punitive mechanics. |
| Consequences | The allowance is per attempt, server-authoritative, and resets only on a new attempt. A non-completing attempt is not a completion and earns no completion XP. Beta measurement must monitor repeat attempts and abandonment for frustration. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Test the immediate end/retry behavior; review beta evidence for repeated restarts. |
| Supersedes / superseded by | Supersedes unresolved mechanism record in `02_MVP_SCOPE.md` §14.2; **superseded by `DQ-DEC-015` (2026-10-01)**. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-002 — Refill deferred; immediate retry is recovery (SUPERSEDED by `DQ-DEC-015`)

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-002` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.2 |
| Affected capability IDs | `DQ-CAP-027` |
| Affected flow IDs | `DQ-FLOW-009`, `DQ-FLOW-011` |
| Affected screen/state IDs | `DQ-SCR-015`; `DQ-STATE-158`, `DQ-STATE-159` |
| Decision | `DQ-CAP-027` is reclassified `DEFERRED`. There is no refill pool, refill operation, timer, payment, advertisement, or review-to-refill mechanic. Starting a new attempt is the immediate, non-coercive recovery. |
| Alternatives considered | Free instant account-level refill; refill after review. |
| Rationale | A per-attempt allowance makes a separate refill mechanism unnecessary and avoids scope that does not improve learning validation. |
| Consequences | `restore_mistake_allowance` must not exist; `DQ-STATE-159` is not active; `DQ-SCR-015` communicates retry rather than refill. The capability ID is retained and never reused. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Reconsider only through the approved scope-change procedure and with user evidence. |
| Supersedes / superseded by | Supersedes unresolved mechanism record in `02_MVP_SCOPE.md` §14.2; **superseded by `DQ-DEC-015` (2026-10-01)**: time-based refill only. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-003 — Minimum validation analytics

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-003` |
| Date | 2026-09-01 |
| Status | APPROVED — LEGAL REVIEW REQUIRED BEFORE BETA |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.5 |
| Affected capability IDs | `DQ-CAP-033`, `DQ-CAP-041`, `DQ-CAP-044` |
| Affected flow IDs | All flows emitting an approved event |
| Affected screen/state IDs | No new consent screen approved; `DQ-SCR-020`, policy/support surfaces |
| Decision | Approve exactly these first-party product events: `app_opened`, `registration_completed`, `onboarding_completed`, `lesson_started`, `question_answered`, `lesson_attempt_ended`, `explanation_viewed`, `error_shown`, and `support_submitted`. Retention is 13 months. No separate in-app analytics consent screen is approved; the practice must be disclosed in the privacy policy and store disclosures and reviewed by legal before beta. |
| Alternatives considered | Leaner start/end-only set; richer option-selection distribution. |
| Rationale | This is the minimum set that measures comprehension, completion, return, and critical product friction without recording content text or direct identity. |
| Consequences | Each event must use only the approved properties; no event may carry prompt, option, explanation, answer text, display name, email, IP-derived location, or advertising identifier. External beta remains blocked until legal review of the consent/disclosure position. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Required reviewer: `UNASSIGNED — HUMAN REQUIRED` legal/privacy reviewer before beta; verify final store disclosures against shipping behavior. |
| Supersedes / superseded by | Supersedes unresolved event-set record in `02_MVP_SCOPE.md` §14.5; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-004 — Server-evaluated local-day streaks without stored timezone

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-004` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.4 |
| Affected capability IDs | `DQ-CAP-028`, `DQ-CAP-045` |
| Affected flow IDs | `DQ-FLOW-008`, `DQ-FLOW-013`, `DQ-FLOW-016` |
| Affected screen/state IDs | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017`; `DQ-STATE-164`, `DQ-STATE-165`, `DQ-STATE-168` |
| Decision | On an eligible activity write, the client supplies its current IANA time-zone identifier. The trusted server evaluates and stores only the resulting local activity date and streak values; it does not store a time-zone preference. `DQ-CAP-045` is reclassified `DEFERRED`. |
| Alternatives considered | UTC day; stored learner time-zone preference; defer streaks. |
| Rationale | Learners receive a correct local-day streak without a persistent location-derived profile field or profile UI. |
| Consequences | The zone identifier is transient operational input, not profile data, and must be disclosed. The server time is authoritative; device clock changes cannot fabricate a day. No time-zone confirmation screen or setting is created. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Add negative tests for spoofed/invalid zones and date-boundary behavior; legal/privacy review of the disclosure inventory before beta. |
| Supersedes / superseded by | Supersedes unresolved day-boundary record in `02_MVP_SCOPE.md` §14.4; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-005 — Public-launch curriculum floor

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-005` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.1 |
| Affected capability IDs | `DQ-CAP-012`, `DQ-CAP-013`, `DQ-CAP-038` |
| Affected flow IDs | `DQ-FLOW-008`–`DQ-FLOW-013` |
| Affected screen/state IDs | Learning-path and lesson surfaces; unavailable-content states |
| Decision | Public launch requires nine complete lessons: two each in Budgeting, Credit, and Banking; one each in Taxes, Investing, and Remittances. Every lesson must be complete in Spanish and English, active, financially reviewed, and meet beta-quality requirements. |
| Alternatives considered | One lesson per unit; multiple lessons in every unit; smaller/deeper pathway. |
| Rationale | Retains the six-subject foundation while making the highest-leverage practical subjects materially deeper without delaying public validation for decorative breadth. |
| Consequences | The six-lesson beta floor remains unchanged. Public launch cannot proceed with fewer than the nine approved lessons or with incomplete bilingual/review status. |
| Documents changed | `02`, `05`, `11`, `12` when created, and this log. |
| Follow-up requirements | Content owner and reviewer assignment; curriculum inventory and evidence before launch. |
| Supersedes / superseded by | Supersedes unresolved public-launch curriculum floor in `02_MVP_SCOPE.md` §14.1; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |
