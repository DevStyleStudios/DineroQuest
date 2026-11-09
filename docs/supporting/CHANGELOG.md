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
- Slice 01 Step 4 — seed the single reviewed bilingual lesson. The single seeded lesson,
  `budgeting-101`, remains the only lesson and is delivered only through `supabase/seed.sql`.
  It was revised to `content_version` 2 (lesson and all three questions): correct answers no
  longer all sit at option index 0; the 50/30/20 guideline is stated against after-tax income;
  the credit-card consequence is qualified; a few English institutional terms (`lease`,
  `take-home pay`, `balance`, `interest`) appear in the Spanish explanations. Question
  identifiers are now fixed, so `supabase db reset` reproduces the lesson row for row (two
  consecutive resets produced the same content fingerprint, `6b6f468e974f5e58a9b375113bb94d04`).
  A fourth pgTAP suite, `04_seed_lesson.test.sql` (48 assertions), asserts on the shipped lesson:
  structure, bilingual completeness, version relationships, learner-safe reads for `anon` and
  `authenticated`, answer-key protection, a perfect completion and a terminal first-wrong attempt
  driven by the real content, and exclusion once the lesson or its unit is withdrawn. No
  migration, schema, RLS policy, RPC, or application code changed; `app/(tabs)/learn.tsx` is
  still the Step 3 placeholder.
- **Step 4 review status.** The lesson was drafted and revised by Claude Code from no external
  source. Hector Davila approved `content_version` 2 on 2026-09-29 01:13 (local time) as the
  internal development-only financial-content and bilingual reviewer named by `DQ-DEC-006`,
  against content fingerprint `6b6f468e974f5e58a9b375113bb94d04`; the record is in the
  `supabase/seed.sql` header. External financial-content and bilingual review (`OA-004`) has not
  been performed and is required before any beta build. No capability status changed.
- Housekeeping (`29257ee`) — the two changes left uncommitted by the `DQ-AI-007` environment
  session: `.gitignore` now ignores the Expo-generated `expo-env.d.ts`, and the repository-boundary
  test asserts that `.env` is not tracked by git rather than that it is absent from disk.
- Slice 01 Step 5 — the learning path and the lesson loop. `DQ-SCR-009` replaces the Step 3
  placeholder: published units and lessons with the learner's own server-recorded progress,
  completed / next step / available / unavailable stated in text as well as shape, first-time,
  all-complete, empty, stale, offline read-only, and refresh states, and a single virtualized list
  as the scroll owner. The lesson routes (`app/lesson/[id]/…`, behind the same protected guard as
  the tabs) implement `DQ-SCR-010` start with the perfect-score rule stated up front, `DQ-SCR-011`
  selection with a separate deliberate "Check answer", `DQ-SCR-012` server feedback and
  explanation, `DQ-SCR-013` exit confirmation after meaningful interaction, `DQ-SCR-014`
  completion rendered from the server's reply, `DQ-SCR-015` attempt ended on the first incorrect
  answer with an immediate retry that is a new attempt, and `DQ-SCR-016` completion
  reconciliation. Every correctness, attempt-ended, final-question, and completion fact comes from
  the server; the client never receives a correct option. Unknown write outcomes are recorded as an
  attempt/idempotency reference only, resolved by `get_attempt_status` on the spot and again on
  launch, foreground return, reconnection, and lesson open, and never re-sent blindly. A service
  layer (`src/services/lessons.ts`) validates every RPC reply and maps a lost write reply to
  `TIMEOUT_OUTCOME_UNKNOWN`, because postgrest-js reports a dead transport as a value, not a throw.
  27 bilingual Copy Deck entries were proposed for states the deck did not cover, pending owner
  approval, and the two development-only placeholder strings were removed. No migration, schema,
  RLS policy, RPC, seed, or lesson content changed.
- **Nothing in Step 5 is verified.** 151 automated tests pass (62 new), `supabase test db` still
  passes 155/155, and a 28-check local script exercised the real service layer and controller
  against the local stack with two accounts. None of that is device, two-account, accessibility,
  localization, content-review, or privacy-review evidence. No capability status changed.
