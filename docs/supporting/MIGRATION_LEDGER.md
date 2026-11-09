# Migration Ledger

**No migration has been executed, applied, or verified in any environment.**

Four migration files now exist in `supabase/migrations/`. They are source files
only. `07_DATABASE_AND_PRIVACY.md` section 12.8 is explicit: "A migration is not
verified because it executed once." None of these has executed even once.

## Blocking prerequisite

The authoring machine has **no Supabase CLI, no Docker, and no local Postgres**.
`supabase db reset`, `supabase test db`, and `supabase db diff` could not be run.
Until that tooling exists, or CI provides it, no migration in this ledger may be
described as applied, reproducible, or verified.

```text
supabase --version  -> command not found
docker --version    -> command not found
psql --version      -> command not found
```

## What was checked instead

Every migration and the seed were parsed against the real PostgreSQL grammar
(libpg-query via `pgsql-parser`, run from a throwaway project outside this
repository so that no dependency was added). All files parsed cleanly:

| File | Statements | Parse result |
| --- | --- | --- |
| `202609100001_identity_and_consent.sql` | 22 | OK |
| `202609100002_curriculum.sql` | 23 | OK |
| `202609100003_attempts_and_progress.sql` | 25 | OK |
| `202609100004_controlled_operations.sql` | 24 | OK |
| `seed.sql` | 5 | OK |

**Parsing proves grammar, nothing else.** It does not prove that a table is
created, that a policy denies anything, that a function behaves as specified,
that the seed satisfies its constraints, or that the schema reproduces from
clean. Every one of those requires execution.

## Migration register

| Migration ID | Purpose | Dependencies | Environments applied | Execution evidence | Clean-rebuild evidence | RLS verification | Rollback / forward-fix | Approver |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `202609100001_identity_and_consent` | Creates `profiles` and `policy_acceptances` with RLS enabled and forced, the column-level UPDATE grant on `profiles`, and the shared `set_updated_at` trigger function. | `auth.users` (Supabase Auth) | **None** | **None — never executed** | **None** | **None — tests written, never run** | Forward fix by new migration. Never edit a deployed migration (07 section 12.4). | Not approved; awaiting review |
| `202609100002_curriculum` | Creates `units`, `lessons`, `questions`. Published-only read policies on units and lessons. `questions` receives no client policy at all. | 0001 | **None** | **None — never executed** | **None** | **None** | Forward fix by new migration. | Not approved; awaiting review |
| `202609100003_attempts_and_progress` | Creates `lesson_attempts`, `attempt_answers`, `lesson_progress`. Select-own policies only; no client write policy. Partial unique index for one open attempt per learner per lesson. | 0001, 0002 | **None** | **None — never executed** | **None** | **None** | Forward fix by new migration. | Not approved; awaiting review |
| `202609100004_controlled_operations` | Creates `create_own_profile`, `get_lesson_content`, `start_lesson_attempt`, `submit_answer`, `complete_lesson_attempt`, `get_attempt_status`. All SECURITY DEFINER with pinned `search_path`; execute granted to `authenticated` only. | 0001, 0002, 0003 | **None** | **None — never executed** | **None** | **None** | Forward fix by new migration. | Not approved; awaiting review |
| `202610010001_submit_answer_reveals_correct_option` | Replaces `submit_answer` with the same body plus `correct_option_index` in its `ok` and `already_answered` results (`DQ-DEC-013`). Privileges restated, unchanged. | 0004 | Local development stack only, applied with `supabase migration up` on 2026-10-01 (no reset; owner accounts kept) | `supabase test db` **158/158**, including three new assertions in `03_controlled_operations` | Not run: no reset, to keep the owner's local accounts | Unchanged: no table, policy, or grant change | Forward fix by new migration | Hector Davila — approved the behaviour (`DQ-DEC-013`); migration review pending |
| `202610010002_energy` | `DQ-DEC-015`: creates `learner_energy` (RLS enabled and forced, select-own, no client write) and a `private` schema (no client `USAGE`) with the refill, spend, and queue helpers; `attempt_answers` gains `round` and the key `(attempt_id, question_id, round)`; drops the one-mistake and counts-within-total constraints on `lesson_attempts`; replaces `start_lesson_attempt`, `complete_lesson_attempt`, `get_attempt_status`; drops the 3-argument `submit_answer` for a 4-argument one; adds `get_energy`. Privileges restated; `anon` gets nothing. | 0003, 0004, 202610010001 | Local development stack only: dry run in a rolled-back transaction, then `supabase migration up` on 2026-10-01 (no reset; owner accounts kept) | `supabase test db` **212/212** in 6 files, including the new `05_energy` (39) and updated `01`–`04`; a planted defect (refill without the carried remainder) failed 4 assertions, then reverted | Not run: no reset, to keep the owner's local accounts | `05_energy` and `02_rls_negative` E1–E3: `learner_energy` unreadable and unwritable across learners and by its owner; no client `USAGE` on `private` | Forward fix by new migration | Hector Davila — approved the behaviour (`DQ-DEC-015`); migration review pending |
| `202611090001_xp` | `DQ-CAP-024`, `DQ-DEC-023`: adds `profiles.xp` and `lesson_attempts.xp_awarded` (not null, default 0, non-negative; no client grant), `private.xp_first_completion()` (10; no client execute); replaces `complete_lesson_attempt` (locks the profile row; awards only when the lesson was never completed; returns `xp_awarded`, `xp_total`; a replay returns the stored award) and `get_attempt_status` (adds both). | 0003, 0004, 202610010002 | **Isolated beta development stack only** (`dineroquest-beta`, `scripts/dev/isolated-db.mjs`), 2026-11-09: `migration up`, then a from-zero `db reset`. **Not applied to the owner's QA stack.** | `supabase test db` **243/243** in 7 files, including the new `06_xp` (29) and two new `02_rls_negative` assertions | From-zero `db reset` on the isolated stack: all 7 migrations and the seed applied; 243/243 | `06_xp`: no client update of `profiles.xp` or `xp_awarded`, no client execute on the helper, no other learner's total visible; `02` NEG 7 and 12b | Forward fix by new migration | Hector Davila — approved the rule (`DQ-DEC-023`); migration review pending |

