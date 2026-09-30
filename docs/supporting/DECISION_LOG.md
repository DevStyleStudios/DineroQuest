# DineroQuest Decision Log

**Purpose:** Permanent record of material, human-approved DineroQuest decisions. This log is authoritative only for an entry that is `APPROVED` and linked by its governing canonical document. It does not open the implementation gate.

## DQ-DEC-008 — Maestro for Android emulator end-to-end flows (PROPOSED)

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-008` |
| Date | 2026-09-30 |
| Status | **PROPOSED — PENDING OWNER APPROVAL.** Not authoritative until approved and linked from `11_TEST_STRATEGY.md`. |
| Decision owner | Hector Davila — Product Owner (approval pending) |
| Proposed by | Claude Code, `DQ-AI-013` (Slice 01 Step 6b), as the task instructed when no canonical authority names an E2E tool |
| Governing documents | `11_TEST_STRATEGY.md` section 14 open decision 1 ("Whether an end-to-end automated suite is used in addition to manual device QA"); `06_ARCHITECTURE.md` section 5 (`tests/e2e/`) |
| Scope | Development-only automated flows on an Android emulator: `tests/e2e/maestro/`, run by `scripts/e2e/android.mjs` (`npm run e2e:android`, `npm run e2e:android:matrix`). No application, schema, or release change. |
| Proposal | Use Maestro (CLI 2.11.0) to drive the Slice 01 flows through Expo Go on an Android emulator, selecting elements by test ID and accessibility label. Record the results as **emulator-verified, not physical-device-verified**. Evidence media stay in git-ignored `e2e-evidence/`; a committed markdown report (`docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md`) carries the manifest and results. |
| Alternatives considered | Detox and Appium were excluded by the task instruction. Maestro needs no native build, which fits the established Expo Go run path. |
| Consequences if approved | `11_TEST_STRATEGY.md` section 14 decision 1 would be answered "yes, as development evidence"; section 2.1 still applies, so emulator results never substitute for Device, Two-account, or Accessibility verification on physical hardware. Maestro's anonymous analytics are disabled in every run by environment variable; one `--version` call during installation ran before that setting was applied. Expo Go itself initialises Firebase Crashlytics; that is Expo Go's own telemetry, present on the existing run path. |
| Follow-up requirements | If approved: link this entry from `11_TEST_STRATEGY.md` section 14, and decide whether the authored-not-executed CI workflow (if any) is adopted. If rejected: delete `tests/e2e/maestro/`, `scripts/e2e/`, the two npm scripts, and the report. |

## DQ-DEC-007 — Bilingual-by-design public positioning

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-007` |
| Date | 2026-09-11 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `01_PRODUCT_CHARTER.md` §3–§5; `09_DESIGN_SYSTEM.md` §1; `COPY_DECK.md` header |
| Scope | Public product positioning and language parity of product, content, and design work. Documentation only; no capability, flow, screen, state, schema, or code change. |
| Decision | “DineroQuest is bilingual by design. Public-facing product and marketing language must describe the product as available in English and Spanish, without positioning either language as secondary. Product, content, and design work must support both languages from inception; Spanish may not be treated as a later translation layer.” |
| Alternatives considered | Retain the prior “Spanish-first” public positioning in the Charter and Design System. |
| Rationale | As stated in the decision text. No further rationale was supplied with the approval. |
| Consequences | Public-positioning wording in the governing documents changes from “Spanish-first” to “bilingual by design” / “built for English and Spanish.” The requirement that Spanish and English are complete, peer-quality experiences is unchanged, as are the localization, accessibility, bilingual-review, and content-review requirements (`DQ-CAP-002`, `DQ-CAP-003`, `DQ-CAP-038`, `09_DESIGN_SYSTEM.md` §5, `11_TEST_STRATEGY.md`). The Charter's primary-user definition (§3) and the Spanish default language selection in `DQ-CAP-001` are not changed by this decision. No capability status changes. |
| Documents changed | `01_PRODUCT_CHARTER.md` (v0.3), `09_DESIGN_SYSTEM.md` (v0.3), `COPY_DECK.md` (v0.2), this log, and `AI_EXECUTION_LOG.md`. |
| Follow-up requirements | “Spanish-first” product-position wording remains in `00_PROJECT_INDEX.md` §2, `02_MVP_SCOPE.md` §2–§3 and the `DQ-CAP-001` rationale, `03_USER_FLOWS.md` §9 closing statement and §10.1 assumption 1, `README.md`, and `CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md`. Reconciling those requires a separately authorized documentation change. |
| Supersedes / superseded by | Supersedes the “Spanish-first” public positioning previously stated in `01_PRODUCT_CHARTER.md` v0.2 and `09_DESIGN_SYSTEM.md` v0.2; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-11. |

