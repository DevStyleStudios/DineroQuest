```text
Document: 11_TEST_STRATEGY.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.4
Last updated: 2026-10-01
Governing index: 00_PROJECT_INDEX.md
Governed by:
- 02_MVP_SCOPE.md
- 03_USER_FLOWS.md
- 04_SCREEN_STATE_MATRIX.md
- 05_FEATURE_LEDGER.md
- 06_ARCHITECTURE.md
- 07_DATABASE_AND_PRIVACY.md
- 08_DATA_FRESHNESS_CONTRACT.md
Implementation gate: OPEN (controlled Slice 01 only)
```

## Controlled Slice 01 interpretation — 2026-09-10

Tests must cover the approved single-lesson Budgeting slice, terminal first-wrong behavior, no-XP/no-refill boundary, account-bound cache clearing, create-own-profile flow, and the approved global carriers. Automated results are evidence only for the suites actually run. Device, two-device/two-account, accessibility, localization, content, privacy, beta, and release claims still require their defined human evidence.

## Energy — `DQ-DEC-015`, 2026-10-01

"Terminal first-wrong behavior" and "no-refill boundary" above are superseded by energy. Required coverage, in addition to sections 4–8:

| Level | Cases |
| --- | --- |
| Database (pgTAP) | Refill arithmetic at its boundaries through the private function that takes the time as a parameter — under 30 minutes, exactly 30, a carried remainder, 12.5 hours from empty, the cap at 25, a clock earlier than the last settlement; cost 1 and 2; never below 0 (a wrong answer with 1 left is recorded); the gate on start, resume, and submit, recording nothing; a repeat of a recorded round spends nothing, at 0 included; completion at 0; refill lifting the gate; the re-ask queue and its rounds; completion only when every question is answered correctly; `learner_energy` RLS (own rows only; no client write); no client role can use the `private` schema; another learner's energy unreadable. |
| Unit | The reducer follows the server's `next` item and computes no balance, refill, or queue; the selection survives a refusal at 0; the countdown is computed from the server's time with device-clock skew and never reads 0 while a unit is due; energy copy wording. |
| Integration | Wrong answer → continue → missed question returns → completion in one attempt; refusal at 0 at start and at submit; finishing at 0; a lost reply for a re-asked question resolving by its round; following the server when its queue moved on; an attempt ended under the superseded rule returning to the lesson start. |
| Screen | Meter and its label; out-of-energy notice with the minutes, announced once; start and check unavailable with the reason; refilled notice; re-ask marker; unknown energy showing nothing. |
| E2E (emulator) | A wrong answer continues the lesson; re-ask then completion (database cross-check: one attempt, no duplicate `(attempt, question, round)`); out of energy on the path and lesson start with start refused, then energy back by server time and start working — the runner sets a scratch account's balance by SQL, the only write it makes. |
| Device | `DEVICE_QA_CHECKLIST.md` energy steps: the feel of the block and the countdown, screen readers on the notice and the re-ask marker. |

# 1. Purpose and authority

This document defines what testing DineroQuest requires, what counts as evidence, and what "verified" means.

It governs:

- test levels and what each can and cannot prove;
- the required test cases per capability;
- database, row-level-security, and privacy verification;
- device, two-account, and accessibility QA;
- the device and configuration matrix;
- the regression suite and the beta smoke test;
- defect severity and gate behavior; and
- the definition of done.

`05_FEATURE_LEDGER.md` records *whether* a capability is verified. This document defines *how* it becomes verified and what proof is required. The ledger is the status; this is the standard.

## 1.1 The problem this document solves

The recurring failure in this project's history is completion claimed without evidence: a roadmap item whose date passed, a design frame mistaken for behavior, a migration that ran once, a screenshot offered as proof of accessibility. `00_PROJECT_INDEX.md` section 5 already prohibits each of those inferences. This document supplies the alternative — a specific, reproducible thing to do instead.

A capability is not verified because someone believes it works. It is verified because a named person ran a named procedure against a named build and recorded the result.

---

# 2. What each test level proves

