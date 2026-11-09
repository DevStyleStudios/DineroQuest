# XP — Beta Specification (`DQ-CAP-024`)

**Status:** rule APPROVED (`DQ-DEC-023`); placement on Learn and Profile APPROVED (`DQ-DEC-024`). Server,
completion, Profile, and Learn displays IMPLEMENTED — UNVERIFIED on `slice-01/beta-critical` (`DQ-AI-026`,
`DQ-AI-027`); copy approved as working copy (`WORKING_COPY_KEYS`). Not device-verified. No `05` status changed.

## 1. Rule

10 XP for the **first accepted completion** of a lesson; **0** for any later completion of the same lesson. No XP
per answer, for speed, for first-try accuracy, or for streaks; no levels (`DQ-CAP-025` deferred). XP has no money
value and nothing can be bought or exchanged with it (criterion 4). Energy is unchanged: completing costs nothing.

## 2. Where learners see XP

| Surface | What it shows | State |
| --- | --- | --- |
| Completion, `DQ-SCR-014` | "+10 XP" under the title, read as "Ganaste 10 XP" / "You earned 10 XP", **only** when the server recorded an award above 0. A repeat completion (0) shows nothing about XP | Implemented |
| Profile, `DQ-SCR-017` | The account's total, with one line saying XP shows progress and has no money value ("Los XP muestran tu progreso. No tienen valor en dinero.") | Implemented |
| Learning path, `DQ-SCR-009` | The total, compactly: "20 XP" in a quiet pill in the **leading slot of the top bar**, opposite the energy chip; read as one phrase, "Tienes 20 XP" / "You have 20 XP"; not a control. No coin, gem, or currency-like glyph and no money colour. Re-read when the learner refreshes the path and after any completion | Implemented (`DQ-DEC-024`) |

**Why the "no money value" line is on Profile only.** `03` `DQ-FLOW-013` requires that XP "be identified as
nonredeemable and must not imply financial value **where clarification is needed**"; `05` `DQ-CAP-024` criterion 4
and `04` `DQ-STATE-162` require XP to be presented as a nonredeemable progress signal. The requirement exists, so
the line is kept (`DQ-DEC-024`). It is placed once, on Profile, where the total sits beside the learner's name and
reads most like a balance; the Learn pill and the completion line avoid any money-like treatment instead of
repeating the sentence.

No XP appears during a lesson, on the feedback sheet, or in any notification (there are none).

## 3. How a completion is handled when something goes wrong

| Case | What happens | Why it cannot double-award |
| --- | --- | --- |
| **Normal** | `complete_lesson_attempt` records the completion and the award in one transaction and returns `xp_awarded` and `xp_total` | — |
| **Double tap / repeated press** | The client sends one completion request per attempt (existing single-flight); a second request with the same key returns the stored result | The idempotency key is unique per attempt |
| **Reply lost after the server recorded it** | The client does not resend. It reads `get_attempt_status`, which reports `completion_recorded`, the stored `xp_awarded`, and `xp_total`; the completion screen shows the stored figure (`DQ-STATE-074`) | The award is read back, never recomputed |
| **Reply lost and the status read also fails** | The reconciliation surface (`DQ-SCR-016`) keeps the reference; nothing about XP is shown until the read succeeds | Nothing is claimed while unknown (criterion 5) |
| **Proven not recorded** | The learner may complete again with a fresh key; the award is decided then | The award is part of the same write |
| **Two attempts of the same lesson completing at once** (two devices) | The profile row is locked first, so they run one after the other; only the first sees "never completed" | Serialized per learner |
| **App closed mid-completion** | Same as a lost reply: the pending reference is reconciled on the next open | As above |

## 4. If the award fails

The award is not a separate step. It is written in the **same database transaction** as the completion, so the
two succeed or fail together: there is no state where a completion is recorded without its award, or an award
without a completion. If the transaction fails, the completion is not recorded and the existing
completion-failure path applies (the answers stay saved; the learner can complete again). If a server does not
report XP at all (for example, an older database), the client shows **no** XP figure rather than 0.

## 5. Data and privacy

`profiles.xp` (total) and `lesson_attempts.xp_awarded` (per attempt): class `LEARNING` (`07` section 3), private
to the account, deleted with it. No client role can write either column or call the award helper
(`supabase/tests/06_xp.test.sql`, `02_rls_negative` NEG 7 and 12b).

## 6. Verification

`DQ-AI-027` (2026-11-09): Learn and Profile totals covered by component tests (shown with its spoken label; no
figure, not 0, while unavailable; re-read on refresh). The emulator matrix result for this build is recorded in
the `DQ-AI-027` report when run.

Newly run 2026-11-09 on the isolated beta stack: pgTAP 243/243 (29 XP assertions), also after a from-zero reset;
`npm run check` 550/550 (controller and screen XP tests). Not run: the emulator matrix with XP, any device, the
owner's QA stack (deliberately not migrated). `DQ-CAP-024` stays `SPECIFIED` in `05` until evidence for every
criterion is recorded by the owner.

## 7. Decided

- **Path XP total** — DECIDED (`DQ-DEC-024`): shown on both Learn and Profile. This matches `04` section 7, which
  already embeds the XP total in `DQ-SCR-009`, so no `04` deviation is needed. `09` (top bar, v1.0) and `10`
  (`DQ-SCR-009`) record the leading-slot placement. Schedule effect: none material (about half a day, done).
