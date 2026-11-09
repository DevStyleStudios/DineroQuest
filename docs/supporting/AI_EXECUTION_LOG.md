# DineroQuest AI Execution Log

This is the chronological operational record for AI-assisted implementation sessions. It is not the capability-status authority and it cannot replace evidence required by `05_FEATURE_LEDGER.md` or `11_TEST_STRATEGY.md`.

| Session ID | Date | System | Branch | Authorized task | Result | Evidence / commit |
| --- | --- | --- | --- | --- | --- | --- |
| `DQ-AI-001` | 2026-09-10 | ChatGPT Codex | `main` | Establish the approved canonical workspace and governance adapters; no application code. | Completed. Canonical headers reconciled; `DQ-DEC-006` recorded; `CLAUDE.md` and this log created. | Pending initial governance commit. |
| `DQ-AI-002` | 2026-09-10 | Claude Code (Opus 5) | `slice-01/step-1-environment` | Slice 01 Step 1 only: establish the repository and development-environment record. Explicitly not authorized: migrations, schema, RLS, RPCs, seed data, screens, navigation, authentication, feature logic, analytics, builds, EAS, or any production/beta configuration. | Completed within scope. Git initialised on the named branch; `.gitignore`, `.env.example` (names only, no values), `package.json` + `package-lock.json`, `tsconfig.json`, `babel.config.js`, `eslint.config.mjs`, `jest.config.js`, `app.config.ts`, `README.md`, `.github/workflows/ci.yml`, one repository-boundary test, and empty structure placeholders created. Step 2 not begun. | Single commit on `slice-01/step-1-environment` carrying `Assisted-by: Claude Code`; hash reported in the session report. Checks run locally: `tsc --noEmit` pass, `eslint .` pass, `jest` 9/9 pass. |
| `DQ-AI-003` | 2026-09-10 | Claude Code (Opus 5) | `slice-01/step-1-environment` | Slice 01 Step 2 only: local Supabase configuration, migrations, development seed, schema tests, controlled-operation tests, and applicable RLS negative tests. Explicitly not authorized: any Expo screen, route, navigation, UI component, auth hook, client Supabase service, or feature logic; any remote project contact. | Artifacts authored. **Nothing executed**: no Supabase CLI, Docker, or local Postgres on the machine, so no migration ran and no pgTAP suite ran. Step 3 not begun. | Single commit on `slice-01/step-1-environment` with `Assisted-by: Claude Code`; hash in the session report. Checks that ran: `tsc --noEmit` pass; `eslint .` pass; `jest` 13/13 pass; all 9 SQL files parsed cleanly by libpg-query. Checks that did NOT run: `supabase db reset`, `supabase test db`, every RLS negative test, every controlled-operation test. |
| `DQ-AI-004` | 2026-09-11 | Claude Code (Opus 5) | `slice-01/step-1-environment` | Documentation only: record approved positioning decision `DQ-DEC-007` and update public-positioning language in `01_PRODUCT_CHARTER.md`, `09_DESIGN_SYSTEM.md`, and `COPY_DECK.md`. Explicitly not authorized: any application, database, migration, test, or deployment change. | Completed within scope. `DQ-DEC-007` recorded; Charter v0.3, Design System v0.3, and Copy Deck v0.2 updated and linked to it. No code, migration, test, or configuration file touched. | Single commit on `slice-01/step-1-environment` with `Assisted-by: Claude Code`; hash in the session report. No checks run beyond a diff review; the change is Markdown only. |
| `DQ-AI-005` | 2026-09-19 | Claude Code (Opus 5) | `slice-01/step-1-environment` | Repair the existing Slice 01 Step 2 pgTAP harness only. Explicitly not authorized: application code, schema, migrations, seed data, RLS policies, RPC behaviour, scope, capability statuses, or any remote service. Step 3 not authorized. | Completed within scope. The two suites that aborted before their assertions now run. Only `supabase/tests/00_helpers.sql`, `02_rls_negative.test.sql`, and `03_controlled_operations.test.sql` changed; no migration, seed, policy, RPC, or application file was touched. Step 3 not begun. | Single commit on `slice-01/step-1-environment` with `Assisted-by: Claude Code`; hash in the session report. Local checks on a stack rebuilt from zero by `supabase db reset`: all four migrations and `seed.sql` applied; `supabase test db` **PASS, exit 0, 107/107 assertions** (`00` 6, `01` 50, `02` 21, `03` 30). Also `tsc --noEmit` pass, `eslint .` pass, `jest` 13/13 pass. Local only: no remote project was contacted, and no capability status was changed. |
| `DQ-AI-006` | 2026-09-19 | Claude Code (Opus 5) | `slice-01/step-1-environment` | Slice 01 Step 3 only: language selection and persistence; onboarding and account registration through the approved `create_own_profile` RPC; sign-in and session-resolution behaviour; privacy-safe protected-route clearing. Explicitly not authorized: Step 4 or later; any schema, migration, seed, RLS, RPC, or test-harness change; scope; capability statuses; the public website; any remote Supabase service; analytics; EAS; release configuration. | Completed within scope. Nine routes, a typed service layer, the section 10.1 error taxonomy, a bilingual copy resource, design tokens, six shared components, and five new automated suites. The learning path and the lesson loop were not built. Step 4 not begun. | Single commit on `slice-01/step-1-environment` with `Assisted-by: Claude Code`; hash in the session report. Local checks: `npm run check` pass (`tsc --noEmit`; `eslint .`; `jest` **89/89**); `npm run bundle:check` pass (Android bundle); `supabase db reset` + `supabase test db` still **107/107**; a local script against the running local stack passed **24/24**. No remote service contacted. **No capability status changed.** |
| `DQ-AI-007` | 2026-09-28 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Environment only: bring the local Supabase stack and a local `.env` to the state a physical iPhone in Expo Go needs to reach Step 3 registration. Explicitly not authorized: product, schema, RLS, copy, or scope changes; any commit or push; any firewall change. | Local stack started; `.env` created from `.env.example` (git-ignored, anon key only, LAN URL). One tracked file changed to make `npm run check` pass on a configured machine (see note). A Windows Firewall block rule on Docker's backend was reported to the owner, not changed. | **Not committed.** Local checks: `npm run check` pass (`jest` 89/89 after the fix); `bundle:check` pass; `supabase test db` 107/107. |
| `DQ-AI-008` | 2026-09-29 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Slice 01 Step 4 only: seed exactly one reviewed bilingual published lesson through the approved content path and record its source and review status truthfully. Explicitly not authorized: Step 5, the learning path or lesson UI, more curriculum, an authoring interface, schema/RLS/RPC changes, capability-status changes, push. | Completed within scope after owner review. Seed revised to `content_version` 2 with fixed identifiers; new pgTAP suite `04_seed_lesson.test.sql` (48 assertions). The session first stopped for review, because the handoff's Step 4 requires a *reviewed* lesson and `DQ-DEC-006` names Hector Davila as that reviewer; he approved `content_version` 2 on 2026-09-29 01:13 (local time). External review (`OA-004`) not performed. Step 5 not begun. | Single commit on `slice-01/step-1-environment` with `Assisted-by: Claude Code`; hash in the session report. Local checks on a stack rebuilt by `supabase db reset`: `supabase test db` **155/155** (`00` 6, `01` 50, `02` 21, `03` 30, `04` 48); `npm run check` pass (`jest` 89/89); `bundle:check` pass; two consecutive resets produced the same content fingerprint. A deliberate-corruption probe made `04` fail 19/48 before the database was reset clean. |
| `DQ-AI-009` | 2026-09-29 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Resolve the two `DQ-AI-007` leftovers in a separate commit, then Slice 01 Step 5 only: path → lesson → select → deliberate submit → server feedback → terminal first-wrong with immediate retry, or perfect completion → reconciled path, with the loading, definite-error, uncertain-outcome, offline, unavailable-content, accessibility, large-text, dark-mode, and reduced-motion treatments those screens need. Explicitly not authorized: more lessons, XP, levels, badges, streak UI, refills, analytics, profile/settings, password recovery, production configuration, Step 6 as a work package, push. | Completed within scope. Leftovers committed as `29257ee`. Step 5: six screens and two route layouts, a lesson service layer, a server-mirroring lesson reducer and controller, account-scoped path reads, pending-reconciliation handling, three new shared components, 27 proposed Copy Deck entries, six new test suites. No migration, seed, RLS, or RPC change. Step 6 not begun. | Two commits on `slice-01/step-1-environment`, both with `Assisted-by: Claude Code`; hashes in the session report. Local checks: `npm run check` pass (`tsc --noEmit`; `eslint .`; `jest` **151/151**); typecheck also passes without generated route types, as in CI; `npm run bundle:check` pass; `supabase db reset` + `supabase test db` **155/155**; a local 28-check script against the running stack **28/28**. Three deliberately planted defects were each caught by the new suites. |
| `DQ-AI-010` | 2026-09-29 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Fix the Step 3 registration lost-reply defect reported in `DQ-AI-009`, with a regression test; prepare a product-direction note and a Copy Deck review for the owner; record the owner's informal device observation accurately. Explicitly not authorized: Step 6 or 7, lesson content changes, capability-status changes, new scope (XP, streaks, hearts, refills, leagues, badges, animations, curriculum), push. | Completed within scope. Registration writes now classify a lost reply as an unknown outcome; reconciliation reads the profile and consent records first and writes only what is missing. Direction note and copy review delivered in the session report for owner review; nothing in them was implemented or approved. The owner's observation is recorded as informal, not as device QA. | Fix: one commit with `Assisted-by: Claude Code`; hash in the session report. The new regression suite failed 5/6 against the unfixed code and passes 6/6 after. Local checks: `npm run check` pass (`jest` **157/157**); `npm run bundle:check` pass; `supabase test db` **155/155** (no reset — the owner's local account was preserved); an uncommitted 10-check registration script against the local stack **10/10**, its two scratch accounts then deleted by email pattern. |
| `DQ-AI-011` | 2026-09-29 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Fix the uncertain `signUp` outcome reported in `DQ-AI-010` with neutral bilingual copy and regression tests; apply the Product Owner's copy decisions of 2026-09-29 to the Copy Deck and UI. Explicitly not authorized: Step 6 or 7, lesson content, capability-status changes, recording specialist review, push. | Completed within scope in two commits: the authentication fix, then the copy changes. | Both commits carry `Assisted-by: Claude Code`; hashes in the session report. Checks are listed in the session notes. |
| `DQ-AI-012` | 2026-09-29 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Slice 01 Step 6 only: audit, then fill gaps in, the loading, definite-failure, uncertain-outcome/reconciliation, offline write-blocked, unavailable-content, accessible, large-text, dark-mode, and reduced-motion treatments of `DQ-SCR-001`–`006`, `009`–`016`, and `026`; add a contrast check; turn the device and two-account checklists into runnable scripts. Explicitly not authorized: Step 7 or any recorded device result; migrations, schema, RLS, RPCs, seed, lesson content; token changes; resolving open owner copy items; capability-status changes; push. | Completed within scope. Coverage matrix below. Six code and test commits and one records commit; 141 new automated tests; three proposed Copy Deck entries; one token pair and three boundary pairs under WCAG AA recorded for owner decision; one layout deviation flagged for approval. Step 7 not begun. | All commits carry `Assisted-by: Claude Code`; hashes in the session report. `npm run check` pass, `jest` **326/326**; `npm run bundle:check` pass; `supabase test db` **155/155** (no reset; the owner's account kept). |
| `DQ-AI-013` | 2026-09-30 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Slice 01 Step 6b: automated Android emulator E2E for the Slice 01 loop and the Step 6 treatments — tooling, flows, device-condition matrix, automated accessibility checks, evidence; fix app defects only when clearly within specification. Explicitly not authorized: Step 7 or any physical-device result; schema, RLS, RPC, seed, or lesson content; prebuild, native directories, or EAS; recording emulator results as device evidence; push. | Completed within scope. Maestro proposed as `DQ-DEC-008` (pending approval). Final matrix all green; two app defects found and fixed in their own commits; one unexplained registration anomaly recorded. CI workflow not authored. | All commits carry `Assisted-by: Claude Code`; hashes in the session report. `jest` **329/329**; `bundle:check` pass; `supabase test db` **155/155** (no reset); E2E 38/38 flow runs, 96/96 tour screens, 4/4 database cross-checks — emulator-verified, not physical-device-verified. |
| `DQ-AI-014` | 2026-09-30 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Apply the Product Owner decisions of 2026-09-30 before Step 7: record `DQ-DEC-008` approval and the new decisions; darken the light primary green (4.5:1 with white) and the light default and uncertain-status boundaries (3:1), enforced by the contrast tests; drop the `DQ-SCR-015` body at zero correct; update `CLAUDE.md`, `DECISION_LOG.md`, `COPY_DECK.md`, `10_DESIGN_HANDOFF.md`, and this log; validate with `npm run check`, pgTAP, and the E2E tour; commit and push. Explicitly not authorized: an E2E CI workflow; fixing the unexplained duplicate `/signup` without a proven cause; changing the `DQ-FLOW-004` recovery or the ² copy; Step 7 device QA; capability-status changes; `main`. | Completed within scope. `DQ-DEC-008` approved; `DQ-DEC-009`–`011` recorded; `09` v0.4, `10` v0.3, `11` v0.3, Copy Deck v0.7. Three light tokens changed; contrast pairs enforced; 015 body conditional. Two E2E runner defects found and fixed (anti-aliasing false positive; 32.7 GB of leaked APK copies that filled C:). One development-only warning recorded, not fixed. Step 7 not begun. | All commits carry `Assisted-by: Claude Code`; hashes in the session report. `jest` **338/338**; `bundle:check` pass; `supabase test db` **155/155** (no reset); E2E at `249b685`: matrix 29/29 outside the Spanish baseline, Spanish baseline rerun 9/9, all tours 16/16, rendered-colour checks pass — emulator-verified, not physical-device-verified. |
| `DQ-AI-015` | 2026-09-30 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Step 7 under `DQ-DEC-012`: a Duolingo-parity gap analysis first, then the Step 7 fixes and parity gaps already supported by canonical requirements, as one controlled batch, with specification and test updates; investigate the open observations without blind changes; full validation; commit and push. Explicitly not authorized: overriding a canonical requirement or approved decision; merging to `main`; recording device results; capability-status changes. | Completed within scope. Gap analysis (26 areas; 5 governance conflicts and 7 observations for owner decision). Ten GAP rows implemented; one regression found by the emulator run and fixed (Continuar pushed out of view); one E2E flow made robust. No device result exists or was recorded. | All commits carry `Assisted-by: Claude Code`; hashes in the session report. `jest` **361/361**; `bundle:check` pass; `supabase test db` **155/155** (no reset); E2E at `53cc818`/`7c10686`: every flow and tour screen passed after two non-app failures were rerun — emulator-verified, not physical-device-verified. |
| `DQ-AI-016` | 2026-10-01 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Apply the Product Owner decisions of 2026-10-01 on the Step 7 proposals: P-09 (show the correct option after a mistake), O-3/O-4/O-6 (contrast and divider tokens), O-5/O-7 (copy), P-23 (sounds plan), and record the owner's energy direction (P-14) as the written scope-change proposal `02` §12 requires. Explicitly not authorized: energy code before the record is approved; device results; ledger status changes. | Completed within scope: `DQ-DEC-013`, `DQ-DEC-014`, Copy Deck v0.9, `OA-006`/`OA-007`, and `DQ-DEC-015` recorded as PROPOSED with its scope-change record. | `3ea0f60`, `defa4e0`, `9de681f`, `103872b`, all with `Assisted-by: Claude Code`. `supabase test db` **158/158** (at `3ea0f60`); `jest` **374/374**. E2E at `103872b` (run during `DQ-AI-017`): both baselines 9/9 flows and 16/16 tour screens, 8/8 cross-checks; largest text partial; three conditions not run — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-016.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-017` | 2026-10-01 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` (work on `slice-01/dq-dec-015-energy`, fast-forwarded) | After the Product Owner approved the `DQ-DEC-015` record "as written" and asked for E2E first: run the E2E matrix at `103872b` for `DQ-AI-016`; then implement energy as one controlled batch — migration, pgTAP, client, E2E, and every document the record lists, including the `02` and `05` status fields for `DQ-CAP-026`/`027`/`030` under the owner's authority. Explicitly not authorized: device results; any other ledger status; paid or ad refill; merge to `main`. | Completed within scope. Energy implemented end to end; `DQ-SCR-015` retired; state IDs renumbered 195–199 (collision with 194). Three test-harness defects found by the runs and fixed (tour 14, tour 07, runner dump retry). | `8d7689a`, `45b6e07`, `d2f2c33`, `4ef41e9`, `6311ce3`, `59f0890`, `966ae9c`, and this record, all with `Assisted-by: Claude Code`. `supabase test db` **212/212**; `jest` **397/397**; `bundle:check` pass; E2E at `59f0890` 50/50 flow runs, tours completed at `966ae9c` — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-017.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-018` | 2026-10-01 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Prepare real-device QA of `9b1b79e` (steps only), then — after the owner's QA ratings — Interaction & Visual Polish Pass 01 analysis only: gap analysis, proposed system, acceptance criteria, owner decisions. Explicitly not authorized: any implementation change; the next vertical-slice feature. | Completed within scope: `POLISH_PASS_01_PROPOSAL.md`; `DQ-DEC-016` and `DQ-DEC-017` recorded; baseline preserved as `backup/pre-polish-01-9b1b79e` and tag `pre-polish-01-9b1b79e`. The owner's Google Drive `Inspiration` folder could not be read (connector authentication failure); D11 asks for it another way. No code changed. | Documentation only; no test run needed. Owner QA ratings recorded as given; no device result is claimed by Claude Code. |
| `DQ-AI-019` | 2026-10-01 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Record the owner's Polish Pass 01 decisions D1–D12; prepare the D2 token/motion checkpoint with contrast evidence and the D8 bilingual copy checkpoint. Explicitly not authorized: the main polish implementation before both checkpoints are signed off. | Completed within scope: `DQ-DEC-018`; `11_TEST_STRATEGY.md` section 11.2 (A/B/C standard); `inspiration/` created and Git-ignored (empty — the owner adds the media); `POLISH_PASS_01_CHECKPOINTS.md`. Dependencies not yet installed (first implementation step). | Documentation only. Contrast computed with the WCAG 2.2 formula of `contrast.test.ts`: all 22 pairs pass in light and dark. |
| `DQ-AI-020` | 2026-10-01 – 2026-10-02 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | After the owner signed off the D2 and D8 checkpoints: implement Polish Pass 01 steps 1–6 — design-system docs and copy deck; `react-native-svg` and `react-native-reanimated` with `npx expo install`; semantic tokens; the central feedback module; shared components; energy, answer-feedback, review, and zero-energy polish. Explicitly not authorized: server, database, route, or flow changes without first reporting a blocker; copying Duolingo assets; committing reference media; representing placeholders as final art; device results. | Completed within scope. Surfaced and resolved by the owner: Reanimated removed after install (accepted); the documents-only commit that did not build alone was squashed into the implementation before the first push. Open verification items are listed below; they are not implementation blockers. No server, database, or route change. Gates B and C are the owner's. | `a350afe`, `4cf0f0c`, `894216e`, `9d0c2c0`, and this record, all with `Assisted-by: Claude Code` (rewritten from unpushed `b6d23e6`–`6f439a7` with identical trees; mapping below). `supabase test db` **212/212** (no reset); `npm run check` pass, `jest` **470/470** in 26 suites; `bundle:check` pass. E2E at `f3e0c5b` (= `894216e`), with the two conditions that lost flows to a tooling timeout rerun at `6f439a7` (= `9d0c2c0`): every condition passed every flow, tour 18/18 in all six — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-020.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-021` | 2026-10-02 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | After the owner's iPhone QA of Polish Pass 01 (`80f8da4`): reconcile the QA into the records, analyse why the product still feels prototype-like, and propose Polish Pass 02 with acceptance criteria, owner decisions, and an account-management inventory. Explicitly not authorized: application-code changes; database or server changes; touching `main`; disturbing pushed history; capability-status changes. | Completed within scope, documentation only. Part 9 transcribed as the owner reported it; `DQ-DEC-019` (owner directions, direction only); `POLISH_PASS_02_PROPOSAL.md` (PROPOSED). Found: `HEAD` `58c2707`, three commits after `80f8da4` this log did not record, and an uncommitted working tree returning `useEnergy.ts` to `80f8da4`. Then, under `DQ-DEC-020`: the unknown state preserved, the files restored to `58c2707`, a dropped accessibility assertion restored, `03`/`05`/`10` amended for explanation disclosure, `POLISH_PASS_02_CHECKPOINTS.md` (iPhone recheck, copy checkpoint). Not pushed. | Test and documentation commits with `Assisted-by: Claude Code`; hashes in the session report. `npm run check`: `tsc`, `eslint`, `jest` **478/478** in 28 suites; `bundle:check` pass. Read-only checks: local `auth.users`, `auth.audit_log_entries`, gateway and auth logs; Drive media viewed in scratch only. |
| `DQ-AI-022` | 2026-10-02 – 2026-10-03 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | After the owner approved the reconciliation push and the Polish Pass 02 copy: push the four reconciled commits; implement Polish Pass 02 on the approved proposal and copy; then provide the minimum targeted iPhone QA. Explicitly not authorized: account management; `main`; widening the pass; changing the mascot brief or the backups. | Completed within scope. Pushed `badf9f8..af79498` (fast-forward). Polish Pass 02 implemented in `09f18c8`; one recorded deviation (the explanation opens in the bottom sheet, to keep the top bar fixed under `DQ-DEC-010`). Documents: `09` v0.8, `10` v0.7, Copy Deck v1.2, Asset Registry, checklist Part 10, proposal and checkpoints, E2E report. | `09f18c8` and the documents commit, with `Assisted-by: Claude Code`. `jest` **497/497** in 29 suites; `bundle:check` pass; E2E at `09f18c8`: every flow and tour screen passed in all six conditions after tooling reruns — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-022.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-023` | 2026-10-05 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Transcribe the owner's Part 10 iPhone QA (tranches 1–3, gate C ratings); fix the 10.13 Reduce Motion failure narrowly (the energy explainer to behave as the "Why?" sheet already does), with automated coverage, the affected tests, typecheck and lint, the emulator reduced-motion condition only, and a minimal iPhone recheck for 10.13. Explicitly not authorized: fixing any other Part 10 finding; answer or question remixing in Review; account management; the full Part 10 matrix unless shared sheet behaviour changed; `main`; device results. | Completed within scope. Part 10 transcribed as reported; 10.13 fixed in `useReducedMotion` (re-read on becoming active), owner recheck 10.13R pass; Review analysed, no change; `POLISH_PASS_03_PROPOSAL.md` (PROPOSED, no implementation). Not pushed. | `cda0331` and the documents commit, with `Assisted-by: Claude Code`. `npm run check`: `tsc`, `eslint`, `jest` **502/502** in 30 suites. E2E reduced-motion condition at `cda0331`: flows 7/7, tour 19/19 — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-023.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-024` | 2026-10-05 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` | Polish Pass 03 under `DQ-DEC-021` after the copy checkpoint: the email descenders; the progress bar to 16 dp; "¿Por qué?" to the right; the visible correct-answer line removed with visual and screen-reader clarity kept; a shorter zero-energy state; motion for the correct answer, energy refill, entering Review, and completion; Review set apart without changing content, scoring, wording, or answer order; a provisional shape celebration. Explicitly not authorized: path/home redesign; account management and sign-out; mascot; answer shuffling; question rewording; server or database changes. | Completed within scope, with deviations recorded below. Not pushed. | `19997e2`, `1a7faa9`, and this record, with `Assisted-by: Claude Code`. `jest` **542/542** in 32 suites; `bundle:check` pass; `supabase test db` **212/212**; E2E matrix at `1a7faa9`: every flow in all six conditions, tours 19/19 (reduced motion on a rerun) — `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-024.md`. Emulator-verified, not physical-device-verified. |
| `DQ-AI-025` | 2026-11-09 | Claude Code (Opus 5.5) | `slice-01/step-1-environment` (push); `slice-01/beta-critical` (new work, separate worktree) | After the owner's fast-track directive (`DQ-DEC-022`): recheck and push the four Polish Pass 03 commits; record the decisions and the beta-critical authorization; retire `energy.nextA11y`; verify developer-account status where possible; plan the beta in dependency order; start beta-critical work that does not depend on the iPhone QA. Explicitly not authorized: force push; `main`; spending; publishing policies; inviting testers; public deployment; enabling analytics or diagnostics collection; recording device or gate C results. | Completed within scope. Pushed `a9ebf82..b6a09a6` (fast-forward, after a recheck and dry run); `main` untouched. New work on `slice-01/beta-critical` in a separate worktree so the owner's QA checkout stays at `b6a09a6`; not pushed. Developer accounts: Expo login found; Apple and Google membership not confirmable from here. | `bb9db40`, `e75ce4d`, and the checkpoint/record commit, with `Assisted-by: Claude Code`. `npm run check`: `tsc`, `eslint`, `jest` **542/542** in 32 suites (one earlier run in the new worktree had 2 transient failures that did not reproduce in four reruns; details below). No E2E, database, or device run: no application behaviour changed. |
| `DQ-AI-027` | 2026-11-09 | Claude Code (Opus 5.5) | `slice-01/beta-critical` (separate worktree) | Owner directive `DQ-DEC-024`: push; account copy; XP on Learn; diagnostics direction; CLI pin; continue building. | Completed within scope, one item open (tab-bar height fix awaiting emulator confirmation). Account screens finished; XP on Learn; CLI pinned; E2E runner single-stack guard; flow 12 and tour 19–22; a pre-existing clock-matching E2E flaw fixed; drafts' answer positions balanced; reviewer briefs drafted; WP7 blocked on the consent-record decision (OA-011). | **Newly run:** `npm run check` 626/626; pgTAP 243/243 (beta stack); full emulator matrix on the beta stack at `1cc6182`: all flows pass in 6 conditions, tour 23/23 with no accessibility findings (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-027.md`). QA stack untouched (8 accounts, head `202610010002`). **Not run:** device. |
| `DQ-AI-026` | 2026-11-09 | Claude Code (Opus 5.5) | `slice-01/beta-critical` (separate worktree) | The owner's follow-up directive (`DQ-DEC-023`): push the beta branch; navigation and terms decisions; six-lesson drafts; XP; streaks deferred in scope and ledger; analytics/diagnostics documentation; an isolated development database; continue beta implementation without disturbing the QA checkout or database. Explicitly not authorized: force push; `main`; enabling any collection; spending; publishing; inviting testers; recording device, review, or gate C results. | Completed within scope. Pushed `slice-01/beta-critical` (new remote branch, `55d8155`). Isolated stack verified; XP implemented; WP4 first pass built; all six lessons drafted; streaks deferred in `02`/`05` under `DQ-DEC-023`. Commits after `55d8155` not pushed. | Commits `5917c90`–`25b32e1` and this record, with `Assisted-by: Claude Code`. **Newly run:** pgTAP 243/243 on the isolated stack (and after a from-zero reset); `npm run check` 571/571 in 35 suites; `bundle:check` pass. **Not run:** E2E matrix, device. **Historical, not re-run:** the `DQ-AI-024` emulator matrix at `1a7faa9`. |

## Session notes

### `DQ-AI-002` — Slice 01 Step 1

**Scope discipline.** No Supabase artifact, application route, component, service, or lesson
fixture was created. `supabase/migrations/` and `supabase/tests/` exist as empty placeholders;
`supabase/seed.sql`, `supabase/config.toml`, and `eas.json` were deliberately not created.
`src/features/profile/`, `src/features/support/`, `tests/e2e/`, and `assets/production/` were
deliberately not created, because the surfaces they serve are outside the Slice 01 boundary or
depend on an undecided question (`11_TEST_STRATEGY.md` section 14 decision 1 for end-to-end
tests; `09_DESIGN_SYSTEM.md` section 6 for production assets).

**Boundary enforcement added to the repository.** An ESLint rule restricts Supabase client
imports to `src/services/` as `06_ARCHITECTURE.md` section 5 rule 2 requires; it was probed with
a temporary file and confirmed to fire outside `src/services/` and to stay silent inside it, and
the probe files were removed. A Jest suite asserts that `.env.example` declares names without
values, that no `.env` is present, that no `eas.json` exists, and that the source trees contain
no refill, XP, stored-timezone, streak, or deferred-gamification identifiers.

**Verification boundary.** The passing local checks prove only that the type checker, linter,
and the nine repository-boundary assertions passed at this commit on Windows with Node v24.18.0.
They are not evidence of any capability, and no device, accessibility, localization, two-account,
privacy, database, RLS, content, beta, or release verification was performed or claimed. No
capability status in `05_FEATURE_LEDGER.md` was changed.

**Documentation defects reported, not corrected.** Stale pre-approval text remains inside
`00_PROJECT_INDEX.md` (section 2 snapshot, section 7 registry, section 18) and
`13_AI_OPERATING_GUIDE.md` section 2, contradicting their own 2026-09-10 headers and update
sections. The 2026-09-10 update in `00` section 3 states that it supersedes that text, so the
open-gate reading was followed. Correcting those sections is a documentation change outside this
step's authorized scope.

### `DQ-AI-003` — Slice 01 Step 2

**What was built.** Four migrations creating eight tables, every one with RLS enabled and forced
in the same migration that creates it, and six SECURITY DEFINER controlled operations with pinned
search paths. A development-only seed with exactly one bilingual Budgeting lesson. Three pgTAP
suites: 50 schema and boundary assertions, 19 RLS negative assertions, 29 controlled-operation
assertions.

**Verification boundary — read this before citing anything.** No Supabase CLI, Docker, or Postgres
existed on the machine. **No migration was applied and no pgTAP assertion was executed.** The 98
assertions in `supabase/tests/` have never produced a result. `DQ-CAP-032` and `DQ-CAP-034` remain
unverified, as does every other capability. What did run: the repository static checks, and a
grammar parse of all nine SQL files against libpg-query, which proves syntax and nothing else.

**Documented deviations from `07_DATABASE_AND_PRIVACY.md` section 8**, each required by
`DQ-DEC-006` and recorded in `MIGRATION_LEDGER.md` rather than applied silently: section 8.2
rule 2 and section 8.3 rule 7 (account-level allowance) are not implemented; section 8.4 rules 6
and 8 (XP award, `activity_days` write) are not implemented.

**Change made outside the enumerated Step 2 file list, flagged for approval.**
`tests/unit/repository-boundaries.test.ts` was refined. The Step 1 guard banned the mere
appearance of excluded identifiers, which the Step 2 migrations trip when they document why a
column is absent, and which the schema tests trip when they assert the column does not exist. The
guard now strips SQL comments and string literals before scanning, so it targets executable code.
It was probed with a deliberate violation (an `xp` column, an `xp` update, an `activity_days`
table) and correctly failed three assertions, then passed once the probe was removed. Four new
Supabase-specific guards were added covering migration naming, RLS in the creating migration,
SECURITY DEFINER with a pinned search path, and the single-unit seed rule.

**Content review.** The Budgeting fixture was authored by Claude Code and has **not** been
reviewed. `DQ-DEC-006` names Hector Davila as the internal development-only financial-content and
bilingual reviewer; that review has not happened. The fixture must not reach any tester, beta, or
release build until it is recorded.

**Remote systems.** No Supabase project was created, linked, reset, or contacted. No key,
password, token, or populated `.env` was requested, read, printed, or committed. `supabase link`
was never run and `supabase/config.toml` contains no project reference or credential.

### `DQ-AI-004` — `DQ-DEC-007` bilingual-by-design positioning

**What changed.** Charter §3 now states the product is bilingual by design and built for English
and Spanish, replacing "Spanish-first but not Spanish-exclusive"; the §4 value proposition
describes lessons built for English and Spanish; the §5 principle is renamed "Bilingual by
design, not translated afterward." Design System §1 drops "Spanish-first" from the product
expression and requires designing and writing for both languages from inception. The Copy Deck
header replaces "Spanish is the source language" with peer-language authoring.

**Deliberately unchanged.** Charter §2 and §8 use "Spanish-first" to describe learners, not the
product position, and were left as written. The primary-user definition in Charter §3 is
unchanged. No localization, accessibility, bilingual-review, or content-review requirement was
removed or relaxed. Canonical status fields were not changed; only version and date were.

**Interpretive choices flagged for review.** (1) The §4 audience descriptor changed from
"Spanish-first learners" to "adults learning to navigate everyday U.S. financial life," which
mirrors the §3 primary-user wording without a language qualifier. (2) Removing "Spanish is the
source language" from the Copy Deck means no language is designated as the tie-breaking source
for copy; if one is needed, that is a separate decision.

**Documentation defects reported, not corrected.** "Spanish-first" product-position wording
remains in `00`, `02`, `03`, `README.md`, and `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md`, as listed
in the `DQ-DEC-007` follow-up requirements. Those files were outside this session's authorized list.

### `DQ-AI-005` — Slice 01 Step 2 test-harness repair

**The defect.** `02_rls_negative.test.sql` and `03_controlled_operations.test.sql` both aborted at
their first assertion with `permission denied for schema dq_test`. The cause was not a missing
grant; it was the tests calling their own helpers after impersonating a client. Both files switched
to the `authenticated` role with `dq_test.act_as()` and then kept calling `dq_test.learner_a()`,
`dq_test.learner_b()`, and `dq_test.act_as_owner()`. `authenticated` has no `USAGE` on `dq_test`,
so PostgreSQL was right to refuse. Because the refusal landed before `plan()` had produced any
result, pg_prove reported 19/19 and 27/29 subtests as failed when in fact nothing had been
evaluated.

**How it was repaired, and what was explicitly not done.** No grant was added. `authenticated` and
`anon` still have no access to `dq_test`, because a client able to call the test helpers would not
be a realistic client and the suites exist to prove what a real client cannot do. Instead:

1. Each suite resolves the fixed learner identifiers from `dq_test` **once, while still the owning
   role**, into psql variables via `\gset`. After the role switch those are plain literals, so no
   helper lookup happens inside an impersonated block. `dq_test.learner_a()` and `learner_b()`
   remain the single definition of those identifiers; nothing was duplicated by hand.
2. Where `02` returns to the owning role mid-file to confirm Learner B's rows were untouched, it now
   uses `reset role` plus a `request.jwt.claims` reset directly, instead of the unreachable
   `dq_test.act_as_owner()`. `reset role` was confirmed to restore `postgres` after the `SET ROLE`
   that `act_as()` performs.
3. Every `dq_test` call that remains in either file executes as the owning role: the `\gset`
   preamble, the arrange block, and the `act_as()` / `act_as_anon()` switches themselves.

**Proof that the repair did not weaken the tests.** Two things were added rather than assumed. Each
impersonated block now opens with a role control asserting `current_user` is literally
`authenticated` or `anon`, so a future "fix" that quietly drops the role switch fails loudly instead
of passing vacuously. And the suites were probed: with the `act_as()` line commented out in both
files, `02` failed 13 assertions including the role control (`have: postgres`, `want: authenticated`)
— Learner B's profile, attempts, answers and acceptances became readable, the direct writes stopped
raising `42501`, and the two RPCs returned `not_authenticated` instead of `attempt_not_found`. The
probe was then reverted and the suite re-run green from a fresh `supabase db reset`. The denials are
therefore produced by real RLS and real grants against real client roles, not by the test setup.

**A second, separate defect found and repaired.** `supabase test db` reported `Result: FAIL` and
exited 1 even with all three suites passing, because pg_prove treats `00_helpers.sql` as a test file
and it emitted no TAP plan (`Parse errors: No plan found in TAP output`). The loader now ends with
`plan(6)` and six `has_function` assertions that the helpers it just defined exist, and deliberately
does not open a transaction, since `01`–`03` depend on those definitions persisting. This was
outside the literal repair request and is flagged here for approval; it is a three-line addition to
a test helper and is independently revertible. Without it the harness cannot be used as a CI gate
and a passing run still looks like a failure. `.github/workflows/ci.yml` was **not** changed; wiring
`supabase test db` into CI is a separate decision.

**Verification boundary — read this before citing anything.** What ran: `supabase db reset` against
the local Docker stack, applying all four migrations and `supabase/seed.sql`; then `supabase test
db`, `Result: PASS`, exit 0, 107 of 107 assertions. What that proves: the schema, the RLS policies,
and the six controlled operations behave as asserted **on a local stack at this commit on this
machine**. What it does not prove: nothing here is device, accessibility, localization, two-account,
privacy-review, content-review, beta, or release verification, and no remote Supabase project was
created, linked, or contacted. **No capability status in `05_FEATURE_LEDGER.md` was changed**, and
promoting `DQ-CAP-032`, `DQ-CAP-034`, or any other capability on the strength of this run is the
owner's decision under `11_TEST_STRATEGY.md`, not this session's.

**Documentation defect reported, not corrected.** `MIGRATION_LEDGER.md` still records
"**None — never executed**" in the verification-evidence columns for all four migrations, and
"**None — tests written, never run**" for `202609100001`; its section-14 checklist item 2
(`supabase db reset` then `supabase test db`) and item 3 (the twenty applicable `07` section 6.3
negative tests) are now satisfiable from the run above. Those are canonical verification-status
fields and the approval column reads "Not approved; awaiting review", so they were left untouched
for the owner. The stale "NEVER EXECUTED" banners **inside** `supabase/tests/*.sql` were corrected,
because those files are this session's authorized scope and leaving them would have made the harness
itself state something false.

**Assertion counts changed, for the record.** `02` went from 19 to 21 (two role controls), `03` from
29 to 30 (one role control), and `00` from 0 to 6 (the loader self-check). Total 98 to 107. The
count of `07` section 6.3 negative tests implemented is unchanged at fifteen; no negative assertion
was removed, weakened, or retargeted.

### `DQ-AI-006` — Slice 01 Step 3

**What was built.** Nine routes: `app/_layout.tsx` (providers, navigation tree, and the
`DQ-SCR-026` root error boundary), `app/index.tsx` (`DQ-SCR-001`), `app/language.tsx`
(`DQ-SCR-002`), `app/onboarding.tsx` (`DQ-SCR-003`), `app/(auth)/{_layout,welcome,register,sign-in}`
(`DQ-SCR-004`, `005`, `006`), and `app/(tabs)/{_layout,learn}` (the protected group). Behind them: a
typed service layer (`auth`, `session`, `profile`, `mapErrors`, `supabaseClient`), the
`06_ARCHITECTURE.md` section 10.1 error taxonomy, `AuthSessionProvider`, `LanguageProvider`, the
registration and sign-in orchestrators, the route guards, a bilingual copy resource, design tokens
transcribed from `09_DESIGN_SYSTEM.md`, and six shared components.

**Registration uses the approved mechanism.** `create_own_profile` creates the profile; the display
name is never written to Auth user metadata, which was confirmed against the running local stack by
reading `user_metadata` back after `signUp` (keys: `email`, `email_verified`, `phone_verified`,
`sub`). Consent is recorded as two rows, one per required policy type, against the internal
placeholder version. The three writes cannot be made atomic from a client, so they are three
idempotent steps, and the orchestration resolves the session BEFORE calling `signUp` — which is what
makes an ordinary retry resume instead of creating a second account.

**The privacy guarantee this step owns.** `AuthSessionProvider` exposes `accountStateReady` as a
field separate from `status`, and both route guards require it. Being authenticated is not sufficient
to mount a protected surface, because a session can resolve while a previous account's cache entries
are still in memory — which is exactly what `DQ-STATE-128` prohibits ("even briefly"). The ordering
is asserted, not assumed: an integration test records a timeline of every render and every
query-cache clear and fails if any render reported the account ready before the clear. The guard
decisions were extracted into pure functions so they could be tested exhaustively over the cross
product of six session kinds and both gate values.

**Verification boundary — read this before citing anything.** What ran, at this commit, on this
machine: `tsc --noEmit`, `eslint .`, `jest` 89/89, `expo export` for Android, `supabase db reset`
plus `supabase test db` 107/107, and a 24-check script against the local Supabase stack covering
registration, `create_own_profile` idempotency, both consent inserts, duplicate-consent rejection,
duplicate email, wrong and right password, language read-back, and cross-account and anonymous
denial. What that proves: the named checks passed. What it does **not** prove: **no capability is
verified.** There is no device, two-account, accessibility, localization, content-review, or
privacy-review evidence, every one of which requires a named human under `11_TEST_STRATEGY.md`
section 3. The application has never been run on a phone or a simulator, and no screen has been seen
by anyone. `DQ-CAP-032` and `DQ-CAP-034` remain owner-review items, and **no status in
`05_FEATURE_LEDGER.md` was changed.**

**The local verification script is not committed.** It needs a running Supabase stack, which CI does
not have, and `11_TEST_STRATEGY.md` section 2 expects `Integration` to run on every commit in CI.
Committing a suite that cannot run in CI would produce a check that silently never runs. Its results
above are reported as a local manual run. The accounts it created were removed by a subsequent
`supabase db reset`; `auth.users` and `public.profiles` are both empty.

**Changes outside the enumerated Step 3 surface list, each flagged for approval.**

1. `src/lib/supabase.ts` was moved to `src/services/supabaseClient.ts`. `06_ARCHITECTURE.md`
   section 5 annotates `src/lib/` with "supabase client", but section 4 rule 3 and section 5 rule 2
   both name `src/services/` as the only directory permitted to import it, and the Step 1 lint rule
   enforces that literally — it rejected the import from `src/lib/`. The alternative was relaxing the
   lint rule, which `13_AI_OPERATING_GUIDE.md` section 8.2 rule 9 forbids. Section 5 labels its tree
   "Intended structure. Not verified as existing", so the enforceable rule was followed and the
   annotation is reported as a documentation defect below.
2. `eslint.config.mjs` gained `jest: 'readonly'` to the globals of the file group that already named
   `jest.setup.js`. That file is plain JavaScript, so `no-undef` applies to it. Declaring a global
   that genuinely exists is not suppressing a rule.
3. `jest.config.js` gained `setupFiles`, and `jest.setup.js` was created. It mocks only two native
   modules, each with the mock its own maintainers publish. It mocks no DineroQuest code.
4. `.github/workflows/ci.yml` gained the compiling-bundle check. The file's own header said that
   check "arrives once routes exist" and that the workflow "must be extended in the step that
   introduces each of them". The header was also corrected: it claimed checks 4 and 5 arrive with
   Step 2, which has shipped without them. They remain absent, and the header now says why, and says
   plainly that a green run does not cover the database or RLS.
5. `package.json` gained `db:types` and `bundle:check`, and its `description` was updated from
   "Spanish-first bilingual" to the `DQ-DEC-007` positioning.
6. `README.md` was updated. It described the repository as "a repository baseline only" with "no
   application feature, screen, database schema, migration, or build", which was false after Step 2
   and is false after Step 3. Its "Spanish-first" tagline was one of the `DQ-DEC-007` follow-up
   items.
7. `COPY_DECK.md` gained a section headed "Proposed additions — Slice 01 Step 3 · PENDING OWNER
   APPROVAL" with 15 entries plus 2 development-only strings, because the Step 3 surfaces require
   states the deck did not cover. See the content-review note below.
8. `src/types/database.ts` was generated by `supabase gen types typescript --local`, because
   `06_ARCHITECTURE.md` section 5 rule 4 requires generated types to be committed. It is generated
   output and was not hand-edited; `npm run db:types` regenerates it.

**Content review has not happened.** The 17 Copy Deck entries added for this step were written by
Claude Code and have had **no bilingual or content review**. `DQ-DEC-006` names Hector Davila as the
internal development-only financial-content and bilingual reviewer. `DQ-CAP-003` (natural bilingual
financial terminology) and `DQ-CAP-038` cannot be assessed from this session. The whole deck remains
`DRAFT — NOT YET AUTHORITATIVE`, so every string in the build is unapproved copy, including the ones
that predate this step. One of the new entries, `DQ-SCR-003.boundary`, carries the `DQ-STATE-143`
educational-boundary qualification and therefore has legal weight; it needs review before any build
reaches a tester.

**Specification gap found, reported rather than guessed at.** If an environment has email
confirmation enabled, `signUp` returns no session, registration cannot reach `create_own_profile`,
and the learner ends up with an Auth account and no profile row. `DQ-FLOW-004` says to route to
sign-in, which is implemented — but `04_SCREEN_STATE_MATRIX.md` has no state for "signed in, profile
incomplete", and the only ways to resolve it would be to invent a surface or to fabricate a display
name. Neither was done: `runSignIn` returns `profileSetupIncomplete`, the learner does not enter a
protected surface, and the generic recovery message is shown. This is unreachable in the local
environment, where `supabase/config.toml` disables email confirmation, and it must be decided before
any environment enables it.

**Deliberate omissions inside the Step 3 surfaces.** No password-recovery link on `DQ-SCR-004` or
`DQ-SCR-006`, and no `DQ-SCR-007`/`008` route: the handoff section 3 excludes password recovery, and
an inert link to an unbuilt surface is worse than its absence. The Copy Deck's `DQ-SCR-006.forgot`
entry is therefore unused. `DQ-STATE-168` (time-zone confirmation) is not implemented, because
`DQ-CAP-045` is deferred and that state's own prohibition is collecting a time zone when no retained
rule requires it. There is no sign-out surface, which `DQ-DEC-006` does not require in this slice; a
`signOut` service function exists because `DQ-STATE-127` requires a corrupted session to be
discardable. `DQ-STATE-072` is not reachable on `DQ-SCR-002`: the only write there is device-local
and cannot have an unknown outcome — that case belongs to the account-level language save on
`DQ-SCR-018`, which is outside the slice.

**`app/(tabs)/learn.tsx` is a placeholder, and is labelled as one in the file.** It is not
`DQ-SCR-009`. It exists because the protected-route guard needs a protected route and because
registration and sign-in need a destination. It renders the learner's own display name and nothing
else, deliberately: that is the one account-bound value in Step 3, so it is what would visibly break
if the `DQ-STATE-128` gate failed. It uses two development-only Copy Deck strings that are to be
removed, not translated, when Step 5 replaces the file.

**Interpretive choices flagged for review.** (1) The registration surface presents one consent
control covering both the Privacy Policy and the Terms, matching the single approved
`DQ-SCR-005.consent` entry, and records two rows so that each policy type stays independently
attributable. (2) `policy_version` is spelled with an ASCII hyphen, taken from `supabase/seed.sql`;
`DECISION_LOG.md` spells the same version with an em dash. Those are different strings and therefore
different consent records, which matters for `DQ-CAP-011` acceptance criterion 5. (3) Registration is
not blocked when the policy URLs are unpublished: `DQ-FLOW-004` blocks only if policy access is
legally required before consent, that is an open decision in the flow itself, and `DQ-DEC-006`
approves placeholder consent versions for development. `DQ-STATE-145` is surfaced and no policy text
is fabricated. (4) AsyncStorage holds the language preference, the onboarding marker, one
account-owner marker, and the Supabase auth client's session material, which is exactly the list
`06_ARCHITECTURE.md` section 19 rule 8 permits.

**Documentation defects reported, not corrected.** `06_ARCHITECTURE.md` section 5 annotates
`src/lib/` with "supabase client" while section 4 rule 3 and section 5 rule 2 restrict that import to
`src/services/`; both cannot be satisfied. `MIGRATION_LEDGER.md` still records
"**None — never executed**" in its verification-evidence columns, which `DQ-AI-005` left for the
owner and this session also left alone. "Spanish-first" product-position wording remains in `00`,
`02`, `03`, and `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md`.

**Remote systems.** No Supabase project was created, linked, or contacted; every database call went
to `127.0.0.1:54321`. No key, password, token, or populated `.env` was committed, and no `.env`
exists in the repository. `supabase/config.toml` still contains no project reference or credential.
No EAS, analytics, store, or release configuration was created or changed.

### `DQ-AI-007` — Local environment for physical-device testing

**Tracked file changed, uncommitted, flagged for approval.** The Step 1 guard
`has no committed .env file` in `tests/unit/repository-boundaries.test.ts` checked whether `.env`
existed on disk, so it failed on any machine configured the way `README.md` instructs. It now
asserts that git does not track `.env` (`git ls-files -- .env` is empty), which is what its name
and `06_ARCHITECTURE.md` section 13.5 state. In CI a committed `.env` is still caught.

**Also uncommitted, not written by this session.** `.gitignore` gained an `expo-env.d.ts` block
generated by the Expo CLI when the owner ran `expo start`.

**Owner action reported.** Windows Firewall holds inbound *Block* rules for
`com.docker.backend.exe` on the Private profile, which would stop a phone reaching the local
Supabase API on port 54321. The narrowest fix was given to the owner; no firewall change was made.
Registration from the iPhone subsequently created one local account, which `DQ-AI-008`'s
`supabase db reset` removed.

### `DQ-AI-008` — Slice 01 Step 4

**Source search.** No approved lesson draft, educational source, terminology list, or human
review record exists in the repository. `DQ-CAP-003` acceptance criterion 2 requires a documented
terminology list; none exists and none was invented. The only lesson source is the Step 2 fixture
Claude Code wrote, so the Step 4 lesson is that fixture, revised. It cites no external source.

**Why the content was revised, and why the version was bumped.** In `content_version` 1 every
correct answer was option index 0, so the lesson could be passed without reading it and a client
that always submitted 0 would look correct. The 50/30/20 explanation did not say the percentages
apply to after-tax income, and the credit-card consequence was stated without its condition.
Because moving correct answers changes answer validity, the lesson and its questions went to
`content_version` 2 rather than being edited in place (`DQ-CAP-023`). The unit's text did not
change and stays at version 1. The lesson id, unit, order, title, description, and question count
did not change. Question ids are now fixed literals rather than `gen_random_uuid()`, so a reset
reproduces identical rows.

**Mechanism.** `supabase/seed.sql` remains the single source of lesson content
(`06_ARCHITECTURE.md` section 14.5). No migration was needed or written, so
`MIGRATION_LEDGER.md` is not affected. No client-side lesson text exists.

**The governance boundary, and how it was cleared.** `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md`
section 6 item 4 requires a *reviewed* lesson; `11_TEST_STRATEGY.md` section 5.4 and the Copy Deck
require named-human review before lesson content enters a build; `DQ-DEC-006` names Hector Davila
as the internal development-only reviewer for this fixture. AI drafting and AI self-review are not
that review, so the session stopped with the work uncommitted and presented an approval packet.
Hector Davila then approved `content_version` 2 on 2026-09-29 01:13 (local time, as he stated it),
including six named judgment calls: "renta" over "alquiler", the parenthesized English terms,
after-tax framing of 50/30/20, one explanation serving both feedback outcomes, three questions,
and the variation disclosures in questions 1 and 3. The approval is recorded in the
`supabase/seed.sql` header against the content fingerprint
`6b6f468e974f5e58a9b375113bb94d04` (md5 over the unit row, the lesson row without its
timestamps, and the three question rows). It is an internal development-only review: it does
not satisfy `OA-004`, `DQ-CAP-003` criterion 4, or `DQ-CAP-038` criterion 2, and the lesson must
not reach an external tester, beta, or release build. The lesson is published in the local
development database only.

**Left out of the Step 4 commit on purpose.** The `DQ-AI-007` test fix and the Expo-generated
`.gitignore` block remain uncommitted working-tree changes: neither is Step 4 work, and neither
was approved for commit.

**Verification boundary.** The 48 new assertions prove structure, completeness, version
relationships, access control, and contract behaviour against the seeded rows on a local stack.
They do not prove financial accuracy, natural Spanish or English, or terminology consistency.
**No capability status in `05_FEATURE_LEDGER.md` was changed.**

**Documentation defects reported, not corrected.** `MIGRATION_LEDGER.md` still says no migration
has executed, which has been false since `DQ-AI-005`; its status columns are the owner's.
"Spanish-first" wording remains in the files listed under `DQ-DEC-007`, including section 5 of the
handoff.


### `DQ-AI-009` — Slice 01 Step 5

**Leftovers first, separately.** The `DQ-AI-007` changes were reviewed and both kept: the
Expo-generated `expo-env.d.ts` ignore (typecheck does not depend on the file; CI passed at
`7ce8213` before it existed), and the `.env` guard asserting "not tracked" rather than "absent",
which matches the test's name, `06_ARCHITECTURE.md` section 13.5, and the CI secret guard. A
trailing newline was added to `.gitignore`. Committed as `29257ee`, apart from Step 5.

**What was built.** `app/(tabs)/learn.tsx` (`DQ-SCR-009`) replaces the Step 3 placeholder, as that
file required. `app/lesson/_layout.tsx` applies the same `resolveProtectedAccess` guard as the tabs,
and `app/lesson/[id]/…` holds `index` (`DQ-SCR-010`), `question` (`DQ-SCR-011`, `012`, and the
`DQ-SCR-013` dialog), `attempt-ended` (`DQ-SCR-015`), `complete` (`DQ-SCR-014`), and `reconcile`
(`DQ-SCR-016`). Behind them: `src/services/lessons.ts`; `src/features/attempt/` (reducer, store,
controller, provider, route addresses); `src/features/learning/` (path model, path query hook);
`src/hooks/usePendingReconciliation.ts` and `useReducedMotion.ts`; `src/lib/idempotency.ts` and
`queryKeys.ts`; and `AnswerResult`, `ConfirmDialog`, `PathLessonRow` components, with a `header`
slot and `list` variant on `Screen` and a destructive variant on `Button`.

**Who decides what.** The client never receives a correct option, and nothing in it evaluates an
answer. `isCorrect`, `attemptEnded`, `isFinalQuestion`, and the completion's `thresholdMet` are
copied from RPC replies; the reducer computes only which question comes next, from the question
identifiers the server says were answered. "Completed" on the path is `lesson_progress
.is_completed`, and the recommendation is the first published lesson the server has not recorded
as complete (`DQ-CAP-014` criterion 2). Every RPC reply is schema-validated, and unknown fields —
including any correct-option field, were one ever sent — are dropped, which a test asserts.

**Unknown outcomes.** A defect class found while building this, not in Step 5 code alone:
postgrest-js does not throw when `fetch` rejects; it returns `{ error: { code: '' }, status: 0 }`.
Mapped like a server refusal, a lost write reply becomes a "definite failure" with a retry — the
duplicate-write defect `06` principle 4 forbids. `mapWriteError` now maps that shape to
`TIMEOUT_OUTCOME_UNKNOWN` and every Step 5 write uses it; reads use `mapReadError`. Each call also
has a 15-second abort so a hung request ends in that same known-unknown state. **The Step 3
registration writes (`createOwnProfile`, `recordPolicyAcceptances`) still use
`mapPostgrestError` and would misreport a lost reply as `SERVER_UNAVAILABLE`.** They were not
changed — Step 3 code is outside this step — and are reported here for the owner. Registration's
own reconciliation reads limit the damage, but the classification is wrong.

Unknown answers and completions are recorded as `{ ownerUserId, lessonId, attemptId,
idempotencyKey }` only (`08` section 8.1 rule 7), cleared on any account change, and resolved by
`get_attempt_status`: immediately, then on launch (before the path renders), foreground return,
reconnection, and lesson open. A completion reference is written BEFORE the request is sent, so a
process killed mid-request still leaves something to reconcile. Two interpretations, flagged:
(1) a recorded answer's explanation is recovered by calling `submit_answer` again, which for an
already-answered question records nothing and returns the stored result — the server contract's
designed idempotent path, and the only source of the explanation; it runs only after the status
read has proved the answer was recorded. (2) An unknown START is reconciled by starting again,
because the server returns the one open attempt as `resumed` and cannot create a second. No bound
on reconciliation attempts was invented: `08` section 12 decision 2 is open and `DQ-DEC-006`
excludes support escalation.

**Other interpretations, flagged for review.**
1. `08` section 4 lists `['learning-path', userId, language, contentVersion]`. No single content
   version exists before the path read, so the key omits it and each lesson carries its own
   version (`src/lib/queryKeys.ts` header). Lesson content is not cached; `DQ-SCR-010` re-reads it
   on every entry, as section 5.1 requires.
2. Feedback (`DQ-SCR-012`) is a state of the question route, which `04` assumption 2 permits.
3. `DQ-SCR-015`'s two actions (retry now, back to path) have equal visual weight, because
   `DQ-FLOW-013` says "Neither choice is presented as the better one"; this departs from `09`
   section 3's "one dominant primary action per screen" on that one surface.
4. The exit dialog is opaque rather than a dimmed scrim, because `09` defines no scrim colour and
   section 7 forbids a one-off token.
5. Swipe-back is disabled inside a lesson so that exit after interaction passes through
   `DQ-SCR-013`; the visible exit and the Android back control follow the same logic.

**Specification gaps found, reported rather than guessed at.**
1. `start_lesson_attempt` returns `content_version_mismatch` for an open attempt started under an
   older version, and nothing closes that attempt, so the learner could never start the lesson
   again. `DQ-STATE-141` requires "restart under the current version", which the server contract
   cannot do. Unreachable today (no version has changed under a live attempt); it needs a server
   change before any content revision reaches a device with an open attempt.
2. `DQ-FLOW-011` asks focus to move to the next question after continuing; focus moves to the
   result on feedback, but not yet to the new prompt. Listed for Step 6.

**Verification boundary — read this before citing anything.** What ran, at this commit, on this
machine: `tsc --noEmit` (with and without generated route types), `eslint .`, `jest` 151/151,
`expo export` for Android, `supabase db reset` plus `supabase test db` 155/155, and an uncommitted
28-check Jest script that drove the real service layer and the real controller against the
running local stack — first-time path, both-language content without an answer key, selection
recording nothing, a first-wrong terminal attempt refusing further answers, retry as a new
attempt, a perfect run and completion, a duplicate completion returning the stored result,
restoration after sign-out and sign-in, a resumable attempt, and a second account denied A's
progress, attempt status, answers, and completion. Three defects were planted in turn (automatic
resend of an unrecorded answer; "attempted" treated as "completed"; the account dropped from the
path key) and each made the new suites fail before being reverted. The accounts the script created
were removed by a final `supabase db reset`; `auth.users` is empty. What that proves: the named
checks passed. **No capability is verified.** There is no device, two-account, accessibility,
localization, content-review, or privacy-review evidence; the app has not been run on a phone in
this session. **No status in `05_FEATURE_LEDGER.md` was changed.**

**Remaining for Steps 6–7, not claimed here.** Handoff section 6 item 6 and section 7: the global
offline/reconciliation carrier `DQ-SCR-024`, the mid-flow session-expired interruption
`DQ-SCR-025`, focus order after continuing, and the device-evidence pass — Spanish and English on
physical iOS and Android, VoiceOver/TalkBack, largest text, dark mode, reduced motion, keyboard,
offline write block, error/retry, uncertain-outcome reconciliation — plus the two-account QA
checklist and ledger evidence records, all of which need a named human. The Step 5 Copy Deck
additions need owner review, and the Step 4 lesson stays out of any external tester, beta, or
release build until `OA-004` is complete.


### `DQ-AI-010` — Registration lost-reply fix; owner-review packets

**The defect, reproduced before it was fixed.** postgrest-js returns a dead transport as
an error value (`code: ''`, `status: 0`), not a throw. `createOwnProfile` and
`recordPolicyAcceptances` passed every error value to `mapPostgrestError`, which turns
that shape into a KNOWN `SERVER_UNAVAILABLE`. A profile or consent write that reached the
server and lost only its reply was therefore reported as a definite failure
(`DQ-STATE-071`) with an ordinary retry. `tests/unit/registration-reliability.test.ts`
drives the real registration services and flow over a fake client whose write lands and
then loses its reply. Against the unfixed code it failed 5 of 6: the services returned
`SERVER_UNAVAILABLE` with `outcomeKnown: true`, the flow returned `failed`, and
reconciliation re-sent the profile write instead of reading first.

**The fix.** (1) Both writes use `mapWriteError`, so a lost reply is
`TIMEOUT_OUTCOME_UNKNOWN` (`DQ-STATE-072`, reconcile only); the consent read uses
`mapReadError`. (2) Registration's `resume` path — reconciliation, or a session already in
place when the learner submits — now READS before it writes: `getOwnProfile` first,
creating the profile only if the read finds none; `missingPolicyAcceptances` (new) next,
inserting only the policy rows that read proves missing. A reconciliation read that
cannot be completed leaves the outcome unknown. The first-attempt path is unchanged,
because nothing can exist yet. Unchanged on purpose: `signUp` is not called during
reconciliation; the display name still goes only through `create_own_profile`, never
Auth metadata (a live check confirmed `user_metadata` does not contain it); RLS and the
`policy_acceptances` primary key are untouched. No migration.

**Found, reported, not fixed — needs an owner decision.** auth-js reports a dead
transport as an `AuthRetryableFetchError` VALUE with status 0 and no code, which
`mapAuthError` maps to a known `UNKNOWN`. For `signUp` that is the same misclassification.
It was not changed because the honest fix is a product decision, not a mapping: after a
lost `signUp` reply the client has no session whether or not the account was created, and
today's reconciliation then routes to sign-in with the `DQ-STATE-074` notice "Your account
was created", which it cannot know. Recovery needs either a non-creating probe (for
example, attempting sign-in with the just-entered credentials) or new, approved copy for
"we couldn't confirm whether your account was created", and it meets the existing
"signed in, no profile" gap recorded in `DQ-AI-006`. `signIn` was deliberately left alone:
its reconciliation reports invalid credentials when no session exists, so treating a
transport failure as unknown there would blame the learner for a network fault.

