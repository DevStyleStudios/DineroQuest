# DineroQuest — Decision memo: the four blocked capabilities

```text
Document: docs/supporting/DECISION_MEMO_2026-08-01.md
Product: DineroQuest
Status: DECISION REQUEST — no decision is recorded until you make one
Prepared: 2026-08-01
Blocks: DQ-CAP-026, DQ-CAP-027, DQ-CAP-041, DQ-CAP-045
Governed by: 01_PRODUCT_CHARTER.md, 02_MVP_SCOPE.md
On decision: results are applied to 02, 05, 06, 07 and logged in docs/supporting/DECISION_LOG.md
```

---

## Read this first — decisions 1 and 2 are not independent

While writing the acceptance criteria for `DQ-CAP-030` and `DQ-CAP-026`, a conflict surfaced that neither document currently states:

> **A perfect-score completion rule makes a multi-mistake allowance meaningless.**

`DQ-CAP-030` says a lesson completes only when *every* answer is correct. So the moment a learner answers one question wrong, the attempt can no longer complete, regardless of how many mistakes the allowance still permits. An allowance of three, or five, does nothing except let the learner keep answering questions in an attempt that is already unable to succeed.

That is worse than useless. It is actively unkind: it lets someone spend four more minutes on a lesson that was already lost on question two, then tells them at the end that they have to start over. The Charter's "achievable progress without fear-based punishment or loss" is hard to reconcile with that.

So the first two decisions are really one decision with three coherent shapes. **Decision 1 below asks you to pick the shape.** Decision 2 then follows almost mechanically.

Decisions 3 and 4 are genuinely independent and can be answered separately.

---

# Decision 1 — The completion rule and the mistake allowance

**Capabilities:** `DQ-CAP-026` (hearts and lesson gating), `DQ-CAP-030` (perfect-score completion)

## What the governing documents currently say

- `DQ-CAP-030` is `APPROVED`: a lesson is complete only when every answer is correct.
- `DQ-CAP-026` is `APPROVED`: wrong answers reduce a mistake allowance that may restrict lesson access.
- The `DQ-CAP-026` registry row is missing its boundary column, so no allowance size, scope, or reset rule exists.
- The Charter requires achievable progress without fear-based punishment or loss, and requires that wrong answers lead to explanation and encouragement.
- The Foundation records the perfect-score rule as *a beta hypothesis that may create unnecessary frustration*, to be evaluated against completion data. It was never presented as settled.

## Options

### Option 1A — Single-mistake attempt *(recommended)*

The allowance is **1 per attempt**. The first incorrect answer ends the attempt: the learner sees the explanation, then returns to the path with an immediate, unpenalised retry. The allowance resets on every new attempt. Perfect-score completion is retained.

- **Coherent:** exhausting the allowance and failing the threshold become the same event, so there is one failure path instead of two that contradict each other.
- **Honest:** the learner finds out immediately, not four questions later.
- **Cheap:** no allowance economy, no pool, no reset schedule, no refill mechanism, no clock.
- **Resolves decision 2 outright** — see below.
- **Cost:** a learner who slips on question one of a six-question lesson restarts the whole lesson. For six short lessons in a beta that is tolerable; for longer lessons later it would not be.
- **Risk to watch in beta:** repeated restarts on a single hard question. Instrument it (see decision 3) rather than guessing.

### Option 1B — Threshold completion, allowance as the real gate

Relax `DQ-CAP-030` to an approved threshold — say, complete at 80% correct — and let the allowance of 3 per attempt be the genuine gate. Wrong answers cost something, but one slip does not doom the attempt.

- **Gentlest to the learner**, and closest to how most learning products behave.
- **Cost:** amends an already-approved capability, so it needs the scope-change procedure in `02_MVP_SCOPE.md` §12. It also weakens the completion signal for validation: "completed" would no longer mean "understood everything in this lesson."
- **Follow-on:** you would need a separate way to represent mastery versus participation, which is new scope.

