# DineroQuest

Bilingual mobile learning for everyday U.S. financial concepts, built for
English and Spanish as peer languages (`DQ-DEC-007`).

This repository is in **controlled Slice 01 implementation**. As of this commit
it contains the canonical document package, the local database and controlled
operations (Step 2), the language, onboarding, registration, sign-in and
session-resolution surfaces (Step 3), the one reviewed development lesson
(Step 4), and the learning path and lesson loop (Step 5). Nothing has been
verified: no capability in `docs/05_FEATURE_LEDGER.md` has moved beyond
`SPECIFIED`.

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
- **Step 2** — four migrations, eight tables with RLS enabled and forced, six
  SECURITY DEFINER controlled operations, a development seed with one bilingual
  Budgeting lesson, and three pgTAP suites under `supabase/`.
- **Step 3** — `DQ-SCR-001` session resolution, `DQ-SCR-002` language selection,
  `DQ-SCR-003` onboarding, `DQ-SCR-004` account access, `DQ-SCR-005`
  registration through the `create_own_profile` RPC, `DQ-SCR-006` sign-in, and
  the protected route group whose guard enforces `DQ-STATE-128`.
- **Step 4** — the seeded Budgeting lesson revised to `content_version` 2 with
  fixed identifiers, and a fourth pgTAP suite that asserts on the lesson the
  seed actually ships. The Product Owner's internal development-only review is
  recorded in the `supabase/seed.sql` header; external financial-content and
  bilingual review (`OA-004`) has not happened.
- **Step 5** — `DQ-SCR-009` learning path, `DQ-SCR-010` lesson start,
  `DQ-SCR-011`/`012` question and server feedback, `DQ-SCR-013` exit
  confirmation, `DQ-SCR-014` completion, `DQ-SCR-015` attempt ended with
  immediate retry, and `DQ-SCR-016` completion reconciliation, all behind the
  protected guard. Correctness, attempt end, and completion come only from the
  server; unknown outcomes are reconciled by `get_attempt_status`.

The Step 4 lesson is development-only. It must not reach an external tester, a
beta, or a release build while `OA-004` specialist review is outstanding.

## What does not exist yet

No profile or settings surfaces, sign-out surface, password recovery, account
deletion, support surface, global offline carrier (`DQ-SCR-024`), analytics,
remote Supabase project, EAS configuration, or store build. Those belong to
Slice 01 Steps 6–7 or are outside Slice 01 entirely.

**Nothing in this repository has been verified.** The automated checks below
prove only what each test name states. Device, two-account, accessibility,
localization, content-review, and privacy-review evidence all require a named
human (`docs/11_TEST_STRATEGY.md` section 3) and none exists.

---

## Local checks

```bash
npm install      # install from the committed lockfile
npm run typecheck
npm run lint
npm test
npm run check    # all three
```

The database suites need the local Supabase stack, which CI does not have:

```bash
npx --yes supabase@2.119.0 start
npx --yes supabase@2.119.0 db reset      # apply every migration and the seed from zero
npx --yes supabase@2.119.0 test db       # the pgTAP suites
npm run db:types           # regenerate src/types/database.ts after a migration
```

The Supabase CLI is pinned to **2.119.0** (`DQ-DEC-024`): always name the version, because
a bare `npx supabase` resolves to whatever is newest and a new major can change the local
images. It is invoked through `npx` rather than installed as a dependency, so the pin is the
version written in each command (`tests/unit/supabase-cli-pin.test.ts` enforces it).

**Beta development uses an isolated stack** (`DQ-DEC-023` item 8), never the owner's QA
stack: `node scripts/dev/isolated-db.mjs` writes `../DineroQuest-betadb` with its own
`project_id` (`dineroquest-beta`) and ports (55320–55324); run the commands above from that
folder. **Postgres versions differ**: the QA stack runs `17.6.1.171` (images from an earlier
2.x CLI) and the beta stack `17.11.0.002` (CLI 2.119.0). See
`docs/supporting/MIGRATION_LEDGER.md`, "Local stack versions", for what that means for evidence.