**Owner-review packets, delivered in the session report, not committed and not
implemented:** a product-direction note (making learning enjoyable within the approved
scope, separating Step 6 state/accessibility work from ideas that need a documented scope
decision) and a review of the 27 Step 5 Copy Deck additions with proposed edits. No
proposed edit was applied; no approval was recorded. One finding from that review:
`shared.cancel` was added in Step 5 but is used nowhere.

**The owner's device observation, recorded as reported.** After Step 5 the owner opened
the app on an iPhone and reported that the Step 5 flow "appeared fine" in initial use. No
per-case result was supplied for the wrong-answer, retry, restoration, offline,
accessibility, or two-account cases, and no build identifier, device model, OS version,
language, or account state was recorded. Under `11_TEST_STRATEGY.md` section 3.1 that is
not an evidence record. It is logged in `DEVICE_QA_CHECKLIST.md` as an informal
observation; that checklist remains unexecuted, and no capability status changed.

**Verification boundary.** What ran: the regression suite (fail 5/6 before, pass 6/6
after), `npm run check` (157/157), `npm run bundle:check`, `supabase test db` 155/155, and
an uncommitted 10-check script registering real accounts against the local stack — fresh
registration, reconciliation of an existing registration, a second submit resuming
without a second account, one profile row, two consent rows, no display name in Auth
metadata, a partially recorded consent completed by reconciliation, and a second account
unable to read the first account's consent rows. No full `db reset` was run, because the
owner's local account exists; the two scratch accounts were deleted by email pattern and
the owner's account was left in place. Nothing here is device, two-account, or
accessibility evidence.