- Registration reliability fix (`DQ-AI-010`) — a profile or consent write that reached the
  server and lost only its reply was reported as a definite failure, because postgrest-js
  returns a dead transport as an error value and the Step 3 services mapped it as a known
  server error. Those writes now report an unknown outcome (`DQ-STATE-072`), and
  registration reconciliation reads the profile and consent records first and writes only
  what they prove missing (`missingPolicyAcceptances`). A regression suite reproduces the
  defect (5/6 failing before the fix, 6/6 passing after). No migration, RLS, or Auth
  metadata change. A related `signUp` misclassification in auth-js was found and reported
  for an owner decision, not changed. The owner's informal "Step 5 appeared fine" iPhone
  observation is recorded as informal only; no capability status changed.
- Uncertain account creation (`DQ-AI-011`) — when the account-creation reply is lost, registration
  no longer reports a definite failure or claims "Your account was created". It reconciles as
  `DQ-FLOW-004` specifies: a session read, then a sign-in check with the details still in the form,
  which creates nothing. Signed in → registration finishes; no account those details open → a
  neutral message and a new submission is allowed; anything else → still checking. `signUp` is never
  repeated automatically. New copy pending owner approval. No capability status changed.
- Product Owner copy decisions (`DQ-AI-011`, Copy Deck v0.5): all-lessons-complete, first-lesson,
  and zero-correct wording as decided; completion-not-recorded no longer says "Nothing changed",
  and says answers are still saved only when the server has confirmed it; the offline path says a
  connection is needed to start a lesson; a changed lesson says the attempt cannot continue (and
  its start control is disabled); singular/plural minutes and questions in both languages;
  `DQ-SCR-012` incorrect feedback and the `DQ-SCR-015` title no longer say "Close" or "pause"; the
  unused `Cancel` string was removed. Not bilingual or specialist review (`OA-004` outstanding).