| Level | Proves | Cannot prove | Runs |
| --- | --- | --- | --- |
| `Unit` | Isolated logic behaves as specified | Anything about integration, device, or the learner's experience | Every commit, in CI |
| `Integration` | The client and the authoritative system interact correctly | Device, accessibility, or localization behavior | Every commit, in CI |
| `Database` | Schema, constraints, and controlled operations behave correctly from a clean state | That the client uses them correctly | Every commit touching `supabase/`, in CI |
| `RLS` | Unauthorized access is denied, proven by negative tests | Anything about the client | Every commit touching `supabase/`, in CI |
| `Device` | Behavior on a physical iOS and Android device | Behavior on untested devices or OS versions | Before each beta promotion |
| `Two-account` | No cross-account exposure, using two real accounts on two devices | Behavior beyond the tested states | Before each beta promotion |
| `Accessibility` | Screen-reader, text-scaling, motion, and contrast behavior on physical devices | Whether the learner understood anything | Before each beta promotion |
| `Localization` | Complete, coherent Spanish and English behavior | Financial accuracy of the content | Before each beta promotion |
| `Content review` | Financial accuracy, tone, and qualification, by a named human | Technical correctness | Before any lesson enters a build |
| `Privacy review` | Collected fields, retention, and disclosures match policy | Enforcement, which requires `RLS` | Before beta and before launch |
| `Manual` | A scripted human procedure produced a recorded result | Repeatability without the script | Per its schedule |
| `Release` | Store, environment, and operational configuration | Product behavior | Before each submission |

## 2.1 What a simulator cannot do

Simulator and emulator runs are useful for development and prove nothing for the record. Any `Device`, `Two-account`, or `Accessibility` verification type requires physical hardware. VoiceOver and TalkBack behave differently on real devices; so do keyboard insets, safe areas, text scaling, and reduced motion. A simulator screenshot is not accessibility evidence.

---

# 3. Evidence

## 3.1 Required record

An evidence record missing any field is not evidence.

```text
Capability ID
Acceptance criterion reference
Verification type
Commit SHA
Build identifier and EAS profile
Environment (development / preview / production)
Platform and OS version
Physical device model, where the type requires a device
Account state (new / existing / two-account / deleted)
Language (Spanish / English / both)
Date
Result (pass / fail / blocked / not run)
Recorded by (named human)
```

## 3.2 Interpretation rules

1. Evidence proves only what was tested, at the recorded commit, build, environment, device, account state, language, and date.
2. Evidence does not carry forward through a change that touches the capability or any capability it depends on.
3. A migration that executed once proves execution, not reproducibility, not rollback safety, and not RLS correctness.
4. A screenshot proves a rendering at one moment. It proves nothing about accessibility, privacy, synchronization, or error handling.
5. A passing CI run proves the automated suite passed. It does not prove device or accessibility behavior.
6. An AI-generated report is not evidence. It may point to evidence. **No AI system may record a verification result or promote a capability in the ledger.**
7. Device verification is never claimed without device evidence. This rule exists because claiming it is easy and checking it is not.

---

# 4. Automated test requirements

## 4.1 Unit

Required coverage:

| Area | Cases |
| --- | --- |
| Error taxonomy | Every `AppErrorCode` maps to exactly one screen state per `06_ARCHITECTURE.md` section 10.2; `outcomeKnown: false` never yields a retry affordance |
| Lesson reducer | Selection, change of selection, submit-disabled with no selection, submitting, submitted, failed, unknown; the reducer contains no correctness, XP, completion, or allowance computation |
| Cache keys | Every account-bound key includes `userId`; every localized key includes language and content version |
| Validation schemas | Display name bounds, email shape, password rules, support-message bounds, each producing a specific localized message key |
| Language resolution | Preference precedence, fallback prohibition, no mechanical translation path |
| Freshness windows | Stale determination against the section 6 table of `08_DATA_FRESHNESS_CONTRACT.md` |

Prohibited: a unit test that asserts a computation the client must not perform. If such a test exists, the production code is wrong, not the test.

## 4.2 Integration