### `DQ-AI-011` — Uncertain `signUp` recovery; Product Owner copy decisions

**The defect, reproduced before it was fixed.** When Supabase received the
account-creation request and the reply was lost: (1) auth-js returned an
`AuthRetryableFetchError` VALUE with status 0, which `mapAuthError` classified as a
known `UNKNOWN`, i.e. a definite failure with a plain retry; and (2) once treated as
unknown, reconciliation found no session and routed to sign-in under
`DQ-STATE-074` "Your account was created", which it could not know. After a lost reply
there is no session either way, because the reply carried the session. The new suite
`tests/unit/registration-uncertain-signup.test.ts` failed 7 of 13 against the committed
code and passes 13 of 13 after the fix.

**The recovery, and why it needed no new product decision.** `DQ-FLOW-004` already
specifies it: "Reconcile by checking whether the account or registration transaction
was accepted", and "If the account already exists after an uncertain response, the
learner proceeds through sign-in or safe session restoration"; it allows the password
"for the active registration context". Reconciliation now (1) reads the session and, if
one exists, finishes registration by reads first (`DQ-AI-010`); otherwise (2) checks
the account by signing in with the email and password still in the form. That creates
nothing and reveals nothing the sign-in screen does not. Signed in → registration
finishes. Invalid credentials → `accountNotConfirmed`: the neutral message below, and a
new submission is enabled again. A rate limit, a network failure, a failed session
read, or being offline → still unknown, with only another check offered. `signUp` is
never repeated automatically, and reconciliation no longer routes to the "account
created" notice. The notice remains only for its true case: `signUp` succeeded with no
session (email confirmation enabled). The registration screen runs one check
immediately after an uncertain submit (`08` section 8.2), so the existing "We're
checking what happened" message is accurate. Its check button now reads "Comprobar de
nuevo / Check again" instead of "Try again".

