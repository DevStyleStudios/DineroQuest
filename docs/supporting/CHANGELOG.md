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
- No application screen, navigation, service, authentication flow, Supabase project, migration,
  RLS policy, RPC, seed data, lesson fixture, analytics, or EAS configuration exists. No
  capability status changed; no verification was performed.