- Slice 01 Step 6 (`DQ-AI-012`) — state and accessibility treatments for `DQ-SCR-001`–`006`,
  `009`–`016`, and `026`, after an audit recorded as a coverage matrix in `AI_EXECUTION_LOG.md`.
  Shared components: loading is stated in text, marked busy, and announced once; screen-reader focus
  moves to new content (the next question after **Continue**, a loaded lesson, the path, the
  attempt-ended and completion titles, the exit dialog's title); every failing form field is
  announced in reading order with focus to the first; a disabled control's reason is visible, not
  only spoken; the exit dialog and error boundary scroll at the largest text; and at the largest
  sizes fixed header and footer join the scroll content instead of squeezing it (flagged as a design
  deviation pending approval). Reduced motion now applies to every navigator, and the navigator's
  background follows the dark-mode tokens. The learning path states reconnection while the
  pending-result check and re-read run (`DQ-STATE-109`) and says whether a refresh changed anything
  (`117`–`119`); the reconciliation surface states that it is offline; a lesson opened offline
  shows `DQ-STATE-108`. Error, status, and destructive-label text moved to `color.text.primary`
  because the error token is under 4.5:1 as light-mode body text. An automated contrast check
  covers every used token pair in both appearances; white on `color.action.primary` (4.05:1, every
  primary button) and three boundary pairs are under AA and recorded for the owner, not changed.
  Three Copy Deck entries proposed (v0.6), pending approval. `DEVICE_QA_CHECKLIST.md` and
  `TWO_ACCOUNT_QA_CHECKLIST.md` are now step-by-step scripts with blank result columns. No
  migration, schema, RLS, RPC, seed, lesson content, or token changed.
- **Nothing in Step 6 is verified on a device.** `jest` 326/326 (141 new), `bundle:check` pass,
  `supabase test db` 155/155 without a reset. None of that is device, screen-reader, localization,
  two-account, or specialist evidence. No capability status changed; Step 7 was not begun.
- Slice 01 Step 6b (`DQ-AI-013`) — automated Android emulator E2E with Maestro, proposed as
  `DQ-DEC-008` (pending owner approval). `tests/e2e/maestro/` holds nine flows (onboarding and
  language, registration, sign-in restoration, perfect completion and restart, first wrong answer
  and retry, exit confirmation, offline, an induced uncertain outcome, two accounts) and a
  16-screen accessibility tour; `npm run e2e:android` and `npm run e2e:android:matrix` run them
  under Spanish, English, largest text, dark mode, reduced motion, and dark + largest + Spanish,
  check touch targets, labels, language, clipping, and non-colour results from the view hierarchy,
  cross-check the database, and delete their scratch accounts. The final run passed 38 of 38 flow
  runs and 96 of 96 tour screens (`docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md`). Two app
  defects the flows found were fixed with regression tests: "Try again" after an ended attempt
  returned to the lesson start instead of the new attempt (`d3ce126`), and text fields had a 46 dp
  touch target (`6b65a67`). Emulator results fill the **Android emulator (automated)** columns of
  the device and two-account checklists.
- **Emulator-verified, not physical-device-verified.** None of this is Device, Two-account,
  Accessibility, or Localization evidence (`11_TEST_STRATEGY.md` section 2.1). `jest` 329/329,
  `bundle:check` pass, `supabase test db` 155/155 without a reset. No capability status changed.
- Product Owner decisions of 2026-09-30 applied before Step 7 (`DQ-AI-014`). `DQ-DEC-008` (Maestro
  for emulator E2E) approved and linked from `11_TEST_STRATEGY.md`; no CI job. `DQ-DEC-009` darkens
  three light-appearance tokens to meet WCAG 2.2 AA (`09_DESIGN_SYSTEM.md` v0.4): primary green
  `#1E8F67` → `#0E8760` (white label 4.05 → 4.51:1), default boundary `#E5E0D8` → `#948F88`
  (1.23–1.31 → 3.00–3.21:1), uncertain-status boundary `#EAB308` → `#BC8600` (1.79–1.92 →
  3.00–3.21:1); the contrast suite now enforces them, and only the dark default boundary remains
  recorded for a decision. `DQ-DEC-010` approves the largest-text chrome deviation; `DQ-DEC-011`
  accepts the uncertain account-creation recovery. Copy Deck v0.7: `DQ-STATE-109`/`117`/`118`
  approved, ² entries confirmed, and `DQ-SCR-015` no longer repeats "start again" when zero
  answers were correct. `CLAUDE.md` now authorizes Step 7 device-QA support.
- The E2E runner now checks the rendered light colours on every tour screen and the uncertain
  status, and keeps Maestro's temporary APK copies on the project drive: they had leaked 32.7 GB
  into the Windows temp folder and filled C:. Final E2E at `249b685`: every flow and tour passed
  outside one Spanish-baseline flow blocked by a development error toast; the Spanish baseline
  rerun passed 9/9 and 16/16 (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-014.md`).
- **Emulator-verified, not physical-device-verified.** `jest` 338/338, `bundle:check` pass,
  `supabase test db` 155/155 without a reset. No capability status changed; Step 7 not begun.
- Slice 01 Step 7 (`DQ-AI-015`), under `DQ-DEC-012` (Duolingo as the interaction benchmark;
  governance conflicts surfaced rather than overridden). `DUOLINGO_PARITY_GAP_ANALYSIS.md`
  compares 26 flow areas. Implemented: a ✕ exit at the top left and a progress bar on the
  question; options locked once checked, with the chosen one marked ✓ or ✗; a fixed result panel
  with **Continuar**, with the explanation scrolling into view under the options; a short entrance
  motion (none under reduced motion); success and warning haptics (`expo-haptics`) as a
  supplement; the quit dialog leads with **Seguir en la lección**. Awaiting the owner: an
  anonymous first lesson, a lesson-start popover, the correct answer after a mistake, the
  one-mistake attempt, sounds, and the investigated observations (dark border, success green, two
  copy items, a divider token, the duplicate `/signup`, the React warning).
- **Emulator-verified, not physical-device-verified.** `jest` 361/361, `bundle:check` pass,
  `supabase test db` 155/155 without a reset; E2E: every flow and tour screen passed at
  `53cc818`/`7c10686` (`E2E_ANDROID_EMULATOR_REPORT_DQ-AI-015.md`). No capability status changed;
  no device result recorded.
