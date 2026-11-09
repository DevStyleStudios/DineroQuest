# DineroQuest — Claude Code adapter

Read before every task, in this order: `docs/00_PROJECT_INDEX.md`, `docs/01_PRODUCT_CHARTER.md`, `docs/02_MVP_SCOPE.md`, the document governing the task, `docs/05_FEATURE_LEDGER.md`, `docs/supporting/DECISION_LOG.md`, and `docs/13_AI_OPERATING_GUIDE.md`.

The implementation gate is open only for controlled Slice 01. Work on a `slice-01/...` branch; do not push or merge to `main`. Record each implementation session in `docs/supporting/AI_EXECUTION_LOG.md`. Every implementation commit must include `Assisted-by: Claude Code`.

Slice 01 is the single bilingual Budgeting lesson vertical slice. It has account-level energy under `DQ-DEC-015` (max 25; 1 per answer, 1 more for a mistake; +1 per 30 minutes of server time; blocked at 0) — a wrong answer no longer ends the attempt, and missed questions return until answered correctly — with no paid or ad refill, no XP, no stored timezone or streaks, no analytics, no profile or sign-out surface, and no empty units. Registration must use the approved `create_own_profile` RPC rather than Auth display-name metadata.

Do not invent scope, change canonical status fields, or claim a verification result without the required evidence. Do not use production credentials or create public/beta release artifacts. Treat `DQ-DEC-006` as the current Slice 01 decision record, as amended by `DQ-DEC-015` (which supersedes `DQ-DEC-001` and `DQ-DEC-002`).

## Authorized next task

Steps 1–6b are complete (see `AI_EXECUTION_LOG.md`). `bba7aeb` is frozen as the pre-Step-7 baseline (branch `backup/pre-step7-bba7aeb`, tag `pre-step7-device-qa-bba7aeb`). The authorized task is **Step 7** (Product Owner, 2026-09-30): implement the Step 7 fixes and the Duolingo-parity gaps classified GAP in `docs/supporting/DUOLINGO_PARITY_GAP_ANALYSIS.md` under `DQ-DEC-012`, with specification and test updates, as one controlled batch; surface every parity change that conflicts with governance instead of making it. Claude Code does not execute device QA, record a device result, claim device, screen-reader, two-account, or localization verification, or change a status in `05_FEATURE_LEDGER.md`. No E2E CI workflow is added until the owner revisits that (`DQ-DEC-008`). The one exception to the ledger rule: the `05` status fields for `DQ-CAP-026`, `027`, and `030` were edited under the owner's explicit authority in the approved `DQ-DEC-015` record (`DQ-AI-017`). Never commit `backups/`.