### Option 1C — Perfect score only; defer the allowance

Keep `DQ-CAP-030`. Reclassify `DQ-CAP-026` as `DEFERRED` and build no allowance at all. The attempt simply ends when a wrong answer makes completion impossible.

- **Simplest to build and to explain.** Functionally close to 1A, without a counter to display, store, or verify.
- **Cost:** loses the visible "you have one chance, take your time" signal, which does real work for a nervous learner. And `DQ-CAP-026` was deliberately approved, so deferring it reverses that.

### Option 1D — Keep both as currently written

Allowance of 3–5 per attempt, perfect-score completion retained.

- **Not recommended.** This is the incoherent combination described above. Recorded here only so the decision is a real choice rather than a default.

## Recommendation

**Option 1A.** It preserves both approved capabilities, removes the contradiction between them, eliminates the refill problem entirely, and produces a clean validation signal: a completion means every answer was correct on that attempt. It is also the cheapest thing to build, which matters when the point of the MVP is to find out whether Spanish-first learners find the loop clear at all.

If beta data shows learners restarting the same lesson repeatedly, 1B remains available as a scope change — and you will have the evidence to justify it, which you do not have today.

## What I need from you

Pick 1A, 1B, 1C, or 1D. If 1A or 1C, also confirm: **should the learner be told the rule before starting a lesson** — something to the effect of "answer every question correctly to complete this lesson" — or only when it becomes relevant? I recommend before, on `DQ-SCR-010`; surprise rules feel like traps.

---

# Decision 2 — The refill mechanism

**Capability:** `DQ-CAP-027` (no-hearts refill)

## What the governing documents currently say

`DQ-CAP-027` is `APPROVED`, but its boundary names only what is *not* permitted: no waiting, no payment, no advertisement-viewing, no coercive refill. No permitted mechanism is named anywhere. Since every conventional refill mechanism is one of the four prohibited ones, the capability as written has no possible implementation.

## Options

### Option 2A — Reclassify as `DEFERRED`; refill is not a mechanism *(recommended, and required if you choose 1A or 1C)*

If the allowance is per attempt, "refilling" is just starting the lesson again. There is no pool to top up, no timer, and no separate operation. `DQ-SCR-015` becomes a brief surface that explains what happened and offers retry — which is already what `DQ-STATE-158` describes.

- **Consistent with the Charter's no-coercion stance by construction**, not by policy.
- The `restore_mistake_allowance` operation in `07_DATABASE_AND_PRIVACY.md` §8.6 is never written.
- `DQ-CAP-027` keeps its identifier permanently and is never reused.

### Option 2B — Free instant refill of an account-level pool

Keep a per-account pool. The learner presses a button and it refills, at no cost and with no wait.

- Satisfies the boundary literally.
- **Cost:** a gate that anyone can open instantly is not a gate. It adds a table column, a controlled operation, a screen, and a test surface, in exchange for a mechanic that changes nothing. Hard to justify to a beta tester who asks what it is for.

### Option 2C — Refill by review

The learner restores the allowance by re-reading the explanations they got wrong.

- Pedagogically the most defensible version of a refill, and genuinely non-coercive.
- **Cost:** it is new scope — a review surface, a review-completion record, and its own flows and states. It is a good idea for a later release, not for an MVP whose job is to find out whether the basic loop is comprehensible.

## Recommendation

**Option 2A**, following from 1A. If you choose 1B instead, then 2C is the better companion and 2B should be avoided.

## What I need from you

Confirm 2A, 2B, or 2C. If 2A, confirm you are comfortable with `DQ-CAP-027` being reclassified `DEFERRED` — it does not disappear, and the identifier is never reused.

---

# Decision 3 — The minimum validation analytics set

**Capability:** `DQ-CAP-041`

## What the governing documents currently say

