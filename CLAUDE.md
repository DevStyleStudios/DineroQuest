# DineroQuest — Claude Code adapter

Read before every task, in this order: `docs/00_PROJECT_INDEX.md`, `docs/01_PRODUCT_CHARTER.md`, `docs/02_MVP_SCOPE.md`, the document governing the task, `docs/05_FEATURE_LEDGER.md`, `docs/supporting/DECISION_LOG.md`, and `docs/13_AI_OPERATING_GUIDE.md`.

The implementation gate is open only for controlled Slice 01. Work on a `slice-01/...` branch; do not push or merge to `main`. Record each implementation session in `docs/supporting/AI_EXECUTION_LOG.md`. Every implementation commit must include `Assisted-by: Claude Code`.

Slice 01 is the single bilingual Budgeting lesson vertical slice. It has one-incorrect-answer terminal attempts with immediate retry, no account-level allowance/refill, no XP, no stored timezone or streaks, no analytics, no profile or sign-out surface, and no empty units. Registration must use the approved `create_own_profile` RPC rather than Auth display-name metadata.

Do not invent scope, change canonical status fields, or claim a verification result without the required evidence. Do not use production credentials or create public/beta release artifacts. Treat `DQ-DEC-006` as the current Slice 01 decision record.

## Authorized next task

Execute **Step 1 only**: establish the local repository/environment record and CI skeleton described by the governing architecture and AI guide. Do not create Supabase migrations, application features, or lesson data; report the exact files changed, command output, unknowns, and any blocker before Step 2.