| Flow | Cases |
| --- | --- |
| Registration | Success; duplicate email; validation failure; consent missing; duplicate submission producing one account; account created with session failure |
| Sign-in | Success; invalid credentials; rate limited; server unavailable distinguished from unauthenticated; protected-destination restoration |
| Session | Expiry mid-flow; corrupted session cleared without data loss; wrong-account local state cleared before render |
| Lesson start | Success; unpublished; not found; content-version mismatch; existing incomplete attempt resumed; missing translation |
| Answer submission | Correct; incorrect; repeat submission of the same question and round returning the stored result; stale question; version mismatch; refused at 0 energy; a question other than the server's next item |
| Completion | Threshold met; threshold not met; repeat with the same idempotency key returning the original result; uncertain outcome then reconciliation |
| Reconciliation | `get_attempt_status` resolving to accepted, not accepted, and unresolvable |
| Profile | Update success; validation failure; unsaved-changes prompt; language change re-resolving content |
| Deletion | Success; reauthentication failure; uncertain outcome not repeated |
| Freshness | Every row of the section 7 invalidation map in `08_DATA_FRESHNESS_CONTRACT.md` |

## 4.3 Database and RLS

`07_DATABASE_AND_PRIVACY.md` section 6.3 lists twenty negative tests. **All twenty are mandatory** and must fail to take effect. They are the evidence base for `DQ-CAP-032` and `DQ-CAP-034`, and neither capability may leave `IMPLEMENTED — UNVERIFIED` without them.

Additional required database tests:

1. Every migration applies from a clean database in order without error.
2. The resulting schema matches expected assertions — tables, columns, types, constraints, indexes.
3. Row-level security is enabled on every learner-data table, and no permissive default policy exists.
4. Seed data applies without violating any constraint.
5. Every controlled operation is `SECURITY DEFINER` with a pinned search path.
6. `get_lesson_content` never returns `correct_option_index`, asserted on the returned column set rather than on a sample row.
7. Every idempotency constraint in section 7.3 exists and is unique.
8. Cascading deletion from `profiles` removes every dependent row, and leaves other accounts untouched.

## 4.4 Static checks

Blocking on every pull request: TypeScript with no errors and no new suppression; lint including the rule forbidding the Supabase client outside `src/services/`; secret scanning; a successful build.

---

# 5. Manual test suites

## 5.1 Device QA — `docs/supporting/DEVICE_QA_CHECKLIST.md`

Run on one physical iOS device and one physical Android device before each beta promotion. Every item is run in Spanish and in English.

| Group | Checks |
| --- | --- |
| Lifecycle | Cold start; background and return mid-lesson; process kill mid-attempt; relaunch; rotation on every surface without crash |
| Network | Airplane mode at rest, mid-lesson, and mid-submission; slow network; reconnection and reconciliation |
| Keyboard | Focused field, its label, its error, and the primary action all visible on every form surface |
| Safe area | No interactive control under the notch, home indicator, gesture bar, keyboard, or tab bar |
| Navigation | Android hardware back matching the visible back control on every surface; deep link to a protected route redirecting through authentication |
| Loading and error | Every error state reachable and distinguishable; no raw diagnostic text visible |
| Completion | Full loop from path to completion and back, with the path reflecting the completion |
| Interruption | Incoming call or notification mid-submission; the outcome is never misreported |

## 5.2 Two-account QA — `docs/supporting/TWO_ACCOUNT_QA_CHECKLIST.md`

Run with two real accounts on two physical devices before each beta promotion.

| Check | Expected |
| --- | --- |
| Account A's progress after Account B completes a lesson | Unchanged |
| Sign out A, sign in B on the same device | No residue of A anywhere, including the accessibility tree |
| Rapid A → B → A switching | No frame of the wrong account's data at any point |
| A's display name anywhere in B's experience | Never appears |
| Delete A; then use B | B entirely unaffected |
| Delete A; relaunch A's device | `DQ-STATE-131`, no retained private data |
| A and B complete the same lesson simultaneously | Two independent completions, no interference |
| A offline with cached data; sign in as B | Nothing from A is displayed |
| Same account on two devices, complete on one | The other converges on refresh, per `08_DATA_FRESHNESS_CONTRACT.md` section 11 |

