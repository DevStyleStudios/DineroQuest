# Migration Ledger

**No migrations exist. None has been written, applied, or verified in any environment.**

As of Slice 01 Step 1 the directory `supabase/migrations/` exists as an empty placeholder
containing only `.gitkeep`. An empty directory is not a migration and is not evidence of one.
`supabase/seed.sql` and `supabase/config.toml` do not exist. No Supabase project has been
created (`OWNER_ACTIONS.md` OA-002).

Record each future migration here with: migration ID, purpose, dependencies, environments
applied, execution evidence, clean-rebuild-from-zero evidence, RLS negative-test verification,
rollback or forward-fix plan, and approver.

Rules carried from `07_DATABASE_AND_PRIVACY.md` section 12:

- Every schema change is a timestamped SQL migration; there is no exception for small changes.
- Dashboard-only schema edits are prohibited in every environment, including development.
- A deployed migration is never edited; a correction is a new migration.
- Row-level security is enabled in the same migration that creates a learner-data table.
- A migration that executed once is not verified. Verification requires reproducibility from a
  clean state, schema assertions, RLS negative tests, and seed compatibility.

| Migration ID | Purpose | Dependencies | Environments applied | Execution evidence | Clean-rebuild evidence | RLS verification | Rollback / forward-fix | Approver |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| _none_ | — | — | — | — | — | — | — | — |