`npm run lint` enforces the Supabase client boundary: only `src/services/` may
import the Supabase client (`docs/06_ARCHITECTURE.md` section 5 rule 2).

CI runs the three static checks and a bundle that must compile. Migration
validation and RLS negative tests are required by `docs/06_ARCHITECTURE.md`
section 15 and are still absent from CI, because wiring a Supabase service into
the workflow is a separate decision; they run locally with the commands above.

---

## Environment

Copy `.env.example` to `.env` and fill values locally. `.env` is git-ignored and
is never committed. The Supabase service-role key is never stored in this
repository in any form.

To run the app against the local stack, set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` to the values `npx --yes supabase@2.119.0 status`
prints, then `npx expo start`. On a physical phone the URL must use the
computer's LAN address rather than `127.0.0.1`. Without them the
product presents the approved `DQ-STATE-090` treatment rather than crashing, and
logs the missing variable names outside production.

`EXPO_PUBLIC_PRIVACY_POLICY_URL` and `EXPO_PUBLIC_TERMS_URL` may be left empty:
no public policy page is published yet, so registration surfaces
`DQ-STATE-145` (resource unavailable) instead of fabricating policy text. The
consent records use the internal placeholder version approved by `DQ-DEC-006`,
which no external tester, beta, or release may rely on.

No remote Supabase project, Expo/EAS account, or store account has been
established. See `docs/supporting/OWNER_ACTIONS.md`.

---

## End-to-end tests (Android emulator)

Development evidence only: **emulator-verified, not physical-device-verified**
(`docs/11_TEST_STRATEGY.md` section 2.1). The tool choice, Maestro, was approved
in `DQ-DEC-008` (2026-09-30). The suite runs locally; it is not a CI job.

**Prerequisites (one-time):**

- Android SDK with an emulator image (this machine: AVD `Pixel_8`, Android 17).
- Java 17 or newer. Android Studio's bundled JDK is used if `JAVA_HOME` is unset
  (`C:\Program Files\Android\Android Studio\jbr`).
- Maestro CLI, from its release zip, unzipped to `%USERPROFILE%\.maestro\maestro`
  (or set `MAESTRO_HOME`). Nothing else is installed, and nothing is added to the
  system `PATH`.
- Docker Desktop and the local Supabase stack (`npx --yes supabase@2.119.0 start`). Never
  `supabase db reset`: the runner deletes only its own scratch accounts.

**Each run:**

1. Start the emulator: `%LOCALAPPDATA%\Android\Sdk\emulator\emulator -avd Pixel_8`.
2. Start Metro: `npx expo start`. If Expo Go is missing from the emulator, the
   runner installs it from the Expo CLI's APK cache. The runner opens the project
   at `exp://127.0.0.1:8081` through `adb reverse`, so airplane mode cuts only the
   app's own network (the Supabase API on the LAN address in `.env`) while Expo
   Go keeps its link to Metro. `.env` needs no change and the iPhone setup is
   unaffected; `E2E_APP_URL` overrides the project URL if it ever must differ.
3. Run one of:
   - `npm run e2e:android` — Spanish baseline, core flows.
   - `npm run e2e:android:matrix` — every device condition (Spanish, English,
     largest text, dark mode, reduced motion, dark + largest + Spanish), all
     flows, and the accessibility tour; writes
     `docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md`.
   - `node scripts/e2e/android.mjs --conditions dark --flows 02,04 --tour` for
     a subset.

The runner changes emulator settings over `adb` (font scale, night mode,
animation scales, airplane mode) and restores them at the end. Flow 8 pauses the
local API gateway container for a few seconds to create an uncertain outcome, and
always resumes it. Screenshots, view-hierarchy dumps, and Maestro logs land in
`e2e-evidence/<run>/` (git-ignored) with `manifest.json` and `report.md`.

Flows live in `tests/e2e/maestro/flows/`, shared steps in `subflows/`, and the
screen-by-screen accessibility tour in `tour/`. Elements are selected by test ID
and accessibility label, never by screen position, except for closing Expo Go's
own unlabelled connection toast.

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