## 5.3 Accessibility QA

Run on physical devices, in both languages, before each beta promotion.

| Check | Standard |
| --- | --- |
| VoiceOver full loop | Register, sign in, path, lesson, answer, feedback, completion, profile, sign out — all completable |
| TalkBack full loop | Same |
| Control labels | Every interactive control labelled and localized; no unlabelled icon |
| Focus order | Logical on every surface; no trap; modals receive focus on their title or destructive warning |
| Announcements | Answer result, completion, errors, and destructive confirmations announced |
| Text scaling | Largest supported size with nothing clipped, hidden, or unreachable |
| Non-color meaning | Every result, error, and status readable with color removed |
| Reduced motion | Honoured; no animation gates navigation |
| Contrast | WCAG 2.2 AA in light and dark appearance |
| Targets | At least 48×48 points effective |

## 5.4 Content review

Before any lesson enters a build: financial accuracy reviewed by a named human; bilingual naturalness reviewed by a named Spanish-first reviewer; state, institution, household, and tax-status variation disclosed; no individualized advice; no accreditation, outcome, or credit-improvement claims; terminology consistent with the approved list. The reviewer, date, and lesson content version are recorded.

## 5.5 Privacy review

Before beta and before launch: the collected field set matches `07_DATABASE_AND_PRIVACY.md` section 13; no `PROHIBITED`-class field exists in any table, log, analytics event, or support record; retention periods are implemented; deletion behavior is verified end to end; store disclosures match the field inventory.

---

# 6. Device and configuration matrix

| Axis | Required |
| --- | --- |
| Platforms | iOS and Android, physical devices |
| iOS versions | Current major and one prior |
| Android versions | Current major and two prior |
| Screen sizes | One small phone, one standard phone, one large phone |
| Languages | Spanish and English, every manual suite |
| Text size | Default and largest supported |
| Appearance | Light and dark |
| Motion | Default and reduced |
| Screen reader | VoiceOver and TalkBack |
| Network | Online, offline, and degraded |
| Account state | New, existing with progress, two-account, deleted |

The full cross-product is not run every time. Section 7 defines which subset runs when.

---

# 7. Test cadence

| Suite | When |
| --- | --- |
| Unit, integration, database, RLS, static | Every pull request; blocking |
| Full automated suite | Every merge to `main` |
| Device QA | Before each beta promotion |
| Two-account QA | Before each beta promotion |
| Accessibility QA | Before each beta promotion; and whenever a surface changes |
| Content review | Before any lesson enters a build |
| Privacy review | Before beta; before launch; and whenever a collected field changes |
| Regression suite | Before each beta promotion and each release candidate |
| Beta smoke test | On every build handed to a tester |
| Release verification | Before each store submission |

---

# 8. Regression suite

Run before every beta promotion and every release candidate. Any failure blocks the promotion.

1. Register a new account, reach the path, complete a lesson, see the completion reflected.
2. Sign out, sign back in, confirm progress persisted.
3. Force-kill mid-attempt, relaunch, confirm the attempt state is accurate.
3a. Answer a question incorrectly, confirm the lesson continues and the question returns; run out of energy, confirm nothing can be answered and the time to the next unit is shown; confirm energy returns on its own (`DQ-DEC-015`).
4. Interrupt a completion submission, confirm exactly one completion and one XP award.
5. Retry a completion, confirm the original result is returned.
6. Go offline on the path, confirm read-only and labelled; confirm lesson start is blocked.
7. Reconnect, confirm reconciliation runs before writes are re-enabled.
8. Change language, confirm no mixed-language surface and no lost progress.
9. Complete the loop under VoiceOver; repeat under TalkBack.
10. Complete the loop at the largest supported text size.
11. Two-account isolation spot check.
12. Delete an account; confirm removal and confirm a second account is unaffected.
13. Expire a session mid-flow; confirm private content is removed before the sign-in prompt.
14. Confirm no raw diagnostic text is reachable in any error state.

