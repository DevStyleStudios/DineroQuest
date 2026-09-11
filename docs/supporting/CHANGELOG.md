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
- **Nothing in Step 2 has been executed or verified.** No Supabase CLI, Docker, or local Postgres
  was available, so no migration ran, no test ran, and no database exists. The SQL was parsed
  against the PostgreSQL grammar and the repository static checks pass; neither proves behaviour.
  No remote Supabase project was created, linked, or touched. No capability status changed.
