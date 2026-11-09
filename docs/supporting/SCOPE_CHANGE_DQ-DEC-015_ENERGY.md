# Scope change `DQ-DEC-015` — Energy replaces the one-mistake attempt (Slice 01)

**Status:** APPROVED — Hector Davila, Product Owner, 2026-10-01: "Approve as written" (`02_MVP_SCOPE.md`
§12 element 10; `DECISION_LOG.md` `DQ-DEC-015`). Prepared by Claude Code, `DQ-AI-016`; implemented
under `DQ-AI-017`.

**Correction on implementation.** The proposed state IDs `DQ-STATE-194`–`198` collide with the
existing `DQ-STATE-194` (Foreground return) in `04_SCREEN_STATE_MATRIX.md`, and IDs are never
reused. They are implemented as `DQ-STATE-195`–`199`, in the same order and with the same
meaning. Nothing else in the approved record changed.

## Owner's answers (2026-10-01, verbatim choices)

| Question | Answer |
| --- | --- |
| Refill paths | "Slow time based refill, with plan to move to Ads/gems/subscription" |
| At zero energy | Block until refilled |
| One-mistake rule | Replaced: mistakes cost energy, the lesson continues |
| Timing | Build it into Slice 01 |
| Pool and costs | Max 25, new learners start full; 1 per answered exercise, +1 extra for a wrong answer |
| Refill rate | 1 per 30 minutes; show the time until the next unit |
| Out of energy mid-lesson | Pause; resume at the same question once energy returns |
| Completion | When every question has been answered correctly once; missed questions return at the end |