Every item runs in both languages unless it is language-specific.

---

# 9. Beta smoke test

Run on every build before it reaches a tester. Fifteen minutes, both languages.

1. Install clean; launch; language selection appears.
2. Complete onboarding; policy links open.
3. Register; account created; path reached.
4. Path shows six units and a recommended next lesson.
5. Start a lesson; content loads in the selected language.
6. Answer correctly; feedback and explanation appear.
7. Answer incorrectly; feedback is respectful and explains.
8. Reach the end; the completion result is correct per the threshold rule.
9. Return to the path; the result is reflected.
10. Open the profile; XP and progress are correct.
11. Change language; content re-resolves coherently.
12. Sign out and back in; progress persists.
13. Open privacy, terms, and support links.
14. Submit a support request.
15. Confirm the build reports the expected environment and version.

Any failure blocks distribution.

---

# 10. Defect severity and gates

| Severity | Definition | Gate |
| --- | --- | --- |
| `P0` | Cross-account data exposure; progress loss; duplicate reward or completion; account deletion failing or deleting the wrong data; the core loop unusable; materially misleading financial content; a crash on a core path | Blocks beta and launch. No exceptions. |
| `P1` | A Beta Required or Launch Required capability unusable; the core loop unusable with a screen reader or at the largest text size; a missing or incorrect error state; a privacy disclosure mismatch; an unrecoverable uncertain outcome | Blocks the gate it belongs to |
| `P2` | Cosmetic, minor copy, or a non-blocking inconvenience with a workaround | May ship with a recorded human decision |

Rules:

1. No P0 or P1 may be open at beta entry or at launch, per `02_MVP_SCOPE.md` sections 9 and 10.
2. An accepted P2 is documented with its rationale and its approver.
3. A defect in a `BLOCKED` capability is recorded but does not gate, because the capability may not be implemented.
4. Severity is assigned by impact on the learner, not by effort to fix.
5. A defect that causes an incorrect validation signal — a completion recorded that should not have been, or vice versa — is P0 regardless of how rarely it occurs. The beta's purpose is measurement.

---

# 11. Definition of verified

A capability is `VERIFIED COMPLETE` when, and only when, all of the following hold.

1. Every acceptance criterion in `05_FEATURE_LEDGER.md` has a complete evidence record.
2. Every verification type listed for the capability has been executed.
3. Evidence is recorded against the current commit, and no subsequent change has touched the capability or its dependencies.
4. Every screen state assigned to its surfaces in `04_SCREEN_STATE_MATRIX.md` has a reproducible trigger and a recorded result.
5. Where the capability handles protected state, the relevant negative tests pass.
6. Where the capability is learner-facing, it has been verified in complete Spanish and complete English.
7. Where the capability is reachable on a device, it has been verified on physical iOS and Android hardware.
8. No P0 or P1 defect is open against it.
9. A named human recorded the verification.

Falling short of any of these leaves the capability at `IMPLEMENTED — UNVERIFIED`. That status is not a formality — it is the honest description of code that exists and has not been proven.

## 11.1 Definition of done for a change

A change is done when: the code is merged; automated tests covering it pass; any schema change has a migration verified from clean; the affected capability's ledger entry is updated; evidence is recorded for any criterion the change satisfies; affected canonical documents are updated in the same pull request; and no P0 or P1 was introduced.

## 11.2 Completion standard for user-facing interaction work (`DQ-DEC-017`, `DQ-DEC-018` D12)

A user-facing feature or interaction change is **not complete solely because automated tests pass**. It is complete only when it passes all three:

| Gate | Meaning | Evidence |
| --- | --- | --- |
| **A. Functional correctness** | It does what its flows, states, and acceptance criteria say, with no regression | The automated suites in section 4, and the E2E matrix where the change is reachable |
| **B. Real-device QA** | It works on a physical device in the conditions of section 6 — languages, text sizes, appearances, Reduce Motion, screen readers where applicable | The device checklist steps for the change, run by a person, recorded per section 3.1 |
| **C. Experiential QA** | It feels as intended: state changes are unmistakable, feedback is immediate, and the interaction meets the owner's quality bar | The Product Owner's ratings against the targets set for the change, recorded in the owner's words |