## Deliberate omissions from the 07 section 5 schema

Each is required by `DQ-DEC-006` and must not be added without a recorded
decision:

| Object | Status | Reason |
| --- | --- | --- |
| `profiles.xp`, `lesson_attempts.xp_awarded` | Not created | No XP schema or logic in Slice 01 |
| `profiles.mistake_allowance_remaining` | Not created | The allowance is per attempt, not per account |
| `profiles.current_streak`, `longest_streak`, `last_activity_date` | Not created | Streaks are outside Slice 01 |
| `profiles.timezone` | Not created | `DQ-CAP-045` deferred |
| `activity_days` | Not created | Streaks are outside Slice 01 |
| `support_requests` | Not created | `DQ-CAP-042` is outside Slice 01 |
| `restore_mistake_allowance` | Not created, under any name | `DQ-CAP-027` deferred; `DQ-DEC-002` |
| `delete_own_account` | Not created | `DQ-CAP-009` is outside Slice 01 |

## Documented deviations from `07_DATABASE_AND_PRIVACY.md` section 8

Both are required by `DQ-DEC-006` and are recorded here rather than applied
silently:

1. **Section 8.2 rule 2** (reject `start_lesson_attempt` when the account-level
   allowance is zero) is not implemented. There is no account-level allowance.
2. **Section 8.3 rule 7** (decrement `mistake_allowance_remaining` on an
   incorrect answer) is not implemented. Instead the first incorrect answer ends
   the attempt: `threshold_met = false` and `completed_at = now()`, per
   `DQ-DEC-001`. Rule 8's "remaining allowance" return value is replaced by
   `attempt_ended`.
3. **Section 8.4 rules 6 and 8** (award XP in the completion transaction; write
   `activity_days`) are not implemented, because neither object exists in
   Slice 01.

## Operational dependency to preserve

The controlled operations write to tables that have `FORCE ROW LEVEL SECURITY`
and no client write policy. They can do so because a SECURITY DEFINER function
runs as its owner and the migration owner carries `BYPASSRLS`. If a function is
ever re-created under a role without that attribute, every protected write will
fail with a permission error rather than a policy error. This has not been
observed in a running database; it is a design dependency to check on first
execution.

## Required before any capability status changes

1. Install Supabase CLI and Docker, or provision Postgres in CI.
2. `supabase db reset` from zero, then `supabase test db`.
3. All twenty applicable negative tests in `07` section 6.3 must pass. Fifteen
   are implemented in `supabase/tests/02_rls_negative.test.sql`; five are not
   applicable in Slice 01 because the attacked object does not exist, and their
   absence is asserted in `01_schema.test.sql` instead.
4. Regenerate and commit database types (`06` section 5 rule 4). Not done: the
   generator requires a running database.