`DQ-CAP-041` is `APPROVED`, but `02_MVP_SCOPE.md` §14.5 states that events, properties, retention, and consent treatment must be approved before implementation, and that external beta may not begin without an approved measurement plan. The Charter requires evidence of comprehension, trust, learning, and voluntary return. `DQ-CAP-033` limits collection to what is necessary.

## Recommended event set

Nine events. Each maps to a Charter validation criterion, and none carries answer text, explanation text, display names, or email addresses.

| Event | Properties | Validates |
| --- | --- | --- |
| `app_opened` | is_first_open, days_since_last_open | Voluntary return |
| `registration_completed` | language | Funnel entry |
| `onboarding_completed` | language, was_skipped | Comprehension of entry |
| `lesson_started` | unit_id, lesson_id, content_version, language | Engagement with the path |
| `question_answered` | lesson_id, question_id, is_correct, attempt_question_index | Comprehension — the core signal |
| `lesson_attempt_ended` | lesson_id, outcome (completed / threshold_not_met / abandoned), correct_count, total_questions, duration_seconds | Completion and frustration |
| `explanation_viewed` | question_id, dwell_seconds | Whether explanations are read or skipped |
| `error_shown` | error_code, screen_id | Critical failure diagnosis |
| `support_submitted` | category | Trust and friction |

Every event additionally carries: pseudonymous account identifier, timestamp, language, app version, platform, environment.

**Never collected on any event:** answer option text, prompt text, explanation text, display name, email address, IP-derived location, device advertising identifier.

- **Retention:** 13 months, which permits one year-over-year comparison and no more.
- **Consent:** disclosed in the privacy policy and in both store labels as first-party analytics, not used for tracking and not shared. No separate in-app consent screen, on the basis that this is first-party product measurement with no third-party transfer. **This point needs legal confirmation** — if your reviewer disagrees, a consent surface must be added to `04_SCREEN_STATE_MATRIX.md` before beta.
- `question_answered` is the event that makes the Charter's learning-validation criterion measurable. Without it you can measure completion but not comprehension, and completion alone is exactly the "engagement is not validation" trap the Charter warns about.

## Alternatives

- **Leaner:** drop `explanation_viewed` and `question_answered`, keeping only start/end/return/error. Cheaper and more private, but you lose the ability to tell a confusing question from a confusing lesson.
- **Richer:** add per-option selection distribution, which would show *which* wrong answer is attractive. Genuinely useful for content correction, and a larger privacy surface. My view is that it is a good second-release addition once you know the loop works.

## What I need from you

Approve the nine-event set, or name the changes. Confirm the 13-month retention. Confirm whether a legal reviewer will look at the consent position before beta.

---

# Decision 4 — The streak day boundary and the time-zone field

**Capabilities:** `DQ-CAP-028` (streaks), `DQ-CAP-045` (time-zone preference)

## What the governing documents currently say

`DQ-CAP-028` is `APPROVED` with a boundary excluding streak loss, urgency messaging, reminders, **and time-zone dependency**. `DQ-CAP-045` is `APPROVED` to supply a time zone *when a validated product rule requires local-day behavior*. These cannot both be satisfied as written: a streak needs a definition of "day," and every definition of "day" is a time-zone dependency of some kind.

## Options

### Option 4A — Server UTC date

The day boundary is UTC midnight. No time zone is collected or stored.

- Trivial to build and to test.
- **Cost:** wrong for the actual user. UTC midnight is 6pm or 7pm in the continental United States. A learner studying after dinner in Texas would see their evening sessions land on the following day, and a streak would break for someone who studied every single evening. For a product whose primary user is a Spanish-first adult in the U.S., this is a real defect, not a rounding error.

### Option 4B — Device-reported zone, evaluated server-side, not stored *(recommended)*

The client sends an IANA zone identifier (for example `America/Chicago`) with each activity write. The server computes the local date, stamps `activity_days`, and does not persist the zone as a profile field.