## DQ-DEC-006 — Controlled Slice 01 implementation boundary and AI governance

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-006` |
| Date | 2026-09-10 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing documents | `00_PROJECT_INDEX.md`, `02_MVP_SCOPE.md`, `06_ARCHITECTURE.md`, `07_DATABASE_AND_PRIVACY.md`, `08_DATA_FRESHNESS_CONTRACT.md`, `11_TEST_STRATEGY.md`, `13_AI_OPERATING_GUIDE.md` |
| Scope | Controlled implementation — Slice 01 only |
| Decision | Initialize Git in the DineroQuest workspace. AI implementation uses a `slice-01/...` branch and may not push or merge to `main` without Hector's review. Every AI-assisted implementation commit includes `Assisted-by: Claude Code`; each session is recorded in `AI_EXECUTION_LOG.md`. |
| Slice boundary | The first wrong answer terminates that attempt; a retry starts a new attempt with one fresh allowance. No account-level allowance, refill operation, stored timezone, streak capability, XP schema/logic, analytics, sign-out surface, profile surface, or empty/fake units belongs in Slice 01. The development fixture is one bilingual Budgeting lesson only. |
| Approved implementation details | Registration uses `create_own_profile` RPC, not Auth display-name metadata. Navigation is one Learn experience with the tab bar hidden. `attempt-ended` and `reconcile` are approved routes. Reconciliation has no automatic support escalation. Exit/recovery, resumable attempts, global offline/session/error carriers, dark mode, non-color feedback, device-size safety, reduced motion, and an eight-character minimum password are required. Two-account QA uses two devices; a user-facing sign-out is not required in this slice. |
| Development-review boundary | Hector acts as the internal development-only financial-content and bilingual reviewer for the single Budgeting fixture. Consent records may use clearly labeled `DRAFT v0.1 — INTERNAL DEVELOPMENT ONLY` privacy/terms placeholders. No external tester, beta, or public release may rely on those placeholders. |
| Consequences | The implementation gate is OPEN only for controlled Slice 01 work. Verification, beta, production, legal review, public policy publication, and any capability-status promotion remain subject to their governing documents and human evidence requirements. |
| Alternatives considered | Direct work on `main`; retaining an XP schema; publishing six empty units; waiting for formal policy/reviewer before development implementation. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-10. |


## DQ-DEC-001 — Single-mistake, perfect-score lesson attempts

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-001` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.2–14.3 |
| Affected capability IDs | `DQ-CAP-026`, `DQ-CAP-030` |
| Affected flow IDs | `DQ-FLOW-010`–`DQ-FLOW-013` |
| Affected screen/state IDs | `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-012`, `DQ-SCR-014`, `DQ-SCR-015`; `DQ-STATE-156`–`DQ-STATE-161` |
| Decision | Each lesson attempt has one mistake allowance. The first incorrect answer ends that attempt immediately after respectful feedback and explanation. A new attempt starts with a fresh allowance of one. Completion requires every answer in that attempt to be correct. The rule is disclosed before a learner starts the lesson. |
| Alternatives considered | Multi-mistake perfect-score attempt; threshold completion with a multi-mistake allowance; defer the allowance. |
| Rationale | Preserves a clear mastery signal, prevents a learner from continuing in an attempt that cannot complete, and avoids coercive or punitive mechanics. |
| Consequences | The allowance is per attempt, server-authoritative, and resets only on a new attempt. A non-completing attempt is not a completion and earns no completion XP. Beta measurement must monitor repeat attempts and abandonment for frustration. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Test the immediate end/retry behavior; review beta evidence for repeated restarts. |
| Supersedes / superseded by | Supersedes unresolved mechanism record in `02_MVP_SCOPE.md` §14.2; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-002 — Refill deferred; immediate retry is recovery

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-002` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.2 |
| Affected capability IDs | `DQ-CAP-027` |
| Affected flow IDs | `DQ-FLOW-009`, `DQ-FLOW-011` |
| Affected screen/state IDs | `DQ-SCR-015`; `DQ-STATE-158`, `DQ-STATE-159` |
| Decision | `DQ-CAP-027` is reclassified `DEFERRED`. There is no refill pool, refill operation, timer, payment, advertisement, or review-to-refill mechanic. Starting a new attempt is the immediate, non-coercive recovery. |
| Alternatives considered | Free instant account-level refill; refill after review. |
| Rationale | A per-attempt allowance makes a separate refill mechanism unnecessary and avoids scope that does not improve learning validation. |
| Consequences | `restore_mistake_allowance` must not exist; `DQ-STATE-159` is not active; `DQ-SCR-015` communicates retry rather than refill. The capability ID is retained and never reused. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Reconsider only through the approved scope-change procedure and with user evidence. |
| Supersedes / superseded by | Supersedes unresolved mechanism record in `02_MVP_SCOPE.md` §14.2; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-003 — Minimum validation analytics

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-003` |
| Date | 2026-09-01 |
| Status | APPROVED — LEGAL REVIEW REQUIRED BEFORE BETA |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.5 |
| Affected capability IDs | `DQ-CAP-033`, `DQ-CAP-041`, `DQ-CAP-044` |
| Affected flow IDs | All flows emitting an approved event |
| Affected screen/state IDs | No new consent screen approved; `DQ-SCR-020`, policy/support surfaces |
| Decision | Approve exactly these first-party product events: `app_opened`, `registration_completed`, `onboarding_completed`, `lesson_started`, `question_answered`, `lesson_attempt_ended`, `explanation_viewed`, `error_shown`, and `support_submitted`. Retention is 13 months. No separate in-app analytics consent screen is approved; the practice must be disclosed in the privacy policy and store disclosures and reviewed by legal before beta. |
| Alternatives considered | Leaner start/end-only set; richer option-selection distribution. |
| Rationale | This is the minimum set that measures comprehension, completion, return, and critical product friction without recording content text or direct identity. |
| Consequences | Each event must use only the approved properties; no event may carry prompt, option, explanation, answer text, display name, email, IP-derived location, or advertising identifier. External beta remains blocked until legal review of the consent/disclosure position. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Required reviewer: `UNASSIGNED — HUMAN REQUIRED` legal/privacy reviewer before beta; verify final store disclosures against shipping behavior. |
| Supersedes / superseded by | Supersedes unresolved event-set record in `02_MVP_SCOPE.md` §14.5; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-004 — Server-evaluated local-day streaks without stored timezone

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-004` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.4 |
| Affected capability IDs | `DQ-CAP-028`, `DQ-CAP-045` |
| Affected flow IDs | `DQ-FLOW-008`, `DQ-FLOW-013`, `DQ-FLOW-016` |
| Affected screen/state IDs | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017`; `DQ-STATE-164`, `DQ-STATE-165`, `DQ-STATE-168` |
| Decision | On an eligible activity write, the client supplies its current IANA time-zone identifier. The trusted server evaluates and stores only the resulting local activity date and streak values; it does not store a time-zone preference. `DQ-CAP-045` is reclassified `DEFERRED`. |
| Alternatives considered | UTC day; stored learner time-zone preference; defer streaks. |
| Rationale | Learners receive a correct local-day streak without a persistent location-derived profile field or profile UI. |
| Consequences | The zone identifier is transient operational input, not profile data, and must be disclosed. The server time is authoritative; device clock changes cannot fabricate a day. No time-zone confirmation screen or setting is created. |
| Documents changed | `02`–`08`, `11`, `13`, and this log. |
| Follow-up requirements | Add negative tests for spoofed/invalid zones and date-boundary behavior; legal/privacy review of the disclosure inventory before beta. |
| Supersedes / superseded by | Supersedes unresolved day-boundary record in `02_MVP_SCOPE.md` §14.4; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |

## DQ-DEC-005 — Public-launch curriculum floor

| Field | Record |
| --- | --- |
| Decision ID | `DQ-DEC-005` |
| Date | 2026-09-01 |
| Status | APPROVED |
| Decision owner | Hector Davila — Product Owner |
| Governing document | `02_MVP_SCOPE.md` §14.1 |
| Affected capability IDs | `DQ-CAP-012`, `DQ-CAP-013`, `DQ-CAP-038` |
| Affected flow IDs | `DQ-FLOW-008`–`DQ-FLOW-013` |
| Affected screen/state IDs | Learning-path and lesson surfaces; unavailable-content states |
| Decision | Public launch requires nine complete lessons: two each in Budgeting, Credit, and Banking; one each in Taxes, Investing, and Remittances. Every lesson must be complete in Spanish and English, active, financially reviewed, and meet beta-quality requirements. |
| Alternatives considered | One lesson per unit; multiple lessons in every unit; smaller/deeper pathway. |
| Rationale | Retains the six-subject foundation while making the highest-leverage practical subjects materially deeper without delaying public validation for decorative breadth. |
| Consequences | The six-lesson beta floor remains unchanged. Public launch cannot proceed with fewer than the nine approved lessons or with incomplete bilingual/review status. |
| Documents changed | `02`, `05`, `11`, `12` when created, and this log. |
| Follow-up requirements | Content owner and reviewer assignment; curriculum inventory and evidence before launch. |
| Supersedes / superseded by | Supersedes unresolved public-launch curriculum floor in `02_MVP_SCOPE.md` §14.1; not superseded. |
| Approval record | Hector Davila, explicit approval in this project session, 2026-09-01. |