Duolingo reference: [Duolingo blog — energy](https://blog.duolingo.com/duolingo-energy/), as
summarised by the owner. Duolingo's assets and names are not copied.

## §12 elements

### 1. Affected capability IDs

`DQ-CAP-026` Hearts and lesson gating → resolved as **account-level energy** (today: per-attempt
allowance under `DQ-DEC-001`). `DQ-CAP-027` No-hearts refill → reactivated from DEFERRED as
**time-based refill only**. `DQ-CAP-030` Perfect-score completion → restated (element 2).
`DQ-CAP-016`–`018`, `DQ-CAP-020`–`022` (lesson loop) change behaviour. No new capability ID.

### 2. Description

| Rule | Value |
| --- | --- |
| Pool | 25 maximum, per account (not per device); a new account starts with 25 |
| Cost | 1 per answer submitted; a wrong answer costs 1 more (2 in all). Never below 0: an answer submitted with 1 left that is wrong takes the balance to 0, it is not refused |
| Refill | +1 every 30 minutes up to 25, computed by the server from server time; the remainder carries over |
| Gate | With 0 energy: no lesson can be started or resumed and no answer can be submitted. The path and the lesson show the blocked state with the time until the next unit |
| Mid-lesson | At 0 the attempt is kept, as attempts are today; the learner continues at the same question when energy returns |
| Mistakes | A wrong answer no longer ends the attempt. Its result and the correct option (`DQ-DEC-013`) are shown; the question is asked again after the first pass, and again until answered correctly |
| Completion | Complete when every question has been answered correctly once (re-asked answers included). Restates `DQ-CAP-030`: completion still requires every question correct; it no longer requires them correct on the first try |
| Attempt-ended surface | `DQ-SCR-015` is no longer reached by a wrong answer; it is retired for Slice 01 |
| Monetisation | Ads, gems, and subscriptions are recorded as future intent only. They stay **PROHIBITED IN MVP** (`02` §7) until a separate commercial-model and legal decision; nothing in this change builds, stubs, or names them in the product |

### 3. Reason

Owner's direction under `DQ-DEC-012` (Duolingo as the interaction benchmark): learners keep going
after a mistake and see the right answer, and energy paces learning as Duolingo does.

### 4. Charter alignment — **conflict; requires an amendment the owner approves**

`01_PRODUCT_CHARTER.md` line 57: "Gamification must reinforce learning and must not manipulate
engagement." Line 103: learners "progress without coercive engagement patterns." A time gate
that blocks learning until a refill, with a planned path to paid refills, is the pattern those
lines were written against. This change can proceed only with an explicit Charter amendment.
Proposed wording, for the owner to approve or replace:

> **Energy (v0.4).** DineroQuest paces learning with energy: each answer uses energy, a mistake
> uses more, and energy refills over time. Energy never shames a learner, never sends a
> reminder or notification, never warns of loss, and never hides or withdraws progress
> already earned. Any paid or advertising-based refill requires a separate commercial and
> legal decision before it is built.

Line 90 ("XP, streaks, hearts, badges, and similar mechanics are supporting mechanisms, not the
product's primary value") is unchanged and still holds.

### 5. Expected user-validation value

Tests whether learners keep learning when mistakes do not end a lesson, and whether a time-paced
pool is accepted. Slice 01 has no analytics (`DQ-DEC-006`), so evidence comes from device QA and
the owner's observation only; beta measurement needs `DQ-DEC-003` events reviewed for energy.

### 6. Privacy, security, financial-content, operational implications

- **Privacy (`07` §13):** two new account-bound fields — energy balance and the time it was last
  computed. Learning-state data, not personal financial data; deleted with the account; no third
  party. `07` §13 enumeration must add them.
- **Security:** server-authoritative only. The client never computes or sends a balance; a new
  `get_energy` read and the existing writes return it. RLS select-own on the new table; no client
  write. The client cannot speed refills: refill uses server time only (`DQ-DEC-004` reasoning).
- **Countdown:** `09` §5 forbids countdowns; the "time until next energy" display needs `09` §5
  amended for this one surface (not on questions; no urgency language).
- **Financial content:** none.
- **Operational:** a learner can be blocked for up to 12.5 hours; support load is unknown.

### 7. Dependency impact

Schema: new `learner_energy` table; `attempt_answers` gains a `round` column (a question may be
answered more than once) with the primary key `(attempt_id, question_id, round)`; the
`wrong_answers <= 1` and `correct + wrong <= total` constraints are dropped. Operations:
`start_lesson_attempt`, `submit_answer`, `complete_lesson_attempt`, `get_attempt_status` change;
`get_energy` is new. Client: lesson reducer and controller (re-ask queue mirrors the server's
`next` item), path and question surfaces, a blocked state, copy. Every existing E2E lesson flow
changes.

### 8. Beta and launch impact

`DQ-DEC-001`'s beta hypothesis (one mistake ends an attempt) is withdrawn and replaced. The
monetisation intent does not change beta: paid subscriptions and advertising remain prohibited
in MVP.

### 9. Documents requiring updates

| Document | Change |
| --- | --- |
| `01_PRODUCT_CHARTER.md` | Energy amendment (element 4) — **owner wording** |
| `02_MVP_SCOPE.md` | `DQ-CAP-026`, `027`, `030` rows; §7 "Anonymous trial" unchanged; §14.2 updated — **status fields: owner** |
| `05_FEATURE_LEDGER.md` | Rows for `026`, `027`, `030` — **status fields: owner** |
| `03_USER_FLOWS.md` | `DQ-FLOW-009` step 7 and failure paths (energy gate); `010` (energy check); `011` step 6 (energy deducted; re-ask); `012` (pause at 0); `013` (completion rule) |
| `04_SCREEN_STATE_MATRIX.md` | Retire `DQ-SCR-015` for Slice 01; new states `DQ-STATE-195`–`199` (below; proposed as 194–198) |
| `07_DATABASE_AND_PRIVACY.md` | Schema, RLS, operations, §13 data inventory |
| `08_DATA_FRESHNESS_CONTRACT.md` | Energy is server-authoritative, refreshed on focus and after each write; the countdown uses the server's `next_refill_at` |
| `09_DESIGN_SYSTEM.md` | §5 countdown exception for the energy surface |
| `10_DESIGN_HANDOFF.md` | Path and question energy display; blocked state |
| `11_TEST_STRATEGY.md` | Energy tests (below) |
| `COPY_DECK.md` | New strings (below) — **owner wording** |
| `DECISION_LOG.md` | `DQ-DEC-015`; `DQ-DEC-001` and `DQ-DEC-002` marked superseded |
| Checklists | Device and two-account scripts for energy |

### 10. Explicit human approval

**Approved 2026-10-01** by Hector Davila, as written: the rules in element 2, the Charter wording
in element 4, the new state IDs (renumbered as noted at the top), the copy, and authority for
Claude Code to apply the `02` and `05` status-field edits listed above.

## New state IDs (approved; renumbered on implementation — see the top)

| ID | Proposed as | State | Surfaces |
| --- | --- | --- | --- |
| `DQ-STATE-195` | 194 | Energy shown (balance and maximum) | `DQ-SCR-009`, `010`, `011` |
| `DQ-STATE-196` | 195 | Out of energy — blocked, with time until the next unit | `DQ-SCR-009`, `010`, `011` |
| `DQ-STATE-197` | 196 | Energy refilled while blocked (the block lifts) | `DQ-SCR-009`, `010`, `011` |
| `DQ-STATE-198` | 197 | Re-asked question (a missed question returns) | `DQ-SCR-011` |
| `DQ-STATE-199` | 198 | Energy unknown (read failed) — no gate is claimed; writes rely on the server's answer | `DQ-SCR-009`, `011` |

## Copy (approved 2026-10-01)

| Key | Español | English |
| --- | --- | --- |
| Energy (accessibility) | Energía: [n] de 25 | Energy: [n] of 25 |
| Out of energy — title | Te quedaste sin energía | You're out of energy |
| Out of energy — body | La energía se recarga sola: 1 cada 30 minutos. | Energy refills on its own: 1 every 30 minutes. |
| Next unit | Siguiente energía en [minutes] min | Next energy in [minutes] min |
| Refilled | Ya tienes energía. Puedes continuar. | You have energy again. You can continue. |
| Re-asked question | Repasemos esta pregunta | Let's review this one |
| Lesson-start rule (replaces the one-mistake rule) | Cada respuesta usa 1 de energía y un error usa 1 más. Las preguntas que falles volverán al final. | Each answer uses 1 energy, and a mistake uses 1 more. Questions you miss come back at the end. |

The energy symbol is a DineroQuest glyph chosen in design review, not Duolingo's artwork.

## Test plan (when approved)

- **pgTAP:** refill arithmetic at boundaries (0, 1 interval, 12.5 h, cap 25, carried remainder)
  through an internal function taking the time as a parameter; cost 1 and 2; never negative; the
  gate on start, resume, and submit; idempotent repeats deduct nothing; re-ask rounds; completion
  only when all correct; RLS negative tests on the new table and column; another learner's
  energy unreadable.
- **Client:** reducer re-ask queue mirrors the server's `next`; blocked states; countdown from the
  server time with clock skew; offline; announcements.
- **E2E:** wrong answer then continue and re-ask; complete after a re-ask; blocked at 0 (the runner
  sets a scratch account's balance by SQL, as it already cross-checks the database); resume after
  refill (balance set back by SQL).
- **Device:** the new checklist steps; feel of the block and countdown.
