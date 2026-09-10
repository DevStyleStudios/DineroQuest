# DineroQuest

Spanish-first, bilingual mobile learning for everyday U.S. financial concepts.

This repository is in **controlled Slice 01 implementation**. It contains the
canonical document package and, as of this commit, a repository baseline only.
**No application feature, screen, database schema, migration, or build exists.**

---

## Read this before doing anything

This README routes; it does not decide. It is not a source of project truth and
must never be used in place of the canonical documents.

| You need | Read |
| --- | --- |
| Where authority lives, and the implementation gate | `docs/00_PROJECT_INDEX.md` |
| What the product is and its principles | `docs/01_PRODUCT_CHARTER.md` |
| Which capabilities are in scope | `docs/02_MVP_SCOPE.md` |
| Capability status and evidence — the only status authority | `docs/05_FEATURE_LEDGER.md` |
| Client architecture, layering, environments, CI rules | `docs/06_ARCHITECTURE.md` |
| Schema, RLS, privacy, deletion, migration conventions | `docs/07_DATABASE_AND_PRIVACY.md` |
| Cache keys, staleness, reconciliation | `docs/08_DATA_FRESHNESS_CONTRACT.md` |
| What testing is required and what "verified" means | `docs/11_TEST_STRATEGY.md` |
| Rules for AI contributors | `docs/13_AI_OPERATING_GUIDE.md` and `CLAUDE.md` |
| Approved decisions | `docs/supporting/DECISION_LOG.md` |

The current implementation boundary is `DQ-DEC-006`.

---

## What exists in this repository right now

- The canonical document package under `docs/`.
- Tooling configuration: TypeScript, Expo, Babel, ESLint, Jest, and CI.
- Empty directory placeholders establishing the structure in
  `docs/06_ARCHITECTURE.md` section 5.

## What does not exist yet

No screens, navigation, authentication, services, lesson content, Supabase
project, migrations, RLS policies, RPCs, seed data, analytics, EAS
configuration, or build. No capability in `docs/05_FEATURE_LEDGER.md` has moved
beyond `SPECIFIED`, and nothing in this repository has been verified.

---

## Local checks

```bash
npm install      # install from the committed lockfile
npm run typecheck
npm run lint
npm test
npm run check    # all three
```

`npm run lint` enforces the Supabase client boundary: only `src/services/` may
import the Supabase client (`docs/06_ARCHITECTURE.md` section 5 rule 2).

CI runs the same three checks. Migration validation, RLS negative tests, and a
compiling build are required by `docs/06_ARCHITECTURE.md` section 15 and are
deliberately absent until the code they check exists.

---

## Environment

Copy `.env.example` to `.env` and fill values locally. `.env` is git-ignored and
is never committed. The Supabase service-role key is never stored in this
repository in any form.

No Supabase project, Expo/EAS account, or store account has been established.
See `docs/supporting/OWNER_ACTIONS.md`.

---

## Contributing rules that are not negotiable

1. Work happens on a `slice-01/...` branch. Do not push or merge to `main`
   without the Product Owner's review (`DQ-DEC-006`).
2. Every AI-assisted implementation commit carries `Assisted-by: Claude Code`,
   and every AI session is recorded in `docs/supporting/AI_EXECUTION_LOG.md`.
3. Never commit a secret, a `.env`, a keystore, or a store credential.
4. Never suppress a type or lint error to make a check pass.
5. Only a human may record a verification result or promote a capability in
   `docs/05_FEATURE_LEDGER.md`.