Claude Code produces A and prepares B and C; it never records B or C itself (section 3.2 rule 6). A failed C is a defect in the change, not a matter of taste to be argued away: it is recorded and the change returns to work.

---

# 12. Testability requirements on the product

Testing obligations that constrain implementation:

1. Every screen state must have a reproducible trigger. A state that cannot be triggered on demand is a specification defect, not a QA gap.
2. Error states must be inducible in development without corrupting data.
3. Network conditions — offline, slow, timeout, lost response — must be simulable.
4. Test accounts must be creatable and deletable per environment without touching production.
5. Two test accounts, one Spanish and one English, exist per environment and are never reused across environments.
6. Content versions must be settable in development to exercise mismatch handling.
7. Builds must report their environment, version, and commit so evidence can name them.
8. No test hook may exist in a production build that could alter authoritative state.

---

# 13. Supporting documents this strategy requires

| Document | Purpose | Required before |
| --- | --- | --- |
| `docs/supporting/DEVICE_QA_CHECKLIST.md` | The section 5.1 procedure | First device verification; beta |
| `docs/supporting/TWO_ACCOUNT_QA_CHECKLIST.md` | The section 5.2 procedure | First multi-account verification; beta |
| `docs/supporting/BETA_TEST_PLAN.md` | Cohort, recruitment, scenarios, feedback, promotion, exit criteria | External beta |
| `docs/supporting/METRICS_QUERIES.sql` | Reviewed queries for beta metrics | Beta evaluation |
| `docs/supporting/MIGRATION_LEDGER.md` | Migration execution and verification evidence | First migration |

None currently exists.

---

# 14. Open decisions

| # | Decision | Effect until resolved | Governing document |
| --- | --- | --- | --- |
| 1 | Whether an end-to-end automated suite is used in addition to manual device QA | **Resolved 2026-09-30 by `DQ-DEC-008` (APPROVED):** yes, as development evidence. Maestro drives Expo Go on an Android emulator (`tests/e2e/maestro/`, `npm run e2e:android`). Results are recorded as emulator-verified and never substitute for Device, Two-account, or Accessibility verification on physical hardware (section 2.1). The suite runs locally; it is not a CI job. | `DECISION_LOG.md` `DQ-DEC-008` |
| 2 | Coverage thresholds, if any, and whether they gate CI | No threshold is defined; coverage is not currently a gate | This document, on approval |
| 3 | The exact device models in the section 6 matrix | The matrix names classes, not models | `12_RELEASE_AND_OPERATIONS.md` |
| 4 | Who performs content review and bilingual review | Section 5.4 requires a named human; none is named | Owner action |
| 5 | Whether a legal reviewer signs the privacy review | Section 5.5 requires the review; the reviewer is unnamed | Owner action |
| 6 | Test cases for the mistake allowance, refill, streak, and analytics | Cannot be written; the capabilities are `BLOCKED` | `02_MVP_SCOPE.md` sections 14.2, 14.4, 14.5 |

---

# 15. Assumptions

1. Two physical devices, one iOS and one Android, are available for every beta promotion.
2. A named human is available to run the manual suites; they are not automatable within MVP scope.
3. A bilingual reviewer is available for content review.
4. CI can run a Postgres instance for database and RLS tests.
5. Beta testers can install builds through TestFlight and Google Play testing tracks.

Each assumption must be confirmed or corrected before approval.

---

# 16. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL`.
2. `00_PROJECT_INDEX.md` must be updated to register its authority and to narrow the Foundation's temporary authority over testing and definition of done.
3. The supporting checklists in section 13 must be created before the verification they govern.
4. The open decisions in section 14 must be resolved before the testing they govern is performed.
5. Approval does not open the implementation gate.
6. Application implementation remains prohibited until a human explicitly updates `00_PROJECT_INDEX.md` to state that the implementation gate is open.