`mapAuthError` treats a `signUp` transport failure (status 0) or a 504 as
`TIMEOUT_OUTCOME_UNKNOWN`; a 500 the server answered stays a known failure. Sign-in
classification is unchanged. Profile, consent, Auth-metadata, account-isolation, and
session-resolution behaviour are unchanged. Two Step 3 test expectations were changed
deliberately and are named in the suite: reconciliation with no session no longer
returns `sessionUnavailable`, and offline reconciliation stays unknown rather than
failed, because a failure would re-enable a plain submit before reconciliation.

New copy, pending owner approval: `state.071.registrationNotConfirmed` — "No pudimos
confirmar una cuenta con estos datos. Puedes intentar crearla de nuevo." / "We couldn’t
confirm an account with these details. You can try creating it again."

**Auth verification.** `npm run check` 170/170 at the auth commit; `bundle:check` pass;
an uncommitted 7-check script against the local stack 7/7. It covered: a created
account with the session dropped recovers and finishes with a profile and both consent
rows; details that were never registered give `accountNotConfirmed` and create no
session or account; and an existing address with different details gives the same
neutral outcome. The script's accounts were then deleted by email pattern; the owner's
local account was left in place.

**Copy decisions applied (second commit).** The Product Owner's 2026-09-29 decisions,
applied to the Copy Deck and the UI together:
- **Owner's exact wording:** all lessons complete, first lesson, and zero correct.
- **Owner's rules, carried out in Claude Code wording (still needs the owner's
  confirmation):** answer not recorded, both completion-not-recorded forms, the offline
  path, the changed lesson, the singular count forms, and the new `DQ-SCR-012.incorrect`
  and `DQ-SCR-015.title`.

The Copy Deck marks each entry with which of the two applies.

Behaviour that carries the rules:
- "Your answers are still saved" appears only on the reconciliation path, where
  `get_attempt_status` read every answer as recorded. A definite failure uses the plain
  form, and a test asserts it never reaches the confirmed state.
- The "answer not recorded" invitation still appears only after an authoritative read.
  A test asserts it stays hidden while that read fails.
- Singular and plural come from `src/i18n/copyForms.ts`, using a rule written for
  Spanish and English. A future language with other plural categories adds its own
  rule there.
- The lesson-start control is disabled, with the `DQ-STATE-141` reason, after a
  content-version mismatch, so it no longer implies the stuck attempt was resolved.

Two consistency changes the new copy required:
- With nothing cached, the offline path now shows `DQ-STATE-107` instead of
  `DQ-STATE-106`, which says "you're seeing your saved progress" when nothing is shown.
- The unused `shared.cancel` was removed; no caller existed.

The retry body on `DQ-SCR-015` still says "you can start again", so with zero correct
the screen says it twice. That is left for the owner. No bilingual or specialist review
is recorded; `OA-004` remains outstanding.

**Verification at the copy commit.**

| Check | Result |
| --- | --- |
| `npm run check` | pass, `jest` **185/185** (15 new: 14 in `copy-decisions.test.ts`, 1 in `lesson-loop.test.ts`) |
| `npm run bundle:check` | pass |
| `supabase test db` | **155/155**; no reset, the owner's local account kept |

No capability status changed, no lesson content changed, and Step 6 was not begun.

### `DQ-AI-012` — Slice 01 Step 6

**Method.** Step 6 began as an audit of the Step 3 and Step 5 screens against every required
state ID in handoff section 2 that `04_SCREEN_STATE_MATRIX.md` assigns to an in-scope screen, and
against the handoff section 5 accessibility rules. Most treatments already existed. The matrix below
is the audit result and the review artifact; only the gaps it found were changed, and shared
components were fixed in preference to per-screen patches. Server authority is unchanged: no
treatment lets the client decide correctness, completion, progress, or ownership, and no write is
re-sent blindly.

**Coverage matrix — required states.** `P` = present from Steps 3/5 (file; existing suite).
`S6` = added or completed in Step 6 (test). `part` = partial, with the remainder stated. Device
behaviour of every row still needs `DEVICE_QA_CHECKLIST.md`.

| State(s) | Screens (per `04`) | Status | Where / test |
| --- | --- | --- | --- |
| `001`, `002` startup, session validation | 001; protected layouts | P + S6 | Neutral surface, no account content (`app/index.tsx`; `session-resolution`, `route-guards`). S6: loading announced once, titles are headers (`LoadingStatus`; `screen-scaffold`). |
| `003` initial loading | 009, 010, protected layouts | P + S6 | S6: text + busy + one announcement; focus moves to the title when content arrives (`step6-screens`). |
| `004` refresh | 009, 016 | P | "Updating…" caption; busy check control. |
| `005`, `006` pending write, duplicate | 002, 003, 005, 006, 010–012, 014 | P + S6 | Single-flight in controller and registration (`single-flight`, `lesson-loop`). S6: language and onboarding continue once per intent; onboarding shows the pending state (`step6-entry-screens`). |
| `007` language refresh | 002, 005 | P | Live switch before commit. |
| `020`–`027`, `040` ready and path states | 001, 004, 009, 011 | P + S6 | `pathModel` (`path-model`). S6: options are a radio group labelled by the prompt. |
| `042`, `055`, `059` form states | 005, 006, 011 | P + S6 | S6: the disabled control's reason is written on screen where no status message already states it (`step6-screens`, `step6-entry-screens`). |
| `043` no selection | 011 | P + S6 | As above: "Choose an answer to check it." visible. |
| `056`, `057` validation, consent | 005, 006 | P + S6 | S6: every failing field announced in reading order, focus to the first, the error is the field's hint, consent error uses the shared `FieldError` (`accessibility-components`, `step6-entry-screens`). |
| `058` unsaved changes | 013 | P | Exit confirmation. |
| `060` keyboard open | 005, 006 | P + S6, device | Keyboard-avoiding view; S6: fixed chrome joins the scroll content when it would take over half the space left by the keyboard (`screen-scaffold`). |
| `070`–`074` write outcomes | 005, 006, 010–012, 014, 016 | P + S6 | `registration-*`, `lesson-loop`. S6: offline on `DQ-SCR-016` makes the check unavailable with its reason (`step6-screens`). |
| `090`, `092`–`095` errors, retry | 001, 009, 010, 011, 014, 016 | P | Error taxonomy (`error-taxonomy`). |
| `096` blocking failure | 026 | P + S6 | S6: announced, header title, capped column, scrolls (`step6-entry-screens`). |
| `105` offline unauthenticated | 001, 004, 005, 006 | P | Entry actions unavailable with reason (S6 test added). |
| `106` offline read-only | 009, 016 | P + S6 | Path labelled offline (P). S6 on 016: offline stated, check unavailable. |
| `107` offline write blocked | 005, 006, 011, 014, 015 | P | Nothing sent (S6 tests assert no call). |
| `108` offline lesson | 010, 011, 014, 015, 016 | P + S6 | S6: a lesson opened offline shows the 108 copy instead of 107's "No changes were sent" (`step6-screens`). |
| `109` reconnection | 009, 016 | S6 / part | S6 on 009: reconciliation read first, then the path re-read, with a stated line meanwhile (`refresh-and-reconnect`, `step6-screens`). Part on 016: the pending reference is resolved by the mounted path's hook, but the reconciliation surface itself still waits for **Check again**. |
| `115` stale | 009 | P | Last-known path kept, "earlier information" stated. |
| `116` progress discrepancy | 009, 014, 016 | P | The client holds no local progress; an unresolved result is stated (`072` copy). |
| `117`, `119` updated / another device | 009 | S6 | Any refresh that changes what the path shows says so (`refresh-and-reconnect`, `step6-screens`). |
| `118` unchanged | 009 | S6 | Said only after a refresh the learner asked for; background no-change refreshes stay silent. |
| `125`–`128` session | 001, 004, 006, protected layouts | P | `accountStateReady` gate; no private content before confirmation (`session-resolution`, `route-guards`). |
| `140`–`143` content | 003, 009, 010 | P | `141` server gap from `DQ-AI-009` remains (needs a server change). |
| `155`, `156` results | 012 | P + S6 | Text + glyph + border; announced; focus to result (P). S6: after **Continue**, focus moves to the next prompt (`DQ-FLOW-011`, open since `DQ-AI-009`). |
| `158`, `161` attempt ended | 015 | P + S6 | S6: title and server score announced; focus to the title. |
| `160` completion | 014 | P + S6 | Announced (P); S6: focus to the title. |
| `166`, `176` attempt active, exit | 011, 013 | P + S6 | S6: dialog moves focus to its title on open and scrolls inside the safe area. |
| `185` screen reader | all | P + S6, device | Roles, labels, states (P). S6: headers on 001/026 titles, focusable headings, field hints, radio-group label. Spoken output unverified. |
| `186` announcements | all | P + S6 | S6: loading, attempt ended, field errors, 026, 109/117/118. |
| `187`, `188`, `189` text size | all | P + S6, device | No fixed heights or scaling limits (P). S6: adaptive chrome, dialog and 026 scroll, lesson header wraps. |
| `190` reduced motion | all | P + S6 | Lesson stack only (P). S6: every stack (`motion-and-appearance`). |

