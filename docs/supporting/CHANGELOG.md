# Changelog

## Unreleased

- Pre-implementation canonical package completed; no application build, migration, or release exists.
- Slice 01 Step 1 — repository baseline established on branch `slice-01/step-1-environment`:
  Git initialised in the workspace; `.gitignore`, `.env.example` (variable names only),
  `package.json` with committed lockfile, TypeScript, Babel, ESLint, Jest, `app.config.ts`,
  root `README.md`, and a GitHub Actions workflow running typecheck, lint, and Jest.
  Empty directory placeholders were created for the structure in `06_ARCHITECTURE.md` section 5.
  The ESLint Supabase-client boundary rule required by `06_ARCHITECTURE.md` section 5 rule 2 is
  active and was confirmed to fire outside `src/services/`.
- Slice 01 Step 2 — local database foundation authored, **not executed**:
  `supabase/config.toml` (local development only, no key or project reference);
  four migrations creating `profiles`, `policy_acceptances`, `units`, `lessons`, `questions`,
  `lesson_attempts`, `attempt_answers`, and `lesson_progress`, each with row-level security
  enabled and forced in the same migration that creates it;
  six controlled operations (`create_own_profile`, `get_lesson_content`, `start_lesson_attempt`,
  `submit_answer`, `complete_lesson_attempt`, `get_attempt_status`), all SECURITY DEFINER with a
  pinned `search_path` and execute granted only to `authenticated`;
  a development-only seed containing exactly one bilingual Budgeting lesson with three questions;
  and three pgTAP suites totalling 98 assertions covering schema, the Slice 01 boundary, fifteen
  applicable RLS negative tests, and controlled-operation behaviour.
- The Slice 01 rules are now expressed in the schema: the first incorrect answer ends that attempt
  (`threshold_met = false`, `completed_at` set), a retry is a new attempt, and a check constraint
  permits at most one wrong answer per attempt. There is no account-level allowance, no refill
  operation, no XP column or logic, no stored time zone, no streak table or column, no analytics,
  and no support table.
- Step 2 was authored without execution — no Supabase CLI, Docker, or local Postgres was
  available at the time — and was **subsequently executed locally on 2026-09-19** (`DQ-AI-005`):
  `supabase db reset` applied all four migrations and the seed from zero, and `supabase test db`
  ran the three suites. That run also repaired the two suites that had aborted at their first
  assertion because they called `dq_test` helpers after switching to the `authenticated` role.
  Suite totals are now 107 assertions (`00` 6, `01` 50, `02` 21, `03` 30). The run is local only:
  no remote Supabase project has been created, linked, or touched, and no capability status changed.
- Slice 01 Step 3 — language, onboarding, registration, sign-in, session resolution, and
  privacy-safe protected-route clearing:
  `DQ-SCR-001` session resolution, `DQ-SCR-002` language selection, `DQ-SCR-003` onboarding,
  `DQ-SCR-004` account access, `DQ-SCR-005` registration, `DQ-SCR-006` sign-in, the root error
  surface `DQ-SCR-026`, and the protected route group.
  Registration goes through the approved `create_own_profile` RPC and records both required
  policy-version acceptances; the display name is never written to Auth metadata (`DQ-DEC-006`).
  `AuthSessionProvider` exposes the six-state session status from `06_ARCHITECTURE.md` section 7.1
  and holds the protected route group closed until account-bound state is confirmed to belong to
  the resolved account (`DQ-STATE-128`).
  A typed service layer, the section 10.1 error taxonomy, a bilingual copy resource whose
  completeness is a type error to break, design tokens from `09_DESIGN_SYSTEM.md`, and shared
  form, button, choice, status, and screen-scaffold components.
  CI gained the compiling-bundle check that `06_ARCHITECTURE.md` section 15 requires.
- **Nothing in Step 3 is verified.** 89 automated tests pass at this commit and a 24-check local
  script exercised registration, sign-in, consent, and cross-account denial against the local
  stack. None of that is device, two-account, accessibility, localization, content-review, or
  privacy-review evidence, all of which require a named human. No capability status changed. The
  Copy Deck strings added for this step have had no bilingual or content review.