- Correct local-day behavior for the learner.
- Honours `DQ-CAP-028`'s boundary in the sense that matters: **no stored preference, no profile field, no collection surface, nothing to change in the profile UI.**
- Clock manipulation cannot fabricate a day, because the server stamps the record; at most it shifts a boundary.
- `DQ-CAP-045` stays `DEFERRED` and no time-zone column is created.
- **Honest caveat:** an IANA identifier is still a small piece of coarse location information transmitted with each write. It is far coarser than precise location and is not stored, but it is not nothing, and it must appear in the disclosure inventory in `07_DATABASE_AND_PRIVACY.md` §13.

### Option 4C — Stored time-zone preference

Collect and store a learner-confirmed time zone, as `DQ-CAP-045` originally contemplated.

- Most explicit and most auditable — the learner sees and controls the value.
- **Cost:** amends `DQ-CAP-028`'s boundary, adds a column, adds a collection surface to onboarding, adds a profile control, and adds a field to every privacy disclosure. That is a lot of surface for a P2 motivational mechanic.

### Option 4D — Defer streaks entirely

Reclassify `DQ-CAP-028` as `DEFERRED`. No streak, no day boundary, no `activity_days` table, no time-zone anything.

- The cleanest privacy position and the least code.
- **Cost:** loses a low-cost, non-coercive encouragement signal that the Charter permits, and removes one input to the voluntary-return validation criterion — though `app_opened` from decision 3 covers return on its own.

## Recommendation

**Option 4B.** It gives the learner a correct local day, stores nothing, and does not require amending `DQ-CAP-028`'s boundary. If the coarse-location caveat is unacceptable to you or to a legal reviewer, **4D** is the right fallback — a streak is not worth a privacy argument in a product whose main promise is privacy.

I would not recommend 4A under any circumstances. A streak that breaks for someone who studied every evening is worse than no streak.

## What I need from you

Pick 4A, 4B, 4C, or 4D. If 4B, confirm you accept the zone identifier appearing in the disclosure inventory.

---

# Summary — what I would do if you told me to just decide

| # | Decision | Recommendation | Net effect on the package |
| --- | --- | --- | --- |
| 1 | Completion rule and allowance | **1A** — allowance of 1 per attempt, perfect score retained | `DQ-CAP-026` unblocked and `SPECIFIED`; `DQ-CAP-030` unchanged |
| 2 | Refill mechanism | **2A** — no mechanism; retry is the recovery | `DQ-CAP-027` reclassified `DEFERRED`; `DQ-SCR-015` simplifies; one controlled operation removed |
| 3 | Analytics | **3** — the nine-event set, 13-month retention, no separate consent screen pending legal confirmation | `DQ-CAP-041` unblocked and `SPECIFIED`; disclosure inventory updated |
| 4 | Streak day boundary | **4B** — device-reported zone, evaluated server-side, not stored | `DQ-CAP-028` unblocked; `DQ-CAP-045` reclassified `DEFERRED`; `activity_days` becomes writable |

That combination clears all four blocks, removes one screen's worth of complexity, adds no new stored personal data, and leaves the beta able to measure comprehension rather than only engagement.

---

# What happens after you decide

1. `02_MVP_SCOPE.md` §5 rows and §14 are rewritten to record each decision, its date, its approver, and its rationale.
2. `05_FEATURE_LEDGER.md` statuses move from `BLOCKED` to `SPECIFIED` or `DEFERRED`, and the blocked register empties.
3. `06_ARCHITECTURE.md` §12 and §18 resolve; `restore_mistake_allowance` is removed if 2A.
4. `07_DATABASE_AND_PRIVACY.md` gains the allowance default, the `activity_days` write rule, the analytics table and retention, and an updated §13 disclosure inventory.
5. `03_USER_FLOWS.md` DQ-FLOW-009 through DQ-FLOW-013 gain the allowance and threshold behavior.
6. Each decision is logged in `docs/supporting/DECISION_LOG.md` with alternatives, rationale, approval, date, and affected documents.

No decision is recorded, and no document changes, until you say so.