The global surfaces `DQ-SCR-024` and `DQ-SCR-025` are not in this step's screen list and remain
embedded treatments (per-screen offline notices; expiry routes to account entry with its notice).

**Coverage matrix — handoff section 5 rules by screen.** `P` present before Step 6; `S6` gap closed
in Step 6; `dev` needs device confirmation; `—` not applicable.

| Rule | 001 | 002 | 003 | 004 | 005 | 006 | 009 | 010 | 011/012 | 013 | 014 | 015 | 016 | 026 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Scalable text, no clipping | P,dev | P,dev | P,dev | P,dev | S6,dev | S6,dev | P,dev | S6,dev | S6,dev | S6,dev | S6,dev | S6,dev | S6,dev | S6,dev |
| 48pt targets | — | P | P | P | P | P | P | P | P | P | P | P | P | P |
| Labels, roles, states | S6 | P | P | P | S6 | S6 | S6 | S6 | S6 | S6 | S6 | S6 | P | S6 |
| Announcements | S6 | P | — | P | S6 | S6 | S6 | S6 | P,S6 | — | P | S6 | P | S6 |
| Non-colour feedback | P | P | — | P | P | P | P | P | P | P | P | P | P | P |
| Focus after navigation/feedback | dev | dev | dev | dev | S6 | S6 | S6 | S6 | S6 | S6 | S6 | S6 | dev | dev |
| Reduced motion | S6 | S6 | S6 | S6 | S6 | S6 | P | S6 | P | P | P | P | P | P |
| Dark mode (tokens only) | P,S6 | P,S6 | P,S6 | P,S6 | P,S6 | P,S6 | P,S6 | P,S6 | P,S6 | P | P,S6 | P,S6 | P,S6 | P |
| Safe areas | P | P | P | P | P | P | P | P | P | S6 | P | P | P | P |
| Keyboard-aware form | — | — | — | — | P,S6 | P,S6 | — | — | — | — | — | — | — | — |
| No private content during resolution | P | — | — | P | — | P | P | P | P | — | P | P | P | P |

"Dark mode S6" is the navigator theme: before it, transitions drew the library's light background
behind dark screens. "48pt" is `minHeight` 48 on every control (`accessibility-components`); an
emulator run can measure it. "Focus … dev" means the screen relies on the platform's own focus
move after navigation, which only a device run shows.

**Contrast (automated, `tests/unit/contrast.test.ts`).** Every token pair the components use, in
both appearances. Dark appearance: every text pair passes AA. Under AA and **recorded for the
owner, not changed** (`09` section 7):

| Pair | Ratio | Needs | Used by |
| --- | --- | --- | --- |
| Light: white (`onAction`) on `color.action.primary` `#1E8F67` | 4.05:1 | 4.5:1 | Every primary button label. No token reaches 4.5:1 on that fill (`color.text.primary` 3.49:1). |
| `color.border.default` on canvas / raised | light 1.23 / 1.31:1; dark 1.88 / 1.64:1 | 3:1 if WCAG 1.4.11 applies | Unfocused text-field and option boundaries. Each control also has a persistent text label. |
| Light: `color.action.secondary` `#EAB308` on raised | 1.92:1 (dark 9.81:1) | 3:1 if 1.4.11 applies | Uncertain-status border; the status also has its "?" marker and message. |

One failure was fixed without a token change: `color.feedback.error` as body text measured
3.36–3.59:1 in light appearance, so error, status, and destructive-label text now use
`color.text.primary`; the error colour stays on markers, glyphs, and borders, where 3:1 applies and
is met.

**Needs an owner decision, not resolved here.**
1. The primary-button contrast above, and whether the two boundary pairs fall under 1.4.11.
2. **Layout deviation, flagged under `09` section 7:** at the largest text sizes, when fixed
   header + footer would take more than half the available height, they are placed inside the
   scroll content. This departs from `09` section 3 ("Fixed progress context and primary action")
   only at those sizes, to satisfy `DQ-STATE-188`. It needs an approving human and a
   `10_DESIGN_HANDOFF.md` link to stand; until then it is Claude Code's interpretation.
3. Three proposed Copy Deck entries (`DQ-STATE-109`, `117`, `118`), pending approval.
4. Still open from earlier sessions and **not** touched: the Claude Code-worded copy from
   `DQ-AI-011` awaiting confirmation (marked ² in the deck, and `state.071.registrationNotConfirmed`);
   the repeated "start again" wording on `DQ-SCR-015` with zero correct; and the auth-js `signUp`
   misclassification reported in `DQ-AI-010` for an owner decision (`DQ-AI-011` implemented a
   recovery under `DQ-FLOW-004`; no owner decision on it is recorded).

**Other interpretations, flagged.** Loading is announced once per chain of loading surfaces
(de-duplicated), which is how "announce loading sparingly" was read. `DQ-STATE-118` is stated only
after a learner-requested refresh. On `DQ-SCR-016` offline, the read-only check is disabled rather
than left to fail. Screen-reader focus is moved to a surface's title when its content replaces a
loading line, and to the next prompt after **Continue**; after other navigations the platform's own
focus behaviour is relied on.

**Verification.**

| Check | Result |
| --- | --- |
| `npm run check` (final code commit) | pass: `tsc`, `eslint`, `jest` **326/326** in 23 suites (185 before; 141 new) |
| `npm run check` on each code commit's staged tree | pass (268, 273, 316, 325, 326; the contrast-only commit ran its suite, 53/53) |
| `npm run bundle:check` | pass (Android export) |
| `npx supabase test db` | **155/155**; no `db reset`. Docker Desktop and the stack were started; the database volume was kept; `auth.users` 1 and `profiles` 1 |
| Planted defects | Focus hook removed from the question screen; error text returned to the error colour; the path re-read before reconciliation. Each failed the new suites (4 failures), then was reverted. |

No scratch account was created: no Step 6 change touched a service or the database. **Not verified,
and not claimed:** anything on a device, VoiceOver or TalkBack output, focus landing, largest-text
layout, keyboard behaviour, dark-mode rendering, reduced motion, localization, two-account
isolation, specialist review, or beta readiness. **No status in `05_FEATURE_LEDGER.md` was
changed.**

**Step 7 prepared, not begun.** `DEVICE_QA_CHECKLIST.md` is now a numbered script for the iPhone 13
Pro Max and an Android emulator (about 1 h 55 min on the iPhone, 1 h 10 min on the emulator), with
the section 3.1 evidence record and blank result columns; `TWO_ACCOUNT_QA_CHECKLIST.md` is a
25-minute script. No result was filled in.

### `DQ-AI-013` — Slice 01 Step 6b: Android emulator E2E

**Result: COMPLETE for automation; nothing here is physical-device evidence.** Every automated
result is recorded as *emulator-verified, not physical-device-verified* (`11_TEST_STRATEGY.md`
section 2.1). The Step 6 commits were present and were tested.

**Tool choice.** No canonical document names an E2E tool; `11_TEST_STRATEGY.md` section 14 leaves
"whether an end-to-end automated suite is used" open, and `06_ARCHITECTURE.md` section 5 places
E2E under `tests/e2e/`. Maestro was used, as the task instructed, and recorded as `DQ-DEC-008`,
**PROPOSED — pending owner approval**. Detox and Appium were not used.

**Environment, and what was changed on the machine.** Maestro CLI 2.11.0 was unzipped to
`%USERPROFILE%\.maestro\maestro` (its documented Windows install); nothing was added to the system
`PATH`. Java is Android Studio's bundled JDK 21 — no Java was installed. The existing AVD
`Pixel_8` (Android 17, API 37, Google APIs Play Store image, density 420) was reused and always
started with `-no-snapshot-save`, so the owner's saved emulator state is unchanged; Expo Go 57.0.9
was installed into the running session from the Expo CLI's own APK cache. Docker Desktop and the
local stack were already running from Step 6. The app runs in Expo Go with Metro, as established;
no prebuild, native directory, EAS, or dev build was created. Metro is reached through
`adb reverse tcp:8081` at `exp://127.0.0.1:8081`, so airplane mode cuts only the app's network (the
Supabase API on the LAN address in `.env`) — `.env` was not changed and the iPhone setup is
unaffected. Maestro's analytics are disabled by environment variable in every run; the one
`maestro --version` call during installation ran before that was set, so one anonymous analytics
event may have been sent then. Expo Go itself initialises Firebase Crashlytics; that is Expo Go's
own telemetry on the existing run path.

**What was built.** `tests/e2e/maestro/` — nine flows (onboarding and language; registration;
"sign out" and sign-in restoration, where signing out is clearing Expo Go's data because Slice 01
has no sign-out control; perfect completion and restart; first wrong answer and immediate retry;
exit confirmation and resume; offline; a deterministic uncertain outcome; two accounts), shared
subflows, and a 16-step accessibility tour. `scripts/e2e/android.mjs` applies device conditions
over `adb`, runs the flows, dumps and checks the view hierarchy after every tour step, cross-checks
the database for flows 8 and 9, deletes scratch accounts (`e2e%@example.test`), asserts the other
accounts are untouched, restores every device setting, and writes a manifest and report.
Elements are selected by test ID and accessibility label; the one exception is Expo Go's own
unlabelled connection notice.

**The uncertain outcome is induced, not faked.** Flow 8 pauses the local API gateway container
(`docker pause`, always resumed in a `finally`) between selecting and submitting, so the submit and
the client's immediate reconciliation read both get no reply until their 15-second aborts: an
outcome the client genuinely cannot know. In both languages the screen showed only "Check again",
never a resend; after the gateway resumed, the app's own pending check proved the answer was **not**
recorded, the learner re-sent deliberately, and the database shows exactly one new answer and zero
duplicate (attempt, question) pairs. This induces a request that never reached the server. The
other case — a write that landed and lost its reply — was not induced end to end; it is covered by
`registration-reliability`, `registration-uncertain-signup`, and `lesson-loop`.

**Results (run `2026-09-30_10-59-12`, commit `0c72b71`, clean tree).** Every flow passed under every
condition it ran in: flows 01–09 in Spanish and in English; flows 02 and 04–07 under largest text
(`font_scale 2.0`), dark mode, reduced motion (animation scales 0), and dark + largest + Spanish.
The tour reached all 16 screens in all six conditions with no touch target under 48 dp, no
unlabelled control, no English in Spanish mode, no clipping suspect, and text + glyph on every
result surface. Full grid: `docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md`; media in git-ignored
`e2e-evidence/2026-09-30_10-59-12/`. 18 scratch accounts were created and deleted; other accounts
1 before and 1 after.

**App defects found by the flows, fixed in their own commits with regression tests.**
1. `d3ce126` — "Try again" on `DQ-SCR-015` sent the learner back to the lesson start instead of the
   new attempt's first question: establishing the new attempt cleared `ended`, and the still-mounted
   attempt-ended screen's fallback `<Redirect>` overrode the controller's navigation. The new
   test failed 1/2 on the unfixed code.
2. `6b65a67` — text fields measured 46 dp tall: the 48pt floor was on the row, but only the input is
   tappable and the border took 2 dp. The new assertion fails without the change.

**Found, not an app defect, recorded.** During development one registration run produced a second
`/signup` (422, duplicate) 73 seconds after a successful one, and the form was left on screen; the
auth log shows exactly one successful signup and the profile and both consent rows were written.
It did not reproduce in any later run (every registration in the final matrix passed). The cause
was not established; it is listed for the owner rather than guessed at.

**Tooling problems solved, not app defects.** Maestro's `hideKeyboard` sends Back on this setup
(flows use the field's Enter key); Expo Go's first-run developer menu and its Close control, which
at 2.0 font scale is off screen (closed with Back inside a guarded branch); Expo Go's "Cannot
connect to Expo CLI" overlay during airplane mode (removed by `adb reverse`); one Maestro–adb socket
error (one automatic retry, recorded when it happens — none in the final run); and elements below
the fold at 2.0 font scale (scrolled to before asserting).

**Could not automate, and why.** VoiceOver/TalkBack speech and focus landing (human listening);
keyboard coverage of fields; the double-tap race on onboarding; the Refresh button's "up to date"
line and the reconnection line (asserted in component tests, not E2E); visual colour judgement in
dark mode; absence of animation (only that flows work with animations off); rotation; the Android
Back control on a question; safe-area edges (screenshots only); two devices at once and same-account
convergence; session expiry on demand; and the "write landed, reply lost" case (above).

**CI workflow: not authored.** The task made it optional and conditional on a green, stable local
suite. The suite has one fully green matrix run after the fixes above; one run is not evidence of
stability, and the flow-8 gateway pause needs the database container on the runner. It is left for
a later decision.

**Records.** `DEVICE_QA_CHECKLIST.md` and `TWO_ACCOUNT_QA_CHECKLIST.md` carry the results in their
**Android emulator (automated)** column; every iPhone cell is blank. `05_FEATURE_LEDGER.md` was not
changed: the task allowed it to reference emulator evidence as "supported", and leaving it
untouched is the more conservative reading while `DQ-DEC-008` is unapproved. **No capability
status changed.**

**Verification.** `npm run check` pass, `jest` **329/329** (326 at Step 6 + 3 regression tests);
`npm run bundle:check` pass; `npx supabase test db` **155/155**, no reset; E2E final matrix: 38 flow
runs passed of 38 (18 in the two baselines, 20 across the four other conditions), 96 tour screens
checked of 96, 4 database cross-checks passed of 4.

### `DQ-AI-014` — Product Owner decisions of 2026-09-30, applied before Step 7

**Decisions applied.** Hector Davila answered the open owner items in this session. Each is
recorded where it governs:

| Decision | Recorded in |
| --- | --- |
| Maestro approved for emulator E2E; no CI job for now | `DQ-DEC-008` APPROVED; `11_TEST_STRATEGY.md` v0.3 section 14; `README.md` |
| Light-mode contrast: darken the primary green to 4.5:1 with white; darken the default and uncertain-status boundaries to 3:1 | `DQ-DEC-009`; `09_DESIGN_SYSTEM.md` v0.4 section 2.1; `10_DESIGN_HANDOFF.md` v0.3 section 3.1 |
| Largest-text chrome deviation (`DQ-AI-012` item 2) approved | `DQ-DEC-010`; `10_DESIGN_HANDOFF.md` v0.3 section 3.1 |
| `signUp` recovery under `DQ-FLOW-004` accepted | `DQ-DEC-011` |
| `DQ-STATE-109`, `117`, `118` copy approved; every ² entry confirmed; `DQ-SCR-015.body` dropped at zero correct | `COPY_DECK.md` v0.7 |
| Next authorized task: Step 7 device-QA support | `CLAUDE.md` |
| Duplicate `/signup` (`DQ-AI-013`): keep open, observe in Step 7 | This entry; `DEVICE_QA_CHECKLIST.md` step 1.8 |

**Colour values.** No value was chosen by eye. Each token was darkened by lowering OKLCH
lightness with chroma and hue held, in 0.0005 steps, stopping at the first value that met its
threshold against every surface it borders:

| Token (light) | Before | After | Pair | Before | After |
| --- | --- | --- | --- | --- | --- |
| `color.action.primary` | `#1E8F67` | `#0E8760` | white label on the fill | 4.05:1 | 4.51:1 |
| `color.border.default` | `#E5E0D8` | `#948F88` | on canvas / on raised | 1.23 / 1.31:1 | 3.00 / 3.21:1 |
| `color.action.secondary` | `#EAB308` | `#BC8600` | on raised / on canvas | 1.92 / 1.79:1 | 3.21 / 3.00:1 |

The first attempt, keeping HSL saturation, gave a tan border (`#A08D70`); OKLCH keeps the
original warm grey. Not changed, and open for the owner: `color.feedback.success` stays
`#1E8F67`, now slightly lighter than the buttons; the dark `color.border.default` `#48453E`
stays 1.64–1.88:1 as a boundary, outside `DQ-DEC-009`. `color.border.default` is also the
divider under fixed headers, above fixed footers, and around the exit dialog, so those lines
are darker too.

**Code.** `src/theme/tokens.ts` (three light values). `contrast.test.ts`: every used pair is
enforced; the uncertain border is also checked against the page; a `DQ-DEC-009` block names
the three requirements and pins 4.51:1; the only recorded open pairs are the two dark boundary
pairs, and a test forbids any light pair there. `DQ-SCR-015`: the body is rendered only when
`correctAnswers > 0` (`testID` `ended-body`); two new screen tests cover both cases. No other
screen, copy key, flow, service, migration, schema, RLS, RPC, seed, or lesson content changed.
The ² entries and the `DQ-FLOW-004` recovery are unchanged.

**E2E runner.** Flow 05 and tour 13 assert the body is absent at zero correct. On every
light-appearance tour screen, and on the uncertain status in flow 08, the runner reads the raw
framebuffer and counts pixels of the new and replaced token values; replaced values must be
absent except `#1E8F67` where the success colour is expected. Two problems found while doing
this were fixed in their own commits:
1. `dd8924d` — the first census counted single pixels, and live screens showed isolated
   anti-aliasing pixels within one step of `#E5E0D8`. Only horizontal runs of 16 px or more now
   count (sampled: new border longest run 948 px; replaced value longest run 1 px). That
   matrix run was stopped in its second condition, device settings unchanged (baseline).
2. `249b685` — **the E2E suite had filled the C: drive.** Maestro copies the installed app's
   APK (Expo Go 57.0.9, 208 916 626 bytes) into Java's temp directory on each app launch and
   never deletes it. The Step 6b and DQ-AI-014 runs left 169 `tmp*.apk` files (32.7 GB) in
   `%LOCALAPPDATA%\Temp`; one run then aborted when the adb daemon failed during a screenshot,
   and the next when Maestro could not write its log ("There is not enough space on the
   disk"). Identified by size and SHA-256 against `~/.expo/android-apk-cache/`. Maestro now
   uses the git-ignored `e2e-evidence/.maestro-tmp` on the project drive, emptied before and
   after each run; in the next run C: free space stayed constant. Claude Code's attempt to
   delete the leaked files was blocked by the session's protection of C:; the owner freed
   space. The 169 files were still present afterwards.

**Found, not fixed — recorded.** In the final matrix, flow 05 (Spanish baseline) failed at its
first step: Expo Go's development error toast, "Can't perform a React state update on a
component that hasn't mounted yet…", covered **Continuar**. The warning appears in 1 of 386
flow logcats across the six runs of 2026-09-30 (none of the 138 from Step 6b, none in the rerun). It carries
no component stack, and no code on the startup path changed in this session
(`AuthSessionProvider.tsx` last changed in `7ce8213`), so its source is not established. It is
development-only (LogBox) and is listed for Step 7 observation, not fixed. Flows 06–09 then
failed because they need the account flow 05 creates; the Spanish baseline was rerun alone.

**Verification.**

| Check | Result |
| --- | --- |
| `npm run check` at `284695c` | pass: `tsc`, `eslint`, `jest` **338/338** in 24 suites (329 + 9) |
| `npm run bundle:check` | pass |
| `npx supabase test db` | **155/155**; no reset; owner's account kept (`auth.users` 1, `profiles` 1) |
| Planted defects | Old tokens restored and the 015 body always shown: **11** failures in the contrast and screen suites; reverted |
| E2E matrix `2026-09-30_20-41-07` at `249b685`, clean tree | English, largest text, dark, reduced motion, dark + largest: every flow passed (9 + 4 × 5 = 29/29) and every tour 16/16. Spanish baseline: flows 01–04 passed, 05 failed (toast above), 06–09 failed on its missing account; tour 16/16. Rendered light tokens: pass in all four light conditions (64 screens); uncertain border `#BC8600` drawn (9 520 px), `#EAB308` 0 px. Cleanup: 17 scratch accounts deleted; other accounts 1 → 1; device settings restored. Report: `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-014.md` |
| Spanish baseline rerun ``2026-09-30_21-48-50`` at `249b685`, clean tree | flows 01–09 **9/9**; tour **16/16**; uncertain outcome recorded once (answers 2 → 3, 0 duplicates); two-account isolation pass; rendered light tokens pass (16 screens); uncertain border `#BC8600` 9 520 px, `#EAB308` 0 px. Cleanup: 3 scratch accounts deleted; other accounts 1 → 1; settings restored. |

Every E2E result is **emulator-verified, not physical-device-verified**. Earlier stopped or
aborted runs this session (`17-46-26`, `18-04-16`, `18-18-10`) are kept in the git-ignored
`e2e-evidence/` and are not evidence. **Not verified, and not claimed:** anything on the iPhone,
how the darker boundaries and greens look to a person, VoiceOver or TalkBack output, the dark
boundary, and every item `DQ-AI-013` listed as not automatable. **No status in
`05_FEATURE_LEDGER.md` was changed.** Step 7 was not begun; `DEVICE_QA_CHECKLIST.md` gained
Part 6 (colours) and updated expectations for steps 1.8, 1.17, and 4.4.

### `DQ-AI-015` — Step 7: Duolingo-parity gap analysis and controlled batch

**Starting point.** `bba7aeb`, frozen by the owner as `backup/pre-step7-bba7aeb` and tag
`pre-step7-device-qa-bba7aeb`. **No physical-device QA result was recorded**: the
`DEVICE_QA_CHECKLIST.md` iPhone column was empty and the only device note was the informal
observation of 2026-09-29. This batch therefore rests on emulator evidence and automated tests,
and records no device result. The owner's untracked `backups/pre-step7-db.sql` was left in place,
never committed, and excluded locally in `.git/info/exclude` so that E2E manifests record a clean
tree.

**Direction.** The owner set Duolingo as the interaction-flow benchmark, with limits (no copied
assets, code, trademarks, or content; DineroQuest identity, privacy, accessibility, security, and
governance intact; conflicts surfaced, not overridden). Recorded as `DQ-DEC-012`.

**Gap analysis first** (`DUOLINGO_PARITY_GAP_ANALYSIS.md`, proposal, `f11575a`). 26 flow areas
compared, each classed GAP, REQ, INT, or DEC. Two Duolingo points were checked against current
sources (the 2025 energy system; the first lesson before an account); items not re-checked are
marked *(verify)*. Governance conflicts surfaced, not implemented: anonymous first lesson (`02` §7
DEFERRED), lesson-start popover (`04` `DQ-SCR-010`), the correct answer after a mistake (`07`
§7.2, needs a migration), Duolingo-style continuation after mistakes (`DQ-DEC-001`/`002`), and
sounds (Asset Registry, no settings surface).

**Implemented (GAP rows only).**

| Gap | Change | Authority |
| --- | --- | --- |
| P-05, P-12 | ✕ exit at the top left (label `DQ-SCR-013.leave`, 48 pt), progress bar filled by checked answers, counter kept as text | `09` §3 Progress, §5 icon labels |
| P-06 | Options lock while checking and after the result; chosen option marked ✓/✗ with a success/error border | `DQ-FLOW-010` |
| P-07, P-08, P-11 | Fixed footer panel: result heading + **Continuar**; explanation after the options in the scrolling body, revealed by a scroll | `10` `DQ-SCR-012` "Fixed result/continue action; explanation scrolls at large text" |
| P-13 | 200 ms entrance for the next question and the panel, 250 ms bar fill; none under reduced motion | `09` §5; `DQ-STATE-190` |
| P-15, P-22 | `expo-haptics` ~57.0.3: success on correct and on a confirmed completion, warning on incorrect; supplement only | `09` §5 |
| P-16 | Quit dialog: **Seguir en la lección** first and primary, **Salir** after it, destructive | `10` `DQ-SCR-013` "leave action secondary to continue" |

Each result is announced and played once, keyed by attempt and question, because the footer
re-mounts when large text moves it inline (`DQ-DEC-010`); `AnswerResult` now only moves focus.
No copy key, migration, schema, RLS, RPC, seed, or lesson content changed; the `DQ-FLOW-004`
recovery and every approved copy entry are unchanged.

**Defect found by the emulator run and fixed (`53cc818`).** The first build (`634404b`) put the
whole explanation in the fixed panel. On the emulator at default text size, this lesson's
explanation made header + footer exceed half the screen, `DQ-DEC-010` moved them inline, and
**Continuar** sat half under the gesture bar — before Step 7 it was always pinned. The explanation
moved to the body, and `Screen` gained `scrollToEndKey` to reveal it. That matrix run was stopped
in flow 07 (device restored by hand: airplane mode off, settings at baseline) and is not evidence.
A first quick check then showed the old layout because Metro had been started with `CI=1`, which
disables file watching; Metro was restarted with `--clear` before every run that counts.

**Observations investigated, not changed** (details in the gap analysis §4):
- O-1 duplicate `/signup`: the auth audit log shows the same hand-named test address
  (`e2e+try…-a@example.test`) signed up at 08:39:31 UTC and repeated at 08:40:44 — during manual
  flow authoring, before the first recorded run and before the runner, which generates unique
  addresses, was committed. App paths reviewed: single-flight `signUp`, reconciliation by sign-in,
  Enter on the password field does not submit. Proposed: close as a test-harness artifact.
- O-2 React "hasn't mounted yet" warning: 1 of 386 flow logcats; startup hooks set state only
  in effects; no startup code changed. Not reproduced; no change.
- O-3 dark boundary: `#6F6C65` proposed (3.43 / 3.00:1). O-4 success green: `#0E8760` proposed.
  O-5 `registrationNotConfirmed`: alternative wording proposed. O-6 dividers: a
  `color.border.divider` token proposed. O-7 `DQ-SCR-002.helper` names a profile that Slice 01
  lacks: wording proposed. All await the owner.

**Also observed.** The local database now holds a second non-test account (`@test.test`, created
2026-09-30 22:38 UTC, after the owner took over Metro for iPhone QA). E2E cleanup counts it and
leaves it untouched (other accounts 2 → 2 in every run). No iPhone result for it is recorded.

**Verification.**

| Check | Result |
| --- | --- |
| `npm run check` at `53cc818` | pass: `tsc`, `eslint`, `jest` **361/361** in 25 suites (338 + 23) |
| Planted defects | Lock removed; once-guard removed; reduced motion ignored; dialog order reverted; completion haptic removed; explanation back in the footer — each failed the suites, then reverted |
| `npx supabase test db` | **155/155**; no reset; owner's account kept |
| `npm run bundle:check` | pass |
| E2E matrix `2026-09-30_23-14-16` at `53cc818`, clean tree | 35/38 flow runs; tours 96/96 screens; cross-checks 10/10 (uncertain outcome once and two-account isolation in both baselines; light tokens in four light conditions; uncertain border `#BC8600`). Failures, none an app defect: English flow 01 — Maestro heartbeat-file lock (tooling, 5 s); dark + largest flow 02 — the flow tapped the email field above the viewport (flow fixed in `7c10686`), so flow 04 lacked its account. Cleanup: 17 scratch accounts deleted; other accounts 2 → 2. |
| Reruns at `7c10686` (only `flows/02-register.yaml` differs), clean tree | `2026-10-01_00-25-22` dark + largest: flows 5/5, tour 16/16. `2026-10-01_00-36-26`: flow 02 in the five other conditions and flow 01 in both baselines, 7/7. |

Every E2E result is **emulator-verified, not physical-device-verified**. **Not verified, and not
claimed:** anything on the iPhone; how the haptics feel or whether they play; how the motion
looks; VoiceOver or TalkBack speaking the result once and in order; and every item earlier logs
list as not automatable. **No status in `05_FEATURE_LEDGER.md` was changed.** Device QA
(`DEVICE_QA_CHECKLIST.md`, now with Part 7) remains the owner's.

### `DQ-AI-016` — Owner decisions of 2026-10-01 and the energy scope-change record

The owner decided the Step 7 proposals (`DUOLINGO_PARITY_GAP_ANALYSIS.md` section 3):

| Decision | Change | Commit |
| --- | --- | --- |
| P-09 → `DQ-DEC-013` | Migration `202610010001`: `submit_answer` returns `correct_option_index` only after the answer is recorded; the client marks that option ✓ and reads it as "Respuesta correcta". `07` v0.3 §7.2 records why the answer key still never reaches the client before an answer. | `3ea0f60` |
| O-3, O-4, O-6 → `DQ-DEC-014` | `09` v0.5: dark default boundary `#6F6C65`; one green (`color.feedback.success` = `#0E8760`); new `color.border.divider` for lines that identify no control. Contrast tests no longer record an exempt pair. | `defa4e0` |
| O-5, O-7 | Copy Deck v0.9: `state.071.registrationNotConfirmed` points to signing in; `DQ-SCR-002.helper` no longer names a profile Slice 01 lacks. | `9de681f` |
| P-23 | `OWNER_ACTIONS.md` OA-006 (sound assets) and OA-007 (where sounds are turned off). | `9de681f` |
| P-14 → `DQ-DEC-015` | The owner chose energy and every parameter; `02` §12 requires a written proposal, so `SCOPE_CHANGE_DQ-DEC-015_ENERGY.md` set out the ten elements, the Charter conflict and proposed amendment, schema, states, copy, and test plan. Recorded PROPOSED; no energy code. | `103872b` |

**Verification.** `supabase test db` 158/158 after `202610010001` was applied with `supabase migration up` (no reset; the owner's local accounts kept); `npm run check` 374/374 at `9de681f`. E2E was not run in this session; it was run at `103872b` at the start of `DQ-AI-017` — see `E2E_ANDROID_EMULATOR_REPORT_DQ-AI-016.md` — and passed every flow and tour screen in both baselines (including the revealed-option flow and the `DQ-DEC-014` token census). Largest text passed flows 02–07 before the run aborted on a killed `uiautomator dump` (tooling); dark, reduced motion, and dark + largest text were not run at this commit. **No device result was recorded, and no status in `05_FEATURE_LEDGER.md` changed in this session.**

### `DQ-AI-017` — Energy (`DQ-DEC-015`) approved and implemented

**Approval.** The owner answered "Approve as written" to the `DQ-DEC-015` record: the element 2 rules, the
Charter v0.4 wording, the `09` §5 countdown exception, the new states, the copy, and authority for Claude Code to
apply the `02` and `05` status-field edits for `DQ-CAP-026`, `027`, `030`. The owner also chose to run E2E on
`103872b` first.

**Baseline first.** The matrix at `103872b` is recorded under `DQ-AI-016` (`8d7689a`): both baselines passed
completely; largest text partly; three conditions not run, after the emulator's `uiautomator dump` was killed —
the second tooling abort of the day (the first was a stalled adb daemon).

**Surfaced, not silently changed.** The approved state IDs `DQ-STATE-194`–`198` collide with the existing
`DQ-STATE-194` (Foreground return). IDs are never reused (`04` §5), so the states are `195`–`199`, in the same
order and with the same meaning; the record, `04`, and `DQ-DEC-015` say so.

**Implemented.**

| Area | Change |
| --- | --- |
| Database (`45b6e07`) | Migration `202610010002`: `learner_energy` (RLS forced, select-own, no client write); `private` schema with the refill (+1 per 30 min of server time, remainder carried, cap 25), spend (1, or 2 for a wrong answer, floor 0), and queue helpers; `attempt_answers.round` and key `(attempt_id, question_id, round)`; one-mistake constraints dropped; `start_lesson_attempt`, 4-argument `submit_answer`, `complete_lesson_attempt`, `get_attempt_status` replaced; `get_energy` added. Applied locally with `supabase migration up` after a rolled-back dry run; no reset. |
| App (`d2f2c33`) | The client asks exactly the server's `next` item and computes no balance, refill, or queue; energy lives in the query cache, seeded from replies; the countdown uses the server's clock with skew correction; meter, out-of-energy and energy-back notices, review marker; refusal at 0 keeps the selection; `attempt-ended` route removed. |
| E2E (`4ef41e9`, `59f0890`, `966ae9c`) | Flow 05 "wrong answer continues"; flows 10 (re-ask, then completion) and 11 (out of energy, then back by server time; the runner sets a scratch account's balance by SQL — its only write); tour 13/15/16/17; dump retry; two tour fixes. |
| Documents (`6311ce3`) | `01` v0.4; `02` v0.4; `03` v0.4 §2.1; `04` v0.4; `05` v0.4 (`026`, `027` BLOCKED → SPECIFIED; `030` restated; criteria rewritten); `06` v0.3; `07` v0.4; `08` v0.3; `09` v0.6; `10` v0.5; `11` v0.4; Copy Deck v1.0; `DECISION_LOG`; the record; checklists; parity analysis; `OA-008`; `CLAUDE.md`. |

**Verification.**

| Check | Result |
| --- | --- |
| `supabase test db` (no reset) | **212/212** in 6 files (`05_energy` 39 new). A first run failed one assertion in `01` — an expected count I had not updated (7 operations pin `search_path`, the test still said 6); corrected. |
| Planted defect | Refill without the carried remainder: 4 assertions in `05_energy` failed; function restored from the migration; 212/212 again |
| `npm run check` | pass: `tsc`, `eslint`, `jest` **397/397** in 25 suites |
| `npm run bundle:check` | pass |
| E2E run `2026-10-01_13-59-07` at `59f0890`, clean tree | **50/50 flow runs** in 6 conditions; all database cross-checks pass; tours 17/17 in four conditions, stopped at 07 in the two largest-text conditions (test script, fixed in `966ae9c`) |
| E2E run `2026-10-01_15-45-06` at `966ae9c` (tour only, largest text and dark + largest) | 17/17 screens each; both colour censuses pass |
| Accessibility hierarchy checks, both runs | No target under 48 dp, unlabelled control, English in Spanish mode, or clipping suspect; every result screen, the re-asked question included, has text and a glyph |
| Cleanup | Every run: scratch accounts deleted, other accounts 2 → 2, device settings restored; one stopped run cleaned up by hand |

Every E2E result is **emulator-verified, not physical-device-verified**. **Not verified, and not claimed:**
anything on the iPhone; how the out-of-energy block and countdown feel; VoiceOver or TalkBack on the meter, the
notice, and the review marker; whether the minutes are announced only once; a clean rebuild from zero (no reset,
to keep the owner's accounts); bilingual review of the new copy (`OA-004`). The energy symbol is a placeholder
(`OA-008`). **Ledger:** `DQ-CAP-026` and `027` moved from `BLOCKED` to `SPECIFIED`, and `030`'s rule was
restated, under the owner's explicit authority; no other status changed. Device QA Part 8 is the owner's.

### `DQ-AI-020` — Interaction & Visual Polish Pass 01 implemented (`DQ-DEC-018`)

**Authority.** The owner approved D2 (tokens, depth, motion, haptics — "Energy-spend haptic should fire only
when Energy is actually deducted, and remain temporally distinct from the answer-result haptic") and D8 with
copy edits, then authorized steps 1–6. Baseline preserved: `9b1b79e` (`backup/pre-polish-01-9b1b79e`, tag
`pre-polish-01-9b1b79e`).

**Implemented.**

| Area | Change |
| --- | --- |
| Documents (`a350afe`) | `09` v0.7: semantic colour roles with a contrast table (§2.1.1), depth (§2.3), motion (§5.1), haptic signatures (§5.2), placeholder rule (§6). Copy Deck v1.1 with the D8 strings as approved. `DECISION_LOG` checkpoint sign-off. |
| Dependencies (`a350afe`) | `react-native-svg` 15.15.4 by `npx expo install`. `react-native-reanimated` was installed the same way and then removed — see below. |
| Tokens | Success, error, energy (normal, low, empty), review, and control-edge roles in light and dark; `depth`, `lessonSize`, `motion`; `LOW_ENERGY_THRESHOLD = 5` (D4). 24 new contrast pairs in `contrast.test.ts`. |
| Feedback module | `src/lib/feedbackSignatures.ts`: one table from event to haptic; incorrect is Error (D5); energy spent is a light impact 250 ms after the result haptic and only when the server balance actually fell; keyed dedupe so two mounted chips play once. |
| Shared components | `Button` (depth edge; flat when disabled; error variant), `ChoiceRow` lesson size (filled result surfaces, 3 pt border, disc, one nudge on a wrong answer), `ProgressBar` (16 pt, review tint), `IconButton` icons; new `Icon`, `FeedbackMark` (geometric placeholder, D9), `EnergyChip`, `EnergyInfoSheet` (D7), `EnergyStates`, `FeedbackSheet`, `ReviewCard`. `EnergyMeter` and `EnergyNotice` removed. |
| Screens | Path, lesson start, question, completion: energy chip with count and floating delta; low state in words; tinted feedback sheet with the correct answer and the energy cost; rotating praise; a review card before returning questions and a Review tag on them; zero-energy state with a refill ring; energy-back banner; completion mark. Built so that no control waits for an animation to become usable, and so that under Reduce Motion nothing moves (implemented and unit-tested for the chip; not judged on a device). |
| Asset Registry | `DQ-ASSET-002`/`003` keep their state (`REQUIRED – NOT YET CREATED`) with a note that a placeholder vector is in use; `DQ-ASSET-006` (energy bolt), `007` (feedback mark), `008` (close and review icons) added as `PERMITTED – DEVELOPMENT ONLY`, `NOT PRODUCTION READY`; `OA-008` stays open. |
| Device QA | `DEVICE_QA_CHECKLIST.md` Part 9 (Polish Pass 01): 14 steps for gate B, with the emulator column filled only from what the runs asserted, and the gate C ratings table, empty for the owner. |
| E2E | Flows 04, 05, 08c, 10 and tour 15–18 for the review card and praise; fixes found by the runs: option disc radius (`4cf0f0c`), sign-in arrival and capture retry (`894216e`), `clearState` timeout retry (`9d0c2c0`). |

**Surfaced, not silently decided.**

1. **Reanimated installed, then removed — accepted by the owner.** D3 authorized installing it; it was not required. With it, the existing jest suites needed a
   mock, and several existing assertions observe core `Animated` (for example the timing-duration bound in
   `step7-parity.test.tsx`). Every approved motion in `09` §5.1 is a short timing or spring that core `Animated`
   runs on the native driver, so the polish uses core `Animated` and the package was removed to keep every
   existing assertion unchanged. `react-native-worklets` remains as an Expo dependency. If the owner wants
   Reanimated for later work, it can be added back with `npx expo install`. The owner accepted the removal: with
   the approved motion system implemented in core `Animated` and existing assertions intact, the smaller
   dependency surface is kept.
2. **A documents commit that did not build alone — squashed.** `b6d23e6` removed `EnergyMeter.tsx` and
   `EnergyNotice.tsx` and carried the E2E flow edits while three screens still imported the two components until
   `f76ec85`. At the owner's direction, before the first push, `b6d23e6` was squashed into `f76ec85` and the later
   unpushed commits were rebuilt on it with `git commit-tree` from their own tree objects, so every rewritten
   commit has exactly its original tree. Pushed history (`685512c` and earlier) was not touched. A local
   backup ref, `backup/pre-squash-polish-01-463ac15`, keeps the original commits and is not pushed. The E2E
   reports keep the commit hashes their runs recorded; the mapping is:

   | Original (unpushed) | Rewritten (pushed) | Tree |
   | --- | --- | --- |
   | `b6d23e6` + `f76ec85` | `a350afe` | `78b0a1b` — identical to `f76ec85` |
   | `be55c42` | `4cf0f0c` | `d2a2f82` — identical |
   | `f3e0c5b` | `894216e` | `b6f949f` — identical; E2E run 1 |
   | `6f439a7` | `9d0c2c0` | `6c2f913` — identical; E2E run 2 |
   | `463ac15` | replaced by this record's commit | documents only |
3. **The colour census does not sample the `DQ-DEC-018` colours.** It still samples the `DQ-DEC-009/014`
   tokens; the new roles are covered by `contrast.test.ts`, not by rendered-pixel checks.

**Verification.**

| Check | Result |
| --- | --- |
| `supabase test db` (no reset) | **212/212** in 6 files — unchanged, as no server code changed |
| Server, database, routes | `git diff 9b1b79e HEAD -- supabase` is empty; no file added or removed under `app/` (four existing screens edited) |
| `npm run check` | pass: `tsc`, `eslint`, `jest` **470/470** in 26 suites (`polish-feedback.test.tsx` 25 new) |
| `npm run bundle:check` | pass |
| E2E run `2026-10-02_02-37-36` at `f3e0c5b` (= `894216e`), clean tree | 45 flow runs passed; tour **18/18 in all six conditions**; five flow runs failed before the app opened (`clearState` "Connection timed out: connect", and one cascade) |
| E2E run `2026-10-02_04-28-46` at `6f439a7` (= `9d0c2c0`), clean tree | baseline Spanish **11/11**, reduced motion **7/7**, tour 18/18 each, every cross-check passing, no retry needed |
| Accessibility hierarchy checks, both runs | No target under 48 dp, unlabelled control, English in Spanish mode, or clipping suspect; incorrect, correct, re-asked, and complete screens each carry text and a glyph |
| Cleanup | Every run: scratch accounts deleted, other accounts 3 → 3, device settings restored |

Every E2E result is **emulator-verified, not physical-device-verified**. **Not verified, and not claimed:**
anything on the iPhone; whether any haptic is felt, or the energy-spend tap is distinct from the result
haptic; how any motion looks or feels; VoiceOver or TalkBack on the chip, sheet, review card, and zero state,
including whether each announcement plays once; the gate C ratings, which only the owner can give; a visual
comparison with the reference library — `inspiration/` is still empty on this machine; bilingual review of the
new copy (`OA-004`). All new marks and icons are placeholders (`OA-008` open). **Ledger:** no status in
`05_FEATURE_LEDGER.md` changed. Device QA Part 9 and the experiential ratings are the owner's.

**Open verification items (owner, 2026-10-02) — not implementation blockers.**

| Item | Owner of the next step | Where |
| --- | --- | --- |
| Gate B: real iPhone QA | Owner | `DEVICE_QA_CHECKLIST.md` Part 9, steps 9.1–9.14 |
| Gate C: experiential ratings against the ≥ 8 targets | Owner | Part 9, gate C table |
| VoiceOver on the energy chip, feedback sheet, review card, and zero state | Owner (human) | Part 9, step 9.12 |
| Comparison with the local `inspiration/` reference set, once populated | Owner adds the media; then a review | `inspiration/` (Git-ignored) |
| Pixel-level automated coverage of the `DQ-DEC-018` colour roles | Future runner work, if the owner authorizes it | `scripts/e2e/android.mjs` colour census |
| Final production artwork and energy symbol | Owner | `OWNER_ACTIONS.md` `OA-008` |

### `DQ-AI-021` — iPhone QA reconciliation and Polish Pass 02 planning

**Authority.** The owner's directive of 2026-10-02 ("iPhone QA Reconciliation & Polish Pass 02 Planning"):
reconcile and plan only; record the documentation needed to capture the completed QA; stop before application code.

**Repository state found, not changed.** The directive expected `HEAD` `80f8da4` and a clean tree.

| Item | State |
| --- | --- |
| Commits after `80f8da4` | `cb15a3e` and `badf9f8` (pushed), `58c2707` (local only), each with `Assisted-by: Claude Code`, made after the `DQ-AI-020` record and **not recorded in this log until now**: an in-flight energy read never replaces a newer reply; `AnswerResult` retired with its accessibility assertions moved to `FeedbackSheet`; "energy back" ends when the learner continues. Commit messages report `jest` 474/474 and 478/478; no E2E ran on them; none was device-tested. |
| Working tree | Uncommitted (01:15 local): `useEnergy.ts` returned to its `80f8da4` content; the two new unit suites deleted; the two moved `FeedbackSheet` cases removed. `AnswerResult.tsx` stays deleted, so its four accessibility assertions are currently in no test. Author not recorded. Left exactly as found (`POLISH_PASS_02_PROPOSAL.md` E2). |

**Done.**

| Document | Change |
| --- | --- |
| `DEVICE_QA_CHECKLIST.md` | Status line corrected; Part 9 iPhone column 9.1–9.14 in the owner's terms; Part 9 evidence record (build identifier not stated by the owner, so marked as such); gate C ratings 7, 7, 6, 6, 8 and the owner's overall words; the `Hectortest@test.test` observation |
| `DECISION_LOG.md` | `DQ-DEC-019`: no separate visible energy cost; concise feedback with the explanation behind a details control; no ordinary counter during review; a stable top-right chip; copy without em dashes or AI-sounding phrasing. Direction only; canonical amendments pending owner approval |
| `POLISH_PASS_02_PROPOSAL.md` | Reconciliation and gate status (A PASS at `80f8da4`; B PASS within the recorded scope; C NOT PASSED); causes traced to code; proposed pass; acceptance criteria; decisions E1–E4; account-management inventory; the registration anomaly read against local state |

**Findings from evidence.** The explainer's scrim edge is `Modal animationType="slide"` moving the scrim with the
sheet, confirmed frame by frame in the owner's recording. The chip sits in three different places on the path, the
lesson start (in the body), and the question. The `DQ-STATE-145` line on the registration form shows whenever no
policy URL is configured and is unrelated to the anomaly; no account or audit entry exists for that email. The
owner's 5:57 PM screenshot shows "Energy's back! You can continue your lesson." above a completed lesson, the
symptom `58c2707` fixes, which was not in the tested code.

**Reconciliation (`DQ-DEC-020`, same day).**

| Step | Result |
| --- | --- |
| Preserve | Local branch `backup/pre-reconcile-wt-58c2707` (`74e3725`, parent `58c2707`, built with a temporary index so the working tree and index were untouched): the four changed files plus the untracked `DINEROQUEST_MASCOT_BRIEF.md`; diff against the working tree was empty. Also `backups/pre-reconcile-wt-on-58c2707.patch` (Git-excluded), SHA-256 `819b36cd…c33c5`. Neither is pushed. |
| Restore | `useEnergy.ts`, `polish-feedback.test.tsx`, `energy-cache.test.ts`, `energy-refilled.test.tsx` restored to `58c2707`. No app, server, or migration file differs from `58c2707` afterwards. |
| Assertions from `AnswerResult` | `badf9f8` carried four of the retired checks to `FeedbackSheet` (no self-announcement, focus moves, header role, glyph hidden). One was dropped: the glyph is not reachable by the default (accessible) query. Restored, with the heading text, in the carried-over case. |
| Verify | `tsc` and `eslint` clean; `jest` 478/478 in 28 suites; `bundle:check` pass. Targeted: `energy-cache` 4/4 (in-flight read), `energy-refilled` 4/4 (banner ends on continue), `FeedbackSheet` carried-over case 2/2. A first, cold-cache run of the three suites timed out two `EnergyChip` cases at Jest's 5 s limit (292 s total); the immediate rerun passed 35/35 in 7 s, and the full suite passed. |
| Specification | `03` v0.5 `DQ-FLOW-011`; `05` v0.5 `DQ-CAP-018` criteria 2 and 5 (text only, no status); `10` v0.6 `DQ-SCR-012`. The app still shows the explanation in the body until Polish Pass 02 lands. |

**Not done.** No application-code change; no migration; no ledger status change; nothing pushed (the owner asked to
see the state first). Polish Pass 02 code waits for the copy checkpoint. Gate B does not cover the three post-QA
fixes until the recheck in `POLISH_PASS_02_CHECKPOINTS.md` section 1. The 192 MB `Inspiration` recording was not
read; 12 of about 90 screenshots were.

**Evidence NOT produced.** No device, screen-reader, two-account, or localization verification is claimed. Gates B
and C are the owner's results, transcribed. **Ledger:** no status in `05_FEATURE_LEDGER.md` changed.

### `DQ-AI-022` — Polish Pass 02 implemented (`DQ-DEC-020`)

**Authority.** The owner's directive of 2026-10-02 ("Approve Reconciliation push + Polish Pass 02 copy"): push the
four reconciled commits (done: `badf9f8..af79498`, fast-forward; origin matched local); copy checkpoint approved
with the owner's final strings; begin Polish Pass 02 on the approved proposal; no account management; keep the
A/B/C model; afterwards, the minimum targeted iPhone QA for the retained energy fixes and the Polish Pass 02
changes. `main`, the mascot brief, and the backup branch and patch were left untouched.

**Implemented (`09f18c8`).**

| Area | Change |
| --- | --- |
| Top bar (C1) | `AppBar`: one row in the fixed header of the path, lesson start, and question, the energy chip always trailing. The chip left the path's wrapping title row and the lesson start's body. The counter, or during review the review label, is a line under the row. |
| Bottom sheet (C2) | `BottomSheet`: `Modal` with no built-in animation; the full-screen scrim fades in place and only the sheet translates; Reduce Motion shows and removes both at once; focus to the title, back to the opener on close. `EnergyInfoSheet` uses it. |
| Feedback (C4) | `FeedbackSheet`: disc and short heading; the correct answer at once after a miss; a "¿Por qué?" control (button, label, hint, expanded state) opening the explanation in the bottom sheet; **Continuar**. No cost line; the explanation card and its scroll left the body. The result announcement is the result and, after a miss, the correct answer. |
| Energy (C5) | `EnergyChip` lost the floating "−n"/"+n"; the count and pulse stay; the cost is still announced once after the result. |
| Notices (C6) | `StatusMessage` information tone is a quiet line; error, offline, uncertain keep the panel. |
| Review | Centred introduction (`ReviewCard`), "Empezar repaso" in the footer; the header shows "Repaso" (read "Preguntas para repasar") instead of the counter; the tag above the prompt is gone; prompts still read "Repasemos esta pregunta". |
| Zero energy / energy back | Full state is a centred, borderless tinted moment with a larger ring and no resting mark; compact state borderless; banner borderless and announced in its own words. |
| Copy | Owner-approved strings (es/en); `energy.cost` and `energy.refilled` retired; `feedback.details`, `feedback.detailsHint`, `feedback.detailsClose` (the approved "Entendido" / "Got it"), `a11y.reviewProgress` added; no em dash in any copy value. |
| Icon | `info` added to the placeholder icon set (`DQ-ASSET-008`, Asset Registry updated). |
| Tests | New `polish-pass-02.test.tsx` (sheet animation and focus, top bar); FeedbackSheet details control, reading order, focus return, no cost, no explanation by default; no floating delta; StatusMessage weights; review label and no counter; announcement without the explanation; em-dash check; copy pinned to the approved strings. Changed assertions follow the specification; none was dropped without a replacement. Planted defects (sliding modal, counter during review, explanation in the announcement) each failed a test, then were reverted. |
| E2E | Flow 05 opens and closes the explanation; flow 10 and tour 16 assert no counter during review; new tour 12a (the explanation sheet); tour 13 closes it; the runner checks the chip's position across path, lesson start, and question. |

**Surfaced, not silently decided.**

1. **The explanation opens in the bottom sheet, not inside the feedback sheet.** The proposal's C4 and the first
   `DQ-DEC-020` wording of `10` `DQ-SCR-012` put it inside the panel. Measured against `DQ-DEC-010`, expanding the
   fixed footer at default text on a large phone takes the chrome past half the screen, so the whole header,
   chip included, would join the scroll content the moment the learner asked "why". The sheet keeps the HUD fixed
   and meets every `DQ-DEC-020` requirement. Recorded as a deviation in `10` v0.7 and the proposal.
2. **"Not quite" and an older owner rule.** `copy-decisions.test.ts` keeps the 2026-09-29 rule that the incorrect
   heading must not suggest the answer was close (`casi`, `close`). Resolved 2026-10-03: the owner replaced it with
   "That’s not correct" (and the spoken form to match); the rule test now also rejects `quite`, `almost`, `nearly`.
   Original note: "Not quite" passes that check, and the owner
   approved it explicitly on 2026-10-02; it is noted here in case the softer reading matters.
3. **A test I added was withdrawn.** I briefly added `scr010.rule` to the "energy copy never blames" pattern list; its
   `falla` pattern matches the approved "si fallas". The rule string was never in that list, so it was taken out
   again rather than changing approved copy.
4. **Dead variant.** The feedback mark's `resting` state is no longer drawn anywhere; left in place.

**Verification.** `npm run check`: `tsc`, `eslint`, `jest` **497/497** in 29 suites; `bundle:check` pass;
`git diff 58c2707 09f18c8 -- supabase` empty (no server or database change).
E2E matrix `2026-10-03_01-54-52` at `09f18c8` (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-022.md`): every flow in every
condition passed, after one rerun (baseline-es flow 01, blocked before the app opened by Android's "Chrome keeps
stopping" dialog on the freshly booted emulator; rerun pass); tours 19/19 in all six conditions (reduced-motion on
its fourth attempt, after a Maestro driver start-up timeout, a killed `uiautomator dump`, a degraded emulator
restarted cold, and the Chrome dialog again, dismissed by `adb` when it had focus); the new chip check passed in
all six conditions (right edge 1038 px, centre 227 px on path, lesson start, question); colour census pass. One
hierarchy finding, `register-consent` with inverted bounds at the largest text sizes, is a heuristic false positive
explained in the report. Scratch accounts 0 after every run; emulator settings restored and verified.

Every E2E result is **emulator-verified, not physical-device-verified**. **Not verified, and not claimed:** anything
on the iPhone, including the scrim, the chip's stability, the feel of the concise feedback, VoiceOver on the
details control and the review label, and the post-QA energy fixes; gate C. **Ledger:** no status in
`05_FEATURE_LEDGER.md` changed. The minimum iPhone QA is `DEVICE_QA_CHECKLIST.md` Part 10.

### `DQ-AI-023` — Part 10 iPhone QA transcribed; 10.13 Reduce Motion fix

**Authority.** The owner's Part 10 reports of 2026-10-03 and 2026-10-05: record tranches 1–3 and the gate C ratings
as reported; fix 10.13 only, giving the energy explainer the Reduce Motion behaviour the "Why?" sheet already has
(no slide, the scrim at once, no information lost, normal motion unchanged); add automated coverage; run the
affected tests, typecheck and lint, and the emulator reduced-motion condition only; provide a minimal iPhone recheck
of 10.13. Not authorized: any other Part 10 finding; answer or question remixing; account management.

**Recorded.** `DEVICE_QA_CHECKLIST.md` Part 10: the iPhone column for 10.1–10.14, the tranche 1–3 records and
findings (T1-1–T1-5, T2-1–T2-3, T3-1–T3-2), the gate C ratings (all five ≥ 8, recorded separately from the owner's
overall **Borderline**), the eight-state walk where the owner rated a state, 10.14 as **pass with limited
confidence** (the owner's "PASS (assumed)"), and a recheck row 10.13R. All transcribed as reported; Claude Code
recorded no device result of its own.

**Fix (`cda0331`).** The "Why?" sheet and the energy explainer are the same `BottomSheet`. The explainer belongs to
the energy chip, which stays mounted for the session and kept the preference it read when it mounted; the "Why?"
sheet is mounted afresh. `useReducedMotion` now reads the preference again each time the app becomes active, as well
as on the change event. That the change event did not reach the long-lived component is inferred from the device
difference, not observed in native code. The hook is shared by every motion consumer; the change alters behaviour
only when the preference changes while a component is mounted, and nothing when motion is allowed throughout, so the
full Part 10 matrix was not rerun. A residual case: a preference changed without the app leaving the foreground
(for example through an accessibility shortcut) still depends on the change event.

**Verification.** New `tests/component/energy-explainer-reduce-motion.test.tsx` (the real hook, no change event:
open and close with no timed motion, the scrim at full opacity and the sheet in place at once, every line present;
motion allowed: still slides over `motion.sheetEnter`, and again after Reduce Motion is turned back off) and a unit
test for the re-read. Without the fix, 4 of these tests fail. `npm run check`: `tsc`, `eslint`, `jest` **502/502** in
30 suites. E2E, the reduced-motion condition only (run `2026-10-05_20-19-42` at `cda0331`,
`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-023.md`): flows 02, 04, 05, 06, 07, 10, 11 pass; tour 19/19 with no target,
label, language, or clipping finding; chip position and colour checks pass; scratch accounts deleted, the 8 other
accounts unchanged, emulator settings restored. The manifest marks the tree not clean only because of the owner's
untracked `DINEROQUEST_MASCOT_BRIEF.md`; the checklist edits were stashed when the run started. That condition sets
the animation scales before launch, so it does not exercise a mid-session change, the 10.13 case; the component
test does. Emulator-verified, not physical-device-verified.

**Afterwards (2026-10-05).** The owner reported the iPhone recheck 10.13R at `cda0331` as **pass**, with no
additional issues; recorded, and the Reduce Motion regression closed. Polish Pass 03 proposed, not implemented
(`POLISH_PASS_03_PROPOSAL.md`): the focused lesson-loop findings only, without the path/home redesign or account
management. While preparing it, T1-1 was measured on the existing emulator tour screenshots (`09-question`,
baseline Spanish): the progress bar is about 24 dp at `f3e0c5b` and 48 dp at `09f18c8`, against a 16 dp token,
which confirms a regression on the emulator. The probable cause (the track's `flexGrow` filling the 48 dp `AppBar`
row) is not yet confirmed by a fix.

**Decisions and push (2026-10-05).** The owner decided D1–D6 (`DQ-DEC-021`; D3 modified: the visible
correct-answer line goes at every text size). The checkpoint was pushed as a fast-forward, `721f76a..a9ebf82`, and
local and origin matched at `a9ebf82`. The Polish Pass 03 copy checkpoint (`POLISH_PASS_03_CHECKPOINTS.md`) was sent;
implementation waits for its approval.

**Not verified, and not claimed:** gates B and C are the owner's; Claude Code recorded no device result of its own. **Ledger:** no
status in `05_FEATURE_LEDGER.md` changed.

### `DQ-AI-024` — Polish Pass 03 implemented (`DQ-DEC-021`)

**Authority.** The owner's decisions D1–D6 (`DQ-DEC-021`, D3 modified) and the copy checkpoint of 2026-10-05 (C1
edited, C2–C5 approved, and a further D3 requirement: a non-colour cue on the correct option besides its ✓).
Order followed: defects, static layout, Review, zero energy, motion. Excluded and untouched: the path/home redesign,
account management and sign-out, mascot integration, answer shuffling, question rewording, server and database.
`main` untouched; not pushed.

**Implemented (`19997e2`; documents `1a7faa9`).**

| Area | Change |
| --- | --- |
| T1-1 progress bar | The track lost `flexGrow`, which grew it along its parent's vertical axis to the 48 dp `AppBar` row; it is now the 16 dp token |
| T1-4 email field | `lineHeight` removed from the single-line `TextInput`, the suspected iOS cause of clipped descenders; the 48 dp floor and padding are kept. A hypothesis until the iPhone shows it (Part 11, 11.1) |
| Feedback (T1-2, D3) | "¿Por qué?" at the trailing end of the result row, wrapping below at large text; no visible correct-answer line at any size; the correct option gets a 4 pt border and a check tick besides its ✓ and success fill; the announcement is unchanged. `Screen` gains `revealRefs`: the reveal after a result scrolls toward the end but never past the chosen or the correct option, the same rule at every size |
| Review (D2) | The header takes `color.review.surface` from the introduction on; a review band above returning prompts (review mark and `scr011.reasked`, hidden from screen readers, who hear it with the prompt); returning questions rise into place instead of sliding in; "¡Ahora sí!" with a review mark on the result disc; the progress sweep in the review colour. No count; prompt, options, order, and scoring unchanged (asserted) |
| Zero energy (D1, C1) | Title "Sin energía por ahora" / "Out of Energy for now", then "Podrás seguir en N min" / "You can keep going in N min" (spoken in full words), then the action; announced once with the time. The rule and "progress is saved" are in the explainer (`energyInfo.point5`) |
| Completion (C3, D5) | Body line retired; `CompletionCelebration`, a provisional ring of coins and diamonds in brand tokens behind the mark (`DQ-ASSET-009`) |
| Motion | `motion.optionSettle` 280, `progressSweep` 500, `bannerEnter` 320, `celebrate` 600, `reviewStagger` 150 (ms); none under Reduce Motion |
| Reduce Motion | `useReducedMotion` seeds every new instance from the last known answer, so a state that appears under Reduce Motion never starts a motion (before, a fresh hook began at "allowed" until the platform answered) |
| Copy | Copy Deck v1.3: `energy.emptyTitle` revised; `energy.emptyNext`, `energy.emptyNextA11y`, `energyInfo.point5` added; `energy.emptyBody`, `feedback.correctAnswer`, `scr014.body` retired |
| Specification | `04` `DQ-STATE-196` amended (D1); `09` v0.9; `10` v0.8; Asset Registry `DQ-ASSET-009`; checkpoint outcome; checklist Part 11 |

**Surfaced, not silently decided.**

1. **Hook change beyond the plan.** Seeding `useReducedMotion` from the last known answer was not in the proposal.
   Without it, the banner, review introduction, and celebration would begin a motion under Reduce Motion and stop
   it a moment later, which fails "Reduce Motion removes timing from all new motion". The new mid-session test
   fails 3 of 6 without it.
2. **The reveal rule changed for every result,** not only at the largest text: D3 asks that behaviour not depend on
   font size. At ordinary sizes it usually ends where the old scroll-to-end did.
3. **The correct-option tick and border also mark a chosen correct answer,** so "correct" has one treatment; D3
   named the revealed option.
4. **Proposal wording not built:** "the lesson body fades out" before the review introduction (the introduction
   replaces the body and fades in, with its words staggered); "the bar pulses once" at completion (the completion
   screen has no bar; the final fill gets the sweep); the energy-back bolt "fills" (it pops).
5. **`energy.nextA11y` is no longer drawn** but stays in the copy table: the checkpoint did not retire it.
6. **E2E sees the tick only indirectly.** It is hidden from assistive technology, so it is absent from the Android
   hierarchy; flow 05 asserts the correct option is on screen with its spoken name instead. The tick and border are
   asserted by component tests and judged on the iPhone.
7. **A word avoided:** the first name of the tick ("badge") tripped the scope test that bars gamification badges;
   it was renamed, not exempted.

**Verification.** `npm run check`: `tsc`, `eslint`, `jest` **542/542** in 32 suites (new: `polish-pass-03` 23
tests, `polish-pass-03-reduce-motion` 6); `bundle:check` pass; `supabase test db` **212/212** (no reset); no change
under `supabase/`. Changed assertions follow the specification: the answer line, the zero-energy body, the
completion body, and scroll-to-end were replaced by assertions of what replaced them; none was dropped.
E2E matrix `2026-10-05_22-37-10` at `1a7faa9` (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-024.md`): every flow passed in all
six conditions; tours 19/19 in five, and reduced motion 19/19 on a rerun after an `adb` drop stopped its tour at
14/15. A first attempt was stopped after the Maestro driver failed to start for every flow following a one-off
offline timing failure; cleaned up by hand and the emulator cold-booted (report summary). The progress bar measures
15.2–16.0 dp in the first pass and 16.0 dp in review in every condition (Polish Pass 02: 48 dp). The one hierarchy
finding is the known `register-consent` false positive at the largest sizes.

Every E2E result is **emulator-verified, not physical-device-verified**. **Not verified, and not claimed:** anything
on the iPhone (descenders, the bar's look, the feel of the motion, VoiceOver, dark + largest in full); gates B and C.
**Ledger:** no status in `05_FEATURE_LEDGER.md` changed.

### `DQ-AI-025` — Push, `DQ-DEC-022`, beta fast-track plan, lesson drafts

**Authority.** The owner's directive of 2026-11-09, recorded as `DQ-DEC-022`.

**Push.** Rechecked before pushing: branch `slice-01/step-1-environment`, `HEAD` `b6a09a6`, remote
`DevStyleStudios/DineroQuest`, 0 behind and 4 ahead of `origin`, `main` and `origin/main` both `d06058f`, only the
owner's untracked `DINEROQUEST_MASCOT_BRIEF.md` in the tree. `git push origin slice-01/step-1-environment`:
`a9ebf82..b6a09a6`. Remote refs confirmed afterwards with `git ls-remote`.

**Isolation.** The owner's iPhone QA runs Metro from `B:\Projects\DineroQuest`, so all new work is on branch
`slice-01/beta-critical` in the worktree `B:\Projects\DineroQuest-beta` (a `node_modules` junction to the main
checkout; remove it with `cmd /c rmdir` before `git worktree remove`). The local database was not touched.

**Done.**

| Item | Result |
| --- | --- |
| `DQ-DEC-022` | Recorded: push, `DQ-AI-024` items accepted subject to Part 11 and gate C, beta-critical authorization, targets, XP kept, streaks deferred for beta (the `02`/`05` classification and status edits not applied, pending the owner), analytics and diagnostics recommendations only, curriculum floor unchanged, limits |
| Index and adapter | `00` section 3 gate note; `CLAUDE.md` rewritten for the new authorization (the Step 7 text was stale) |
| `energy.nextA11y` | Reference check: only its own definitions in `copy.ts`. Removed, Copy Deck v1.4 marks it RETIRED, a test asserts it absent |
| `BETA_FAST_TRACK_PLAN.md` | Targets; why external testers cannot start on 2026-12-11; WP0–WP15 in dependency order with owners and estimates; curriculum options A/B/C (recommend A, six lessons, with a 2026-12-18 fallback trigger); XP, analytics, and diagnostics recommendations; schedule; owner-only actions |
| `BETA_LESSON_DRAFTS.md` | Unreviewed drafts: `budgeting-101` Q4–Q5, `credit-101` and `banking-101` (five questions each), both languages, with reviewer notes. Not in any migration or seed |
| `BETA_WP4_CHECKPOINT.md` | Navigation options (recommend two tabs, as `06` section 6.1 specifies), layout, and proposed copy for the account surfaces; awaiting the owner |
| `OWNER_ACTIONS.md` | OA-002 findings; OA-009 Android phone; OA-010 reviewer engagement |
| `BETA_TEST_PLAN.md` | Draft 0.2 (WP13): purpose, entry conditions, cohort, consent, scenarios S1–S8, measures, thresholds, triage, stop and exit; every number marked PROPOSED; the original status paragraph kept and still governing |

**Account status, as found (not membership evidence).** `eas whoami`: `devstylestudios`, accounts
`devstylestudios` and `dev-style-studios` (Owner); no EAS project for this app. An EAS-cached Apple ID session was
last used 2026-09-28; whether the Apple Developer Program membership is active cannot be seen without an
interactive Apple sign-in. Nothing on this PC shows Google Play Console status, and the Gmail connector failed to
authenticate, so no confirmation email could be checked. Supabase: `dineroquest-dev` exists, paused. A read of the
cached Apple auth files was refused by the permission system and not pursued.

**Verification.** `npm run check` in the worktree: `tsc` and `eslint` clean; `jest` 542/542 in 32 suites. The
first `jest` run in the new worktree reported 2 failures (one in `accessibility-components.test.tsx`), consistent
with a cold transform cache under the new path; four further runs passed 542/542. Recorded as a possible
flake to watch, not a defect. No E2E matrix (no application behaviour changed), no database test, no device run.

**Not done, and not claimed.** Part 11 and gate C (the owner's). No `05` status changed. Nothing pushed after
`b6a09a6`.

### `DQ-AI-026` — Beta branch pushed; isolated database; XP; WP4 first pass; six lesson drafts

**Authority.** The owner's follow-up directive of 2026-11-09, recorded as `DQ-DEC-023`.

**Push.** Before pushing: branch `slice-01/beta-critical`, 4 commits over `b6a09a6`, 12 files (all docs, the copy
file, one test), a clean tree, no secret patterns in the diff, no remote branch of that name.
`git push -u origin slice-01/beta-critical` created it at `55d8155`; `main` (`d06058f`) and
`slice-01/step-1-environment` (`b6a09a6`) unchanged on the remote.

**Isolated development database.** `scripts/dev/isolated-db.mjs` copies `supabase/` to
`B:\Projects\DineroQuest-betadb` with `project_id = "dineroquest-beta"` and every port +1000, refusing a shared id
or port. Started with the pinned `supabase@2.119.0`. Verified: separate containers (`*_dineroquest-beta`) and
volumes (`supabase_db_dineroquest-beta`, `supabase_storage_dineroquest-beta`); ports 55320–55324; the QA stack's 9
containers still up (not restarted) on 54320–54324, its database at migration `202610010002` with 8 accounts,
before and after every beta-stack operation. **Found:** the project calls the Supabase CLI through `npx`
unpinned; the only cached CLI is now 3.1.0 and the QA stack was created by an older 2.x CLI (Postgres
17.6.1.171). The beta stack runs Postgres 17.11 — a parity difference to keep in mind; the hosted environment
will differ again. Recommend pinning the CLI in `package.json` after Part 11 (not done: it would touch the QA
checkout's tooling).

**Implemented and committed.**

| Commit | Change |
| --- | --- |
| `5917c90` | The isolated-database script |
| `98fba9f` | XP: migration `202611090001_xp`, `06_xp` pgTAP (29), two RLS negatives, client parsing (optional fields; null when not reported), reconciliation passes the stored award, "+10 XP" on completion; the "no XP in Slice 01" assertions amended to the new rule, not deleted |
| `77c575a` | `DQ-DEC-023`; `DQ-CAP-028` deferred in `02` section 5/14.4 and `05` (row, record, distribution, rollup, registers) as a scope decision; `BETA_XP_SPEC.md`; migration ledger row; `CLAUDE.md` |
| `76f5f81` | Taxes, Investing, Remittances drafts (all six now drafted, 27 questions, unreviewed); `BETA_ANALYTICS_DIAGNOSTICS.md`; WP4 checkpoint decisions and the two affected registration strings |
| `25b32e1` | WP4 first pass: Learn and Profile tabs, Profile (name, XP total, no-money-value line), Settings (language saved to the profile first; sign-out with no confirmation); feature hooks for the service calls; XP total invalidated after a completion |

**Copy.** Every new learner-facing string is working copy listed in `PENDING_COPY_KEYS` (15 keys), asserted by
`tests/unit/pending-copy.test.ts`. None is owner-approved. "+[xp] XP" and "[xp] XP" are added to the
identical-by-design list (a number and the unit name). The registration strings affected by the terms decision
are listed for review in the checkpoint but **not yet changed** in the build.

**Surfaced, not decided.**
1. **Path XP total** (`BETA_XP_SPEC.md` section 7): `04` lists it on the path; recommended Profile only for beta.
2. **"Terms of use" capitalisation in sentences** (checkpoint C3).
3. **Diagnostics simplification:** the approved `error_shown` event plus platform crash reports may make a custom
   error record unnecessary (`BETA_ANALYTICS_DIAGNOSTICS.md` B3).
4. **E2E impact:** the tab bar is now visible on the Learn screen; the Maestro flows were not run against it.

**Verification.** Newly run: pgTAP 243/243 in 7 files on the isolated stack, also after a from-zero `db reset`
there; `npm run check` (`tsc`, `eslint`, `jest` 571/571 in 35 suites); `bundle:check`. One test design error was
found and fixed during the session (an un-awaited `unmount()` that broke later screen tests). Not run: the E2E
matrix, any device. Historical only: the `DQ-AI-024` matrix at `1a7faa9`.

**Not done, and not claimed.** Part 11, gate C, content and legal reviews (the owner's and reviewers'). No `05`
status changed except `DQ-CAP-028` under `DQ-DEC-023`. Nothing pushed after `55d8155`.
