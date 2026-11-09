```text
Document: 05_FEATURE_LEDGER.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.5
Last updated: 2026-10-02
Governing index: 00_PROJECT_INDEX.md
Governed by:
- 01_PRODUCT_CHARTER.md
- 02_MVP_SCOPE.md
- 03_USER_FLOWS.md
- 04_SCREEN_STATE_MATRIX.md
Implementation gate: OPEN (controlled Slice 01 only)
Canonical implementation-status source
```

> **2026-10-01 amendment (v0.4):** `DQ-DEC-015` (energy) resolved the blocks on `DQ-CAP-026` and `DQ-CAP-027`. Both move from `BLOCKED` to `SPECIFIED`, and `DQ-CAP-030`'s rule is restated; the acceptance criteria below are rewritten to match. Applied by Claude Code (`DQ-AI-017`) under the Product Owner's explicit authority in the approved scope-change record. `SPECIFIED` claims no implementation or verification; no other status changed.

# 1. Purpose and authority

This document is DineroQuest's canonical implementation-status source. After approval it governs, for every approved capability: acceptance criteria, dependencies, priority, accountable discipline and owner, implementation status, verification status, evidence, last-verified date, verification type, beta readiness, and launch readiness.

Once approved, it replaces roadmaps, chat summaries, implementation plans, design frames, commit histories, and informal status reports as the authority on what is built and what is verified.

This document does not create capabilities. `02_MVP_SCOPE.md` decides which capabilities exist and what their boundaries are. This document records what has been done about them.

**No capability in this ledger is currently implemented.** No DineroQuest repository, migration, environment, build, or device evidence was verified when this version was written. Every status below is a specification status, not an implementation claim.

---

# 2. Relationship to the other canonical documents

| Question | Governing document |
| --- | --- |
| Does this capability belong in the MVP at all? | `02_MVP_SCOPE.md` |
| What is the learner's end-to-end journey? | `03_USER_FLOWS.md` |
| Which states must this surface handle? | `04_SCREEN_STATE_MATRIX.md` |
| What must be true for this capability to be accepted? | `05_FEATURE_LEDGER.md` — this document |
| How is it built? | `06_ARCHITECTURE.md` |
| How is the data modelled and protected? | `07_DATABASE_AND_PRIVACY.md` |
| When is data considered current? | `08_DATA_FRESHNESS_CONTRACT.md` |
| What does it look like? | `09_DESIGN_SYSTEM.md`, `10_DESIGN_HANDOFF.md` |
| How is it tested and what counts as evidence? | `11_TEST_STRATEGY.md` |
| How does it ship? | `12_RELEASE_AND_OPERATIONS.md` |

Acceptance criteria in this ledger state *what must be true*. They do not state *how* to build it. Where a criterion appears to constrain implementation, the constraint originates in the Charter, the MVP Scope, or the Screen State Matrix, and the governing document controls.

---

# 3. Capability-ID governance

1. Capability identifiers originate in `02_MVP_SCOPE.md` and are copied here without renumbering.
2. A removed or deferred identifier is never reused for a different capability.
3. A new capability enters this ledger only through the scope-change procedure in `02_MVP_SCOPE.md` section 12.
4. Every capability identifier in `02_MVP_SCOPE.md` appears in this ledger, including deferred and blocked ones.
5. Design handoffs, QA records, test cases, commits, and pull requests must cite capability identifiers.

---

# 4. Status vocabulary

This ledger uses exactly the vocabulary defined by `00_PROJECT_INDEX.md` section 9.

| Status | Meaning | What it does not mean |
| --- | --- | --- |
| `NOT STARTED` | The capability is in scope but not yet specified to an implementation-ready standard. | — |
| `SPECIFIED` | Scope, flows, states, and acceptance criteria are sufficient to begin implementation once the gate opens. | It does not mean any code exists. |
| `BLOCKED` | A governing decision, dependency, or authority is missing, and implementation must not begin. | It does not mean the capability is out of scope. |
| `IN PROGRESS` | Implementation has begun under an open implementation gate. | It does not mean anything works. |
| `IMPLEMENTED — UNVERIFIED` | Code exists and is believed to satisfy the criteria, but required evidence has not been produced. | **This is not complete.** |
| `VERIFIED COMPLETE` | Every acceptance criterion is satisfied and evidence meeting `11_TEST_STRATEGY.md` exists. | — |
| `DEFERRED` | Intentionally excluded from active MVP implementation. | It is not a promise of a future release. |
| `REMOVED` | Withdrawn from scope. The identifier is retained and never reused. | — |

Promotion rules:

1. A roadmap, design frame, code diff, commit, pull request, screenshot, build artifact, prompt, or AI report cannot promote a capability to `VERIFIED COMPLETE`.
2. A capability moves to `VERIFIED COMPLETE` only when **every** acceptance criterion has recorded evidence.
3. Partial verification is recorded per criterion. It never promotes the capability.
4. A capability may be demoted. A regression returns it to `IMPLEMENTED — UNVERIFIED` or `IN PROGRESS`, and the demotion is recorded with its cause.
5. `BLOCKED` is cleared only by resolving the stated blocking reason in the governing document, with a linked entry in `docs/supporting/DECISION_LOG.md`.

---

# 5. Priority definitions

| Priority | Meaning |
| --- | --- |
| `P0` | The MVP cannot be validated without it. A P0 defect stops beta entry and stops launch. |
| `P1` | Required before external beta or public launch as classified in `02_MVP_SCOPE.md`. A P1 defect stops the gate it belongs to. |
| `P2` | In scope but not gate-blocking. May ship incomplete only with a recorded human decision. |
| `—` | Not applicable; the capability is deferred. |

---

# 6. Verification types

Every acceptance criterion must be verifiable by at least one type. `11_TEST_STRATEGY.md` will define the method and the evidence format for each.

| Type | What it proves | What it cannot prove |
| --- | --- | --- |
| `Unit` | Isolated logic behaves as specified. | That the integrated product behaves correctly. |
| `Integration` | Client and authoritative system interact correctly. | Device, accessibility, or localization behavior. |
| `Database` | Schema, constraints, and controlled operations behave as specified from a clean state. | That the client uses them correctly. |
| `RLS` | Row-level security denies unauthorized access, proven by negative tests. | Anything about the client. |
| `Device` | Behavior on a physical iOS and Android device. | Behavior on untested devices or OS versions. |
| `Two-account` | No cross-account exposure, using two real accounts on two devices. | Behavior beyond the tested states. |
| `Accessibility` | Screen-reader, text-scaling, motion, and contrast behavior on physical devices. | Comprehension or learning outcome. |
| `Localization` | Complete, coherent Spanish and English behavior. | Financial accuracy of the content. |
| `Content review` | Financial accuracy, tone, and qualification, reviewed by a named human. | Technical correctness. |
| `Privacy review` | Collected fields, retention, and disclosures reviewed against policy. | Enforcement, which requires `RLS` and `Database`. |
| `Manual` | A scripted human procedure with a recorded result. | Repeatability without the script. |
| `Release` | Store, environment, and operational configuration. | Product behavior. |

---

# 7. Evidence requirements

An evidence record must identify all of the following. An evidence record missing any field is not evidence.

```text
Capability ID
Acceptance criterion reference
Verification type
Commit SHA
Build identifier and profile
Environment (development, preview, production)
Platform and OS version
Physical device model, where the type requires a device
Account state (new account, existing account, two-account, deleted account)
Language (Spanish, English, or both)
Date
Result (pass, fail, blocked, not run)
Recorded by
```

Evidence interpretation rules:

1. Evidence proves only what was tested, at the recorded commit, build, environment, device, account state, language, and date.
2. A successful migration execution does not prove reproducibility, rollback safety, or RLS correctness.
3. A passing screenshot proves neither accessibility nor privacy nor synchronization.
4. Evidence recorded against an earlier commit does not carry forward through a change that touches the capability.
5. An AI-generated report is not evidence. It may point to evidence.
6. Device verification may never be claimed without device evidence.

---

# 8. Ownership

Every capability has an accountable discipline. Named human owners must be assigned before implementation begins, and an owner may not be an AI system. Role allocation in `00_PROJECT_INDEX.md` section 13 defines responsibility, not accountability.

| Field | Current value |
| --- | --- |
| Named owners assigned | None. All capabilities read `UNASSIGNED`. |
| Condition to clear | A named human owner must be recorded for every P0 and P1 capability before the implementation gate opens. |

---

# 9. Master capability ledger

`Impl.` is implementation status. `Verif.` is verification status. `Evidence` is the evidence reference. All three are recorded as of the date in the document header.

| Capability ID | Capability | Scope class | Pri | Impl. | Verif. | Evidence | Last verified | Owner | Discipline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `DQ-CAP-001` | Language selection and persistence | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-002` | Complete bilingual experience | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Content; Design |
| `DQ-CAP-003` | Natural bilingual financial terminology | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Content; Product |
| `DQ-CAP-004` | Account registration | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-005` | Sign-in and session restoration | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering |
| `DQ-CAP-006` | Sign-out | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering |
| `DQ-CAP-007` | Password recovery | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering |
| `DQ-CAP-008` | Basic profile management | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-009` | In-app account deletion | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-010` | Policy, privacy, terms, and support access | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-011` | Policy-consent version record | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-012` | Structured learning path | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Content; Engineering |
| `DQ-CAP-013` | Published lesson availability | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Content; Engineering |
| `DQ-CAP-014` | Recommended next lesson | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-015` | Progress visibility | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Design; Engineering |
| `DQ-CAP-016` | Short interactive lesson delivery | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Content; Engineering; Design |
| `DQ-CAP-017` | Answer selection and submission | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Design |
| `DQ-CAP-018` | Immediate feedback and explanation | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Content; Design; Engineering |
| `DQ-CAP-019` | Lesson exit and recovery | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Design |
| `DQ-CAP-020` | Lesson completion and celebration | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Design; Product |
| `DQ-CAP-021` | Safe retry and duplicate protection | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering |
| `DQ-CAP-022` | Authoritative persistent progress | CORE MVP | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Database |
| `DQ-CAP-023` | Content-version compatibility | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Content |
| `DQ-CAP-024` | XP reward | CORE MVP | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-025` | Level progression | DEFERRED | — | DEFERRED | — | None | Never | UNASSIGNED | — |
| `DQ-CAP-026` | Hearts and lesson gating (energy) | APPROVED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-027` | No-hearts refill (time-based energy refill) | APPROVED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-028` | Streaks | DEFERRED | — | DEFERRED | — | None | Never | UNASSIGNED | — |
| `DQ-CAP-029` | Badges | DEFERRED | — | DEFERRED | — | None | Never | UNASSIGNED | — |
| `DQ-CAP-030` | Perfect-score completion rule | APPROVED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-031` | Leaderboard | DEFERRED | — | DEFERRED | — | None | Never | UNASSIGNED | — |
| `DQ-CAP-032` | Private-by-default progress and account isolation | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Database |
| `DQ-CAP-033` | Minimal data collection | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering; Legal |
| `DQ-CAP-034` | Server-authoritative protected state | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Database |
| `DQ-CAP-035` | Screen-reader support | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Design; Engineering |
| `DQ-CAP-036` | Scalable text and accessible interaction | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Design; Engineering |
| `DQ-CAP-037` | Non-color feedback and reduced-motion respect | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Design; Engineering |
| `DQ-CAP-038` | Copy completeness and financial-content accuracy | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Content; Product; Legal |
| `DQ-CAP-039` | Loading, error, and offline recovery | BETA REQUIRED | P0 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Design |
| `DQ-CAP-040` | Privacy-minimized diagnostics | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Engineering; Product |
| `DQ-CAP-041` | Validation analytics | APPROVED — EVENT SET DECISION REQUIRED | P1 | BLOCKED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering; Legal |
| `DQ-CAP-042` | Beta feedback and support channel | BETA REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |
| `DQ-CAP-043` | External policy, support, and deletion surfaces | LAUNCH REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Release; Legal |
| `DQ-CAP-044` | Store disclosure alignment | LAUNCH REQUIRED | P1 | SPECIFIED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Release; Legal |
| `DQ-CAP-045` | Time-zone preference | APPROVED — PRECONDITION NOT MET | P2 | BLOCKED | NOT VERIFIED | None | Never | UNASSIGNED | Product; Engineering |

## 9.1 Status distribution

| Status | Count |
| --- | --- |
| `SPECIFIED` | 39 |
| `BLOCKED` | 2 |
| `DEFERRED` | 4 |
| `IN PROGRESS` | 0 |
| `IMPLEMENTED — UNVERIFIED` | 0 |
| `VERIFIED COMPLETE` | 0 |
| **Total** | **45** |

## 9.2 Traceability

| Capability ID | Flows | Screens | Verification types |
| --- | --- | --- | --- |
| `DQ-CAP-001` | `DQ-FLOW-001`, `DQ-FLOW-002`, `DQ-FLOW-016` | `DQ-SCR-001`, `DQ-SCR-002`, `DQ-SCR-018` | `Unit`, `Integration`, `Device`, `Localization` |
| `DQ-CAP-002` | All flows | All active surfaces | `Localization`, `Manual`, `Accessibility` |
| `DQ-CAP-003` | `DQ-FLOW-002`, `DQ-FLOW-003`, `DQ-FLOW-011` | `DQ-SCR-003`, `DQ-SCR-011`, `DQ-SCR-012` | `Manual`, `Content review`, `Localization` |
| `DQ-CAP-004` | `DQ-FLOW-004` | `DQ-SCR-004`, `DQ-SCR-005` | `Unit`, `Integration`, `Database`, `Device`, `Two-account` |
| `DQ-CAP-005` | `DQ-FLOW-001`, `DQ-FLOW-005`, `DQ-FLOW-015` | `DQ-SCR-001`, `DQ-SCR-006`, `DQ-SCR-025` | `Unit`, `Integration`, `Database`, `Device`, `Two-account` |
| `DQ-CAP-006` | `DQ-FLOW-007` | `DQ-SCR-019`, `DQ-SCR-022` | `Integration`, `Device`, `Two-account` |
| `DQ-CAP-007` | `DQ-FLOW-006` | `DQ-SCR-007`, `DQ-SCR-008` | `Integration`, `Device`, `Manual` |
| `DQ-CAP-008` | `DQ-FLOW-016` | `DQ-SCR-017`, `DQ-SCR-018` | `Unit`, `Integration`, `Database`, `Device` |
| `DQ-CAP-009` | `DQ-FLOW-018` | `DQ-SCR-019`, `DQ-SCR-021` | `Integration`, `Database`, `Device`, `Two-account`, `Manual` |
| `DQ-CAP-010` | `DQ-FLOW-003`, `DQ-FLOW-017`, `DQ-FLOW-019` | `DQ-SCR-003`, `DQ-SCR-005`, `DQ-SCR-019`, `DQ-SCR-020` | `Manual`, `Device`, `Localization` |
| `DQ-CAP-011` | `DQ-FLOW-004` | `DQ-SCR-005` | `Database`, `Integration`, `Manual` |
| `DQ-CAP-012` | `DQ-FLOW-008` | `DQ-SCR-009` | `Integration`, `Device`, `Manual`, `Localization` |
| `DQ-CAP-013` | `DQ-FLOW-008`, `DQ-FLOW-009` | `DQ-SCR-009`, `DQ-SCR-010` | `Database`, `Integration`, `Manual` |
| `DQ-CAP-014` | `DQ-FLOW-008` | `DQ-SCR-009` | `Integration`, `Device`, `Manual` |
| `DQ-CAP-015` | `DQ-FLOW-008`, `DQ-FLOW-015`, `DQ-FLOW-016` | `DQ-SCR-009`, `DQ-SCR-017` | `Integration`, `Device`, `Accessibility` |
| `DQ-CAP-016` | `DQ-FLOW-009`, `DQ-FLOW-010` | `DQ-SCR-010`, `DQ-SCR-011` | `Integration`, `Device`, `Manual`, `Accessibility` |
| `DQ-CAP-017` | `DQ-FLOW-010` | `DQ-SCR-011` | `Unit`, `Integration`, `Device`, `Accessibility` |
| `DQ-CAP-018` | `DQ-FLOW-011` | `DQ-SCR-012` | `Integration`, `Device`, `Manual`, `Accessibility`, `Content review` |
| `DQ-CAP-019` | `DQ-FLOW-012` | `DQ-SCR-013` | `Integration`, `Device`, `Manual` |
| `DQ-CAP-020` | `DQ-FLOW-013` | `DQ-SCR-014` | `Integration`, `Database`, `Device`, `Two-account` |
| `DQ-CAP-021` | `DQ-FLOW-013`, `DQ-FLOW-014` | `DQ-SCR-014`, `DQ-SCR-016` | `Unit`, `Integration`, `Database`, `Two-account`, `Manual` |
| `DQ-CAP-022` | `DQ-FLOW-008`, `DQ-FLOW-013`, `DQ-FLOW-015` | `DQ-SCR-009`, `DQ-SCR-016`, `DQ-SCR-017` | `Integration`, `Database`, `Device`, `Two-account` |
| `DQ-CAP-023` | `DQ-FLOW-009`, `DQ-FLOW-015` | `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-016` | `Database`, `Integration`, `Manual` |
| `DQ-CAP-024` | `DQ-FLOW-013` | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017` | `Unit`, `Integration`, `Database`, `Two-account` |
| `DQ-CAP-025` | — | `DQ-SCR-030` | — |
| `DQ-CAP-026` | `DQ-FLOW-009`–`DQ-FLOW-012` | `DQ-SCR-009`, `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-012` | `Unit`, `Integration`, `Database`, `RLS`, `Device`, `Manual` |
| `DQ-CAP-027` | `DQ-FLOW-009`, `DQ-FLOW-012` | `DQ-SCR-009`, `DQ-SCR-010`, `DQ-SCR-011` | `Unit`, `Integration`, `Database`, `Device`, `Manual` |
| `DQ-CAP-028` | `DQ-FLOW-008`, `DQ-FLOW-013` | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017` | `Integration`, `Database`, `Device` |
| `DQ-CAP-029` | — | `DQ-SCR-029` | — |
| `DQ-CAP-030` | `DQ-FLOW-011`, `DQ-FLOW-013` | `DQ-SCR-011`, `DQ-SCR-014` | `Unit`, `Integration`, `Database`, `Manual` |
| `DQ-CAP-031` | — | `DQ-SCR-028` | — |
| `DQ-CAP-032` | `DQ-FLOW-001`, `DQ-FLOW-005`, `DQ-FLOW-018` | All authenticated surfaces | `Database`, `RLS`, `Integration`, `Two-account`, `Manual` |
| `DQ-CAP-033` | `DQ-FLOW-003`, `DQ-FLOW-004`, `DQ-FLOW-018`, `DQ-FLOW-019` | `DQ-SCR-003`, `DQ-SCR-005`, `DQ-SCR-021`, `DQ-SCR-023` | `Database`, `Manual`, `Privacy review` |
| `DQ-CAP-034` | `DQ-FLOW-010`, `DQ-FLOW-013`, `DQ-FLOW-014` | `DQ-SCR-011`, `DQ-SCR-014`, `DQ-SCR-016` | `Database`, `RLS`, `Integration`, `Two-account`, `Manual` |
| `DQ-CAP-035` | All flows | All active surfaces | `Accessibility`, `Device`, `Manual` |
| `DQ-CAP-036` | All flows | All active surfaces | `Accessibility`, `Device` |
| `DQ-CAP-037` | `DQ-FLOW-011`, `DQ-FLOW-013` | `DQ-SCR-012`, `DQ-SCR-014` | `Accessibility`, `Device`, `Manual` |
| `DQ-CAP-038` | `DQ-FLOW-003`, `DQ-FLOW-011` | `DQ-SCR-003`, `DQ-SCR-012` | `Content review`, `Manual`, `Localization` |
| `DQ-CAP-039` | All flows | All active surfaces, `DQ-SCR-024`, `DQ-SCR-026` | `Integration`, `Device`, `Manual`, `Accessibility` |
| `DQ-CAP-040` | `DQ-FLOW-019` | `DQ-SCR-023`, `DQ-SCR-026` | `Manual`, `Privacy review` |
| `DQ-CAP-041` | — | — | `Database`, `Manual`, `Privacy review` |
| `DQ-CAP-042` | `DQ-FLOW-019` | `DQ-SCR-023` | `Integration`, `Device`, `Manual` |
| `DQ-CAP-043` | `DQ-FLOW-017` | `DQ-SCR-020` | `Manual`, `Release` |
| `DQ-CAP-044` | — | — | `Manual`, `Release`, `Privacy review` |
| `DQ-CAP-045` | `DQ-FLOW-003`, `DQ-FLOW-016` | `DQ-SCR-003`, `DQ-SCR-018` | `Integration`, `Database`, `Manual`, `Privacy review` |

---

# 10. Capability records

Each record below states the acceptance criteria that must all be satisfied, with evidence, before the capability may be promoted to `VERIFIED COMPLETE`.


## DQ-CAP-001 — Language selection and persistence

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | — |
| Flows | `DQ-FLOW-001`, `DQ-FLOW-002`, `DQ-FLOW-016` |
| Screens | `DQ-SCR-001`, `DQ-SCR-002`, `DQ-SCR-018` |
| Verification types | `Unit`, `Integration`, `Device`, `Localization` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner with no stored preference is routed to language selection before any account or learning surface is reached.
2. Spanish is the default selection presented on first launch.
3. Selecting a language does not itself advance the flow; a separate deliberate action continues.
4. The selected preference survives application relaunch, sign-out and sign-in, and reinstallation where the account persists.
5. The preference is changeable later from the profile without data loss.
6. The preference is never inferred from IP address, precise location, contacts, or any sensitive signal.
7. A persistence failure is reported truthfully and distinguishes definite failure from unknown outcome, per `DQ-STATE-071` and `DQ-STATE-072`.

## DQ-CAP-002 — Complete bilingual experience

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Content; Design |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-001` |
| Flows | All flows |
| Screens | All active surfaces |
| Verification types | `Localization`, `Manual`, `Accessibility` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Every learner-facing string in MVP scope exists in complete Spanish and complete English.
2. Interface, lesson, feedback, account, error, accessibility, and policy-link copy are all covered, not only lesson body text.
3. No surface presents mixed-language content after a language change completes.
4. No raw key, internal identifier, or untranslated placeholder is ever visible to a learner.
5. A missing translation for in-scope content produces `DQ-STATE-142`, a content failure, rather than an English fallback.
6. Accessibility labels, hints, and announcements are localized to the same standard as visible copy.

## DQ-CAP-003 — Natural bilingual financial terminology

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Content; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002` |
| Flows | `DQ-FLOW-002`, `DQ-FLOW-003`, `DQ-FLOW-011` |
| Screens | `DQ-SCR-003`, `DQ-SCR-011`, `DQ-SCR-012` |
| Verification types | `Manual`, `Content review`, `Localization` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Spanish content is written or adapted for natural comprehension, not produced by mechanical word-for-word translation.
2. A documented terminology list governs how each recurring U.S. financial term is rendered, and usage is consistent across lessons.
3. English terminology is shown alongside Spanish where a learner will encounter the English term in real institutional contexts.
4. Every lesson passes human bilingual review before it enters a beta build, and the reviewer is recorded.
5. No explanation depends on an English idiom that does not survive translation.

## DQ-CAP-004 — Account registration

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-001`, `DQ-CAP-002` |
| Flows | `DQ-FLOW-004` |
| Screens | `DQ-SCR-004`, `DQ-SCR-005` |
| Verification types | `Unit`, `Integration`, `Database`, `Device`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can create an account using only the minimum approved identity information defined by DQ-CAP-033.
2. Field validation identifies the specific failing field and the correction required, in the learner's language, without color-only indication.
3. Required policy acceptance is explicit; consent is never pre-checked or inferred from continuation.
4. Duplicate submission while a request is pending produces exactly one account.
5. A duplicate email is reported without leaking whether the existing account belongs to anyone in particular.
6. An uncertain registration outcome is presented as uncertain and reconciled before a second attempt is offered.
7. Account creation succeeding while session establishment fails routes the learner to sign-in with an accurate explanation, not to an error implying no account exists.
8. No social login provider is present in the build.

## DQ-CAP-005 — Sign-in and session restoration

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-004` |
| Flows | `DQ-FLOW-001`, `DQ-FLOW-005`, `DQ-FLOW-015` |
| Screens | `DQ-SCR-001`, `DQ-SCR-006`, `DQ-SCR-025` |
| Verification types | `Unit`, `Integration`, `Database`, `Device`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A returning learner authenticates and resumes the correct account with the correct progress.
2. Session resolution completes before any account-bound content renders; no prior account's data appears even momentarily.
3. An expired session removes private content from view before routing to sign-in.
4. A corrupted local session is cleared without deleting or altering authoritative account data.
5. An invalid session is distinguished from an unavailable validation service in both behavior and messaging.
6. A protected destination requested before session resolution is restored after successful authentication when restoration is safe.
7. Anonymous access to private progress is impossible.

## DQ-CAP-006 — Sign-out

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-005` |
| Flows | `DQ-FLOW-007` |
| Screens | `DQ-SCR-019`, `DQ-SCR-022` |
| Verification types | `Integration`, `Device`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Sign-out ends the authenticated session and resets navigation to an unauthenticated surface.
2. All locally exposed private state is removed from the view hierarchy and the accessibility tree.
3. Sign-out requires no destructive confirmation.
4. Sign-out succeeds locally even when remote revocation cannot be confirmed, and the unconfirmed revocation is not presented as confirmed.
5. A subsequent sign-in on the same device exposes no residue of the previous account.
6. A local cleanup failure produces a safe locked state rather than a partially signed-out surface.

## DQ-CAP-007 — Password recovery

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-004`, `DQ-CAP-005` |
| Flows | `DQ-FLOW-006` |
| Screens | `DQ-SCR-007`, `DQ-SCR-008` |
| Verification types | `Integration`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can request recovery and complete a password reset through the approved secure process.
2. The confirmation response does not reveal whether an account exists for the submitted address.
3. An expired or invalid reset link is reported distinctly from a server failure.
4. New-password validation and mismatch errors identify the specific problem and correction.
5. Rate limiting is applied and communicated without disclosing account existence.
6. A successful reset returns the learner to sign-in and invalidates the used link.

## DQ-CAP-008 — Basic profile management

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-001`, `DQ-CAP-005` |
| Flows | `DQ-FLOW-016` |
| Screens | `DQ-SCR-017`, `DQ-SCR-018` |
| Verification types | `Unit`, `Integration`, `Database`, `Device` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can correct the display name and change the language preference.
2. Display-name validation rejects empty and over-length values with a specific, localized message.
3. Leaving with material unsaved changes prompts before discarding.
4. A language change from the profile re-resolves in-scope content coherently and leaves no mixed-language surface.
5. No avatar upload, biography, social identity, or public profile page exists in the build.
6. A learner's display name is never displayed to any other learner.

## DQ-CAP-009 — In-app account deletion

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-005` |
| Flows | `DQ-FLOW-018` |
| Screens | `DQ-SCR-019`, `DQ-SCR-021` |
| Verification types | `Integration`, `Database`, `Device`, `Two-account`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can initiate permanent deletion from within the application.
2. The consequences are stated explicitly before confirmation, including that the action cannot be undone.
3. Reauthentication is required, and a failed reauthentication does not perform the deletion.
4. A final explicit confirmation is required after reauthentication.
5. Deletion removes account-linked progress, attempts, completions, XP, consent records, and profile data according to `07_DATABASE_AND_PRIVACY.md`.
6. Success, definite failure, and uncertain outcome are presented distinctly; the request is never repeated blindly.
7. After confirmed deletion, no retained private data is displayable and the learner reaches an unauthenticated surface.
8. A subsequent launch with a session referring to the deleted account produces `DQ-STATE-131`, not a crash or a blank authenticated surface.

## DQ-CAP-010 — Policy, privacy, terms, and support access

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002` |
| Flows | `DQ-FLOW-003`, `DQ-FLOW-017`, `DQ-FLOW-019` |
| Screens | `DQ-SCR-003`, `DQ-SCR-005`, `DQ-SCR-019`, `DQ-SCR-020` |
| Verification types | `Manual`, `Device`, `Localization` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Privacy, terms, support, and account-deletion information are reachable from within the application.
2. The links are reachable both before registration and from within an authenticated session.
3. Each resource is available in Spanish and English.
4. A resource that cannot be opened produces `DQ-STATE-145` with an alternate path, and never fabricated substitute content.
5. No resource link is a placeholder in a beta or production build.
6. Returning from an external resource restores the prior surface without exposing another account's state.

## DQ-CAP-011 — Policy-consent version record

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-004`, `DQ-CAP-010` |
| Flows | `DQ-FLOW-004` |
| Screens | `DQ-SCR-005` |
| Verification types | `Database`, `Integration`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Each required acceptance is recorded against the specific policy version presented at the time of acceptance.
2. The record is created only on explicit acceptance, never inferred.
3. A retried registration does not create duplicate consent records.
4. Only the consent records required by approved product and legal policy are stored; no additional profiling is attached.
5. The stored version identifier is sufficient to reconstruct exactly which policy text the learner accepted.

## DQ-CAP-012 — Structured learning path

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Content; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002`, `DQ-CAP-003` |
| Flows | `DQ-FLOW-008` |
| Screens | `DQ-SCR-009` |
| Verification types | `Integration`, `Device`, `Manual`, `Localization` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. The six foundational subjects — budgeting, credit, banking, taxes, investing, remittances — are presented in a stable order.
2. The structure supports more than one lesson per subject without redesign.
3. The learner can tell which lessons are complete, which are available, and which are not yet available.
4. No adaptive branching or advanced pathway logic is present.
5. The path renders in a single virtualized scroll owner and remains usable at the largest supported text size.

## DQ-CAP-013 — Published lesson availability

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Content; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-012` |
| Flows | `DQ-FLOW-008`, `DQ-FLOW-009` |
| Screens | `DQ-SCR-009`, `DQ-SCR-010` |
| Verification types | `Database`, `Integration`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Only lessons marked published in the authoritative system are reachable by a learner.
2. An unpublished or withdrawn lesson produces `DQ-STATE-140`, distinct from a load failure.
3. Availability is enforced server-side; a client cannot reach unpublished content by any means available to a learner.
4. No authoring, moderation, or administrative publishing interface exists in the learner application.
5. A confirmed read returning no published lessons produces `DQ-STATE-041`, not an error state.

## DQ-CAP-014 — Recommended next lesson

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-012`, `DQ-CAP-013` |
| Flows | `DQ-FLOW-008` |
| Screens | `DQ-SCR-009` |
| Verification types | `Integration`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Exactly one lesson is presented as the recommended next step whenever one is available.
2. The recommendation derives only from published availability and accepted progress.
3. No recommendation uses AI generation, sensitive financial data, or personal profiling.
4. When all available lessons are complete, `DQ-STATE-025` is shown rather than a recommendation to nothing.
5. A new learner reaching the path for the first time can identify the first step without assistance, verified by unmoderated observation.

## DQ-CAP-015 — Progress visibility

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Design; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-012`, `DQ-CAP-022` |
| Flows | `DQ-FLOW-008`, `DQ-FLOW-015`, `DQ-FLOW-016` |
| Screens | `DQ-SCR-009`, `DQ-SCR-017` |
| Verification types | `Integration`, `Device`, `Accessibility` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Completed lessons and current path position are visible without opening a lesson.
2. Progress shown reflects the authoritative record, never an unconfirmed local value presented as confirmed.
3. Progress meaning is conveyed by text as well as color or shape.
4. No comparative ranking, cohort statistic, or coach-facing report exists.
5. Progress values remain legible and correctly grouped for screen readers at the largest supported text size.

## DQ-CAP-016 — Short interactive lesson delivery

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Content; Engineering; Design |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-013` |
| Flows | `DQ-FLOW-009`, `DQ-FLOW-010` |
| Screens | `DQ-SCR-010`, `DQ-SCR-011` |
| Verification types | `Integration`, `Device`, `Manual`, `Accessibility` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can enter a lesson and work through a short sequence of active interactions.
2. Every lesson requires learner participation; no lesson consists solely of passive reading.
3. The lesson body scrolls independently while the attempt progress indicator and primary action remain fixed and reachable.
4. No question imposes a time limit or a countdown.
5. The attempt is created and tracked authoritatively; a local-only attempt is never treated as real.

## DQ-CAP-017 — Answer selection and submission

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Design |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-016` |
| Flows | `DQ-FLOW-010` |
| Screens | `DQ-SCR-011` |
| Verification types | `Unit`, `Integration`, `Device`, `Accessibility` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Selecting an option never submits it; submission is a separate deliberate action.
2. The learner can change a selection freely before submitting.
3. Submission is unavailable with no selection, and the reason is legible.
4. Repeated activation while a submission is pending produces exactly one authoritative evaluation.
5. Correctness is never evaluated or declared by the client.
6. Initial scope uses multiple choice only; no free-text or timed question type is present.

## DQ-CAP-018 — Immediate feedback and explanation

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Content; Design; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-003`, `DQ-CAP-017` |
| Flows | `DQ-FLOW-011` |
| Screens | `DQ-SCR-012` |
| Verification types | `Integration`, `Device`, `Manual`, `Accessibility`, `Content review` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Every submitted answer produces an immediate correct or incorrect result from the authoritative system.
2. Every result offers a useful explanation in the learner's language, not merely a verdict. The explanation is available from the result through an accessible details control and need not be visible by default; its content is never removed (`DQ-DEC-020`).
3. The result is conveyed through text and iconography as well as color.
4. Incorrect feedback explains the correct understanding and never shames, mocks, or uses fear-based framing.
5. The result, and after a miss the correct answer, are announced to screen readers. The explanation is not announced automatically; the details control exposes its expanded state, and once activated the explanation is reachable in a logical reading order (`DQ-DEC-020`).
6. Explanations that vary by state, institution, household, or tax status disclose that variation per `DQ-STATE-143`.

## DQ-CAP-019 — Lesson exit and recovery

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Design |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-016`, `DQ-CAP-017` |
| Flows | `DQ-FLOW-012` |
| Screens | `DQ-SCR-013` |
| Verification types | `Integration`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Exiting before any meaningful interaction requires no confirmation.
2. Exiting after meaningful interaction requires explicit confirmation that states what happens to the attempt.
3. Only server-accepted answers are represented as preserved; unsubmitted selections are never claimed as saved.
4. Backgrounding and returning restores the attempt to an accurate state or explains why it cannot be restored.
5. Application termination mid-attempt does not corrupt the authoritative attempt record.
6. The Android hardware back control follows the same logic as the visible back control.

## DQ-CAP-020 — Lesson completion and celebration

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Design; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-016`, `DQ-CAP-018` |
| Flows | `DQ-FLOW-013` |
| Screens | `DQ-SCR-014` |
| Verification types | `Integration`, `Database`, `Device`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A valid completed lesson produces exactly one authoritative completion record.
2. The completion acknowledgement is restrained and positive, and never blocks navigation behind an animation.
3. The acknowledgement respects the reduced-motion system preference and conveys completion semantically.
4. The learner returns to a learning path that reflects the new completion.
5. The completion threshold is governed by DQ-CAP-030 and is not reimplemented here.
6. A completion is never recorded from client assertion alone.

## DQ-CAP-021 — Safe retry and duplicate protection

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-020`, `DQ-CAP-034` |
| Flows | `DQ-FLOW-013`, `DQ-FLOW-014` |
| Screens | `DQ-SCR-014`, `DQ-SCR-016` |
| Verification types | `Unit`, `Integration`, `Database`, `Two-account`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A retried completion reconciles to the already-accepted result rather than creating a second record.
2. A retried submission never produces a duplicate XP award.
3. The client never infers failure merely because a confirmation was not received.
4. An uncertain outcome is reconciled by an authoritative read before an equivalent action is offered again.
5. Forced network interruption at each of request-sent, response-lost, and app-killed produces exactly one authoritative outcome in every case.
6. Duplicate protection is enforced by the authoritative system, not by client-side guarding alone.

## DQ-CAP-022 — Authoritative persistent progress

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Database |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-005`, `DQ-CAP-020` |
| Flows | `DQ-FLOW-008`, `DQ-FLOW-013`, `DQ-FLOW-015` |
| Screens | `DQ-SCR-009`, `DQ-SCR-016`, `DQ-SCR-017` |
| Verification types | `Integration`, `Database`, `Device`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Accepted completions survive relaunch, sign-out and sign-in, and reinstallation.
2. Progress belongs to the account, not the device; a second device shows the same authoritative progress.
3. Device-local progress is never authoritative.
4. Foreground return re-resolves progress rather than trusting a mounted surface.
5. A discrepancy between local and authoritative progress resolves to the authoritative record and is disclosed per `DQ-STATE-116`.
6. No visible progress loss occurs across any tested lifecycle transition.

## DQ-CAP-023 — Content-version compatibility

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Content |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-013`, `DQ-CAP-020`, `DQ-CAP-022` |
| Flows | `DQ-FLOW-009`, `DQ-FLOW-015` |
| Screens | `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-016` |
| Verification types | `Database`, `Integration`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Every lesson and attempt carries a content version identifier.
2. An attempt is never scored against a content version different from the one it was started under.
3. An incompatible version produces `DQ-STATE-141` with a stated consequence for the attempt, before anything is discarded.
4. Existing completion records remain interpretable after a content revision, or are explicitly invalidated by an approved rule.
5. No content-management authoring interface is introduced to satisfy this capability.

## DQ-CAP-024 — XP reward

| Field | Value |
| --- | --- |
| Scope classification | CORE MVP |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-020`, `DQ-CAP-021`, `DQ-CAP-034` |
| Flows | `DQ-FLOW-013` |
| Screens | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017` |
| Verification types | `Unit`, `Integration`, `Database`, `Two-account` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. XP is awarded only by the authoritative system for an accepted completion.
2. A client cannot award, modify, or request an arbitrary XP amount.
3. A retry never produces a second award for the same completion.
4. XP is presented as a nonredeemable progress signal with no cash value, purchasing power, or exchange path.
5. An unconfirmed XP total is presented as reconciling per `DQ-STATE-163`, not as authoritative.

## DQ-CAP-025 — Level progression

| Field | Value |
| --- | --- |
| Scope classification | DEFERRED |
| Implementation status | `DEFERRED` |
| Verification status | — |
| Priority | — |
| Accountable discipline | — |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-024` |
| Flows | — |
| Screens | `DQ-SCR-030` |
| Verification types | — |
| Evidence | None |
| Last verified | Never |

**Status note.** Deferred by `02_MVP_SCOPE.md`. Not necessary to test the core learning promise. The identifier is retained and must never be reused or renumbered. No level logic, level display, or level asset may appear in any build.


**Acceptance criteria**

1. No acceptance criteria apply while the capability is deferred.

## DQ-CAP-026 — Hearts and lesson gating

| Field | Value |
| --- | --- |
| Scope classification | APPROVED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-017`, `DQ-CAP-018` |
| Flows | `DQ-FLOW-009`–`DQ-FLOW-012` |
| Screens | `DQ-SCR-009`, `DQ-SCR-010`, `DQ-SCR-011`, `DQ-SCR-012` |
| Verification types | `Unit`, `Integration`, `Database`, `RLS`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Status note.** Resolved as account-level energy by `DQ-DEC-015` (`02_MVP_SCOPE.md` v0.4 section 5 and section 14.2). The block is cleared; the earlier criteria that routed to `DQ-SCR-015` are replaced below.


**Acceptance criteria**

1. Energy is server-authoritative: a client cannot set, deduct, restore, or read a balance the server did not issue, and cannot read another learner's energy.
2. A new account has 25. Each recorded answer uses 1 and a wrong answer 1 more; the balance never goes below 0, and a wrong answer with 1 left is recorded, not refused.
3. A repeat of an already recorded answer spends nothing.
4. With 0 energy no attempt can be started or resumed and no answer submitted; nothing is recorded by a refused write, and the learner keeps their place and selection.
5. An attempt with nothing left to answer can be completed at 0; completing costs nothing.
6. The balance is shown on the path, the lesson start, and the question, and read by screen readers as "Energía: [n] de 25" / "Energy: [n] of 25"; when energy is unknown no balance or block is claimed.
7. Energy is never framed as a loss, punishment, or urgency, sends no reminder or notification, and never withdraws earned progress (Charter v0.4).
8. The mechanic is reviewed against the Charter energy amendment and the achievable-progress principle during beta, and the review is recorded.

## DQ-CAP-027 — No-hearts refill

| Field | Value |
| --- | --- |
| Scope classification | APPROVED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-026` |
| Flows | `DQ-FLOW-009`, `DQ-FLOW-012` |
| Screens | `DQ-SCR-009`, `DQ-SCR-010`, `DQ-SCR-011` |
| Verification types | `Unit`, `Integration`, `Database`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Status note.** `DQ-DEC-015` names the permitted mechanism: time-based refill only (`02_MVP_SCOPE.md` v0.4). It replaces the earlier criterion that excluded a waiting period. `DQ-SCR-015` is retired; the block is shown on the path, the lesson start, and the question.


**Acceptance criteria**

1. Energy refills by +1 per 30 minutes of server time up to 25, with the part of an interval already waited carried over; nothing else refills it.
2. No client action, and no change to the device clock, can refill energy or bring a refill sooner.
3. While energy is 0, the path and the lesson show the time until the next unit, computed from the server's due time; it is the only countdown in the product (`09_DESIGN_SYSTEM.md` section 5) and carries no urgency styling or language.
4. When energy returns while a surface is blocked, the surface says so and the learner continues where they were.
5. No payment, advertisement, gem, or subscription refill exists in any build (`02_MVP_SCOPE.md` section 7).
6. The blocked state and its time are reachable and operable with a screen reader and at the largest supported text size.

## DQ-CAP-028 — Streaks

> **2026-11-09 (`DQ-DEC-023`):** deferred beyond the first external beta. Classification and implementation status changed to `DEFERRED` under the owner's explicit authority in that record, as a scope decision; nothing was implemented or verified. The text below is kept as the history of the block.

| Field | Value |
| --- | --- |
| Scope classification | DEFERRED (was APPROVED — DAY-BOUNDARY DECISION REQUIRED) |
| Implementation status | `DEFERRED` (was `BLOCKED`) |
| Verification status | NOT VERIFIED |
| Priority | P2 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-022`, `DQ-CAP-045` |
| Flows | `DQ-FLOW-008`, `DQ-FLOW-013` |
| Screens | `DQ-SCR-009`, `DQ-SCR-014`, `DQ-SCR-017` |
| Verification types | `Integration`, `Database`, `Device` |
| Evidence | None |
| Last verified | Never |

**Status note.** The capability is in scope and its non-coercion boundary is settled: no streak loss, urgency messaging, countdown, reminder, or notification is approved under any resolution. Blocking reason: the day boundary is undecided. `02_MVP_SCOPE.md` section 14.4 records the conflict between DQ-CAP-028's exclusion of time-zone dependency and DQ-CAP-045's purpose. `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 4 sets out four options. No streak calculation may be implemented until one is chosen.


**Acceptance criteria**

1. Consecutive-day learning activity is represented as an encouraging signal.
2. No streak-loss messaging, urgency messaging, countdown, or reminder is present.
3. The absence of a streak is presented neutrally and never as a loss or a failure.
4. The streak value is server-authoritative.
5. The mechanic introduces no time-zone dependency unless DQ-CAP-045 is separately resolved.
6. No push notification or scheduled prompt is introduced to support this capability.

## DQ-CAP-029 — Badges

| Field | Value |
| --- | --- |
| Scope classification | DEFERRED |
| Implementation status | `DEFERRED` |
| Verification status | — |
| Priority | — |
| Accountable discipline | — |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-020` |
| Flows | — |
| Screens | `DQ-SCR-029` |
| Verification types | — |
| Evidence | None |
| Last verified | Never |

**Status note.** Deferred by `02_MVP_SCOPE.md`. No badge rules, badge inventory, badge screens, or badge assets may appear in any build. The identifier is retained and must never be reused.


**Acceptance criteria**

1. No acceptance criteria apply while the capability is deferred.

## DQ-CAP-030 — Perfect-score completion rule

| Field | Value |
| --- | --- |
| Scope classification | APPROVED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-018`, `DQ-CAP-020` |
| Flows | `DQ-FLOW-013` |
| Screens | `DQ-SCR-014` |
| Verification types | `Unit`, `Integration`, `Database`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Status note.** Restated by `DQ-DEC-015` (`02_MVP_SCOPE.md` v0.4): complete when every question has been answered correctly once, re-asked answers included. Criteria 1–3 are rewritten to match; 4–6 are unchanged.


**Acceptance criteria**

1. A lesson is recorded complete only when every question in the attempt has been evaluated correct at least once; a missed question is asked again, after the first pass, until it is.
2. A wrong answer never ends the attempt; `DQ-STATE-161` is reached only by an attempt ended under the superseded `DQ-DEC-001` rule, and from there the learner starts again without shaming language.
3. A missed question returning is never framed as failure, loss, or wasted effort; it is marked "Repasemos esta pregunta" / "Let’s review this one".
4. The threshold is evaluated by the authoritative system, never by the client.
5. The learner can tell, before and during the attempt, what completion requires.
6. The frustration and learning consequences of the rule are measured during beta and reported against the validation criteria in `01_PRODUCT_CHARTER.md` section 8.

## DQ-CAP-031 — Leaderboard

| Field | Value |
| --- | --- |
| Scope classification | DEFERRED |
| Implementation status | `DEFERRED` |
| Verification status | — |
| Priority | — |
| Accountable discipline | — |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-024` |
| Flows | — |
| Screens | `DQ-SCR-028` |
| Verification types | — |
| Evidence | None |
| Last verified | Never |

**Status note.** Deferred by `02_MVP_SCOPE.md`. No leaderboard, podium, public ranking, or public profile exposure may appear in any build. The Foundation screen map still shows a Leaderboard tab; that reference is historical and must not be implemented.


**Acceptance criteria**

1. No acceptance criteria apply while the capability is deferred.

## DQ-CAP-032 — Private-by-default progress and account isolation

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Database |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-004`, `DQ-CAP-005` |
| Flows | `DQ-FLOW-001`, `DQ-FLOW-005`, `DQ-FLOW-018` |
| Screens | All authenticated surfaces |
| Verification types | `Database`, `RLS`, `Integration`, `Two-account`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A learner can read and write only their own account, progress, attempts, completions, XP, and consent records.
2. Isolation is enforced by row-level security at the database layer, not by client filtering.
3. A direct API call authenticated as one learner cannot read or modify another learner's rows, verified by a negative test.
4. No learner's display name, progress, or XP is visible to any other learner anywhere in the product.
5. Locally retained state is bound to the owning account and cleared or isolated on account transition.
6. Two-account testing on two devices confirms no cross-account exposure in any tested state.

## DQ-CAP-033 — Minimal data collection

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Product; Engineering; Legal |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-004`, `DQ-CAP-032` |
| Flows | `DQ-FLOW-003`, `DQ-FLOW-004`, `DQ-FLOW-018`, `DQ-FLOW-019` |
| Screens | `DQ-SCR-003`, `DQ-SCR-005`, `DQ-SCR-021`, `DQ-SCR-023` |
| Verification types | `Database`, `Manual`, `Privacy review` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. No surface requests bank credentials, account balances, transaction histories, credit reports, Social Security numbers, contacts, or precise location.
2. The complete set of collected fields is enumerated and each field has a stated purpose.
3. No field is collected because a historical prototype collected it.
4. The collected set matches `docs/supporting/PRIVACY_POLICY_DRAFT.md` and the store disclosures required by DQ-CAP-044.
5. Support and feedback surfaces discourage the inclusion of sensitive financial or identity information.
6. A privacy review of the collected set is recorded before beta.

## DQ-CAP-034 — Server-authoritative protected state

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Database |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-017`, `DQ-CAP-020`, `DQ-CAP-032` |
| Flows | `DQ-FLOW-010`, `DQ-FLOW-013`, `DQ-FLOW-014` |
| Screens | `DQ-SCR-011`, `DQ-SCR-014`, `DQ-SCR-016` |
| Verification types | `Database`, `RLS`, `Integration`, `Two-account`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Answer correctness, completion, XP, and the mistake allowance are determined server-side.
2. A client cannot declare an answer correct, mark a lesson complete, or set an XP total.
3. Protected writes occur through controlled operations that validate ownership and state before mutating.
4. A negative test attempting each client-side forgery is performed and recorded as failing to take effect.
5. Correct answers are not exposed to the client before evaluation in a way that would allow trivial inspection.

## DQ-CAP-035 — Screen-reader support

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Design; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002`, `DQ-CAP-016` |
| Flows | All flows |
| Screens | All active surfaces |
| Verification types | `Accessibility`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. The complete learning loop can be performed with VoiceOver and with TalkBack.
2. Account creation, sign-in, sign-out, profile editing, and account deletion are operable with both screen readers.
3. Every interactive control has a localized accessible label; icons are never unlabeled.
4. Focus order is logical on every surface and no surface traps focus.
5. Answer results, lesson completion, errors, and destructive confirmations are announced.
6. Decorative images are hidden from accessibility navigation and meaningful images carry localized descriptions.
7. Verification is performed on physical iOS and Android devices in both Spanish and English.

## DQ-CAP-036 — Scalable text and accessible interaction

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Design; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002` |
| Flows | All flows |
| Screens | All active surfaces |
| Verification types | `Accessibility`, `Device` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Font scaling is not disabled globally or on any individual surface.
2. At the largest supported system text size, no critical content, error, explanation, or action is clipped or unreachable.
3. Important text wraps rather than truncating where truncation would remove meaning.
4. Every interactive target is at least 48 by 48 points effective.
5. Long Spanish and English copy and long display names do not cause overlap or hidden controls.
6. Rotation does not crash any surface, and no interactive content sits under a safe-area inset.

## DQ-CAP-037 — Non-color feedback and reduced-motion respect

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Design; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-018`, `DQ-CAP-020` |
| Flows | `DQ-FLOW-011`, `DQ-FLOW-013` |
| Screens | `DQ-SCR-012`, `DQ-SCR-014` |
| Verification types | `Accessibility`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. No answer result, error, availability, or completion state is conveyed by color alone.
2. Each such state carries text, iconography, or both in addition to color.
3. Motion respects the system reduced-motion preference on both platforms.
4. No animation blocks navigation or delays the availability of the primary action.
5. Every state distinction that is perceivable in light appearance remains perceivable in dark appearance.
6. Haptics supplement but never replace visual or spoken feedback.

## DQ-CAP-038 — Copy completeness and financial-content accuracy

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Content; Product; Legal |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-002`, `DQ-CAP-003`, `DQ-CAP-013` |
| Flows | `DQ-FLOW-003`, `DQ-FLOW-011` |
| Screens | `DQ-SCR-003`, `DQ-SCR-012` |
| Verification types | `Content review`, `Manual`, `Localization` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. All beta-scope copy exists in complete Spanish and complete English in `docs/supporting/COPY_DECK.md`.
2. Every lesson has passed financial-accuracy review and the reviewer and date are recorded.
3. Content that varies by state, institution, household, tax status, or individual circumstance discloses that variation.
4. No content presents generalized education as individualized financial, tax, legal, credit, or investment advice.
5. No content makes accreditation, outcome, credit-improvement, or return claims.
6. No placeholder, lorem, or draft-marked copy remains in a beta build.

## DQ-CAP-039 — Loading, error, and offline recovery

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P0 |
| Accountable discipline | Engineering; Design |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-005`, `DQ-CAP-016`, `DQ-CAP-022` |
| Flows | All flows |
| Screens | All active surfaces, `DQ-SCR-024`, `DQ-SCR-026` |
| Verification types | `Integration`, `Device`, `Manual`, `Accessibility` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Loading, empty, and error are visually and semantically distinguishable on every surface.
2. Every failure state distinguishes definite failure from uncertain outcome, per `03_USER_FLOWS.md` section 5.2.
3. Offline read-only access is available only where account ownership can be determined safely, and is labeled as potentially stale.
4. Protected writes are unavailable offline and no write is queued as though accepted.
5. Lesson start and lesson completion are unavailable offline and the reason is stated.
6. Reconnection reconciles before protected writes are re-enabled.
7. No raw database, authentication, or network diagnostic text is ever shown to a learner.

## DQ-CAP-040 — Privacy-minimized diagnostics

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Engineering; Product |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-033` |
| Flows | `DQ-FLOW-019` |
| Screens | `DQ-SCR-023`, `DQ-SCR-026` |
| Verification types | `Manual`, `Privacy review` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. A critical failure can be diagnosed from sanitized technical context and a correlation identifier.
2. Routine logs contain no lesson answers, no explanation content, no display names, and no sensitive financial or identity data.
3. The complete set of logged fields is enumerated and privacy-reviewed before beta.
4. Diagnostic attachment to a support submission is optional and clearly described.
5. Log retention is bounded and the bound is stated in `07_DATABASE_AND_PRIVACY.md`.

## DQ-CAP-041 — Validation analytics

| Field | Value |
| --- | --- |
| Scope classification | APPROVED — EVENT SET DECISION REQUIRED |
| Implementation status | `BLOCKED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Engineering; Legal |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-033`, `DQ-CAP-040` |
| Flows | — |
| Screens | — |
| Verification types | `Database`, `Manual`, `Privacy review` |
| Evidence | None |
| Last verified | Never |

**Status note.** Classification reads `APPROVED`, but `02_MVP_SCOPE.md` section 14.5 states that the exact events, properties, retention, and consent treatment must be approved before implementation, and that external beta may not begin without an approved measurement plan. Blocking reason: the minimum event set is undefined. No analytics state is specified in `04_SCREEN_STATE_MATRIX.md`, and any consent surface this capability requires must be added there once approved. See conflict 7.


**Acceptance criteria**

1. The approved minimum event set is implemented and no event outside it is emitted.
2. Each event's properties, retention period, and consent treatment are approved before implementation.
3. No event carries sensitive financial or identity data.
4. The events are sufficient to assess comprehension, trust, completion, return, and critical failures.
5. Collected events match the store disclosures required by DQ-CAP-044.

## DQ-CAP-042 — Beta feedback and support channel

| Field | Value |
| --- | --- |
| Scope classification | BETA REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-010` |
| Flows | `DQ-FLOW-019` |
| Screens | `DQ-SCR-023` |
| Verification types | `Integration`, `Device`, `Manual` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. An external tester can report a problem, a point of confusion, or learning feedback from within the application.
2. A support contact path exists and is reachable in both languages.
3. The surface warns against including sensitive financial or identity information.
4. A retried submission does not create a duplicate ticket.
5. An unsent draft is not discarded silently.
6. No in-app messaging between learners exists.

## DQ-CAP-043 — External policy, support, and deletion surfaces

| Field | Value |
| --- | --- |
| Scope classification | LAUNCH REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Release; Legal |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-009`, `DQ-CAP-010` |
| Flows | `DQ-FLOW-017` |
| Screens | `DQ-SCR-020` |
| Verification types | `Manual`, `Release` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Public web resources publish privacy, terms, support, and account-deletion information.
2. An account-deletion path is reachable without installing the application, as required by store policy.
3. Each resource is available in Spanish and English.
4. Each resource is reachable at a stable published address referenced by the in-app links.
5. No full web-application parity is implied or provided.

## DQ-CAP-044 — Store disclosure alignment

| Field | Value |
| --- | --- |
| Scope classification | LAUNCH REQUIRED |
| Implementation status | `SPECIFIED` |
| Verification status | NOT VERIFIED |
| Priority | P1 |
| Accountable discipline | Product; Release; Legal |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-033`, `DQ-CAP-041`, `DQ-CAP-043` |
| Flows | — |
| Screens | — |
| Verification types | `Manual`, `Release`, `Privacy review` |
| Evidence | None |
| Last verified | Never |

**Acceptance criteria**

1. Apple privacy labels and Google Data Safety entries match the fields actually collected under DQ-CAP-033 and DQ-CAP-041.
2. Support metadata, contact information, and the deletion path in each store listing are accurate and reachable.
3. No disclosure claims a practice that is not implemented, and no implemented practice is undisclosed.
4. The disclosure set is re-verified against the shipping build before each store submission.
5. Approval of this capability requires the analytics decision blocking DQ-CAP-041 to be resolved first.

## DQ-CAP-045 — Time-zone preference

| Field | Value |
| --- | --- |
| Scope classification | APPROVED — PRECONDITION NOT MET |
| Implementation status | `BLOCKED` |
| Verification status | NOT VERIFIED |
| Priority | P2 |
| Accountable discipline | Product; Engineering |
| Owner | UNASSIGNED |
| Depends on | `DQ-CAP-028` |
| Flows | `DQ-FLOW-003`, `DQ-FLOW-016` |
| Screens | `DQ-SCR-003`, `DQ-SCR-018` |
| Verification types | `Integration`, `Database`, `Manual`, `Privacy review` |
| Evidence | None |
| Last verified | Never |

**Status note.** Classification reads `APPROVED`, but the capability applies only where a validated product rule requires local-day behavior, and DQ-CAP-028's boundary explicitly excludes time-zone dependency. Blocking reason: no approved rule currently requires local-day behavior, so collecting the field would violate DQ-CAP-033. Either DQ-CAP-028 adopts a local-day rule, or this capability collects nothing. See conflict 6.


**Acceptance criteria**

1. A time zone is collected only when a retained product rule requires local-day behavior.
2. The learner provides or confirms the value; it is never derived from precise location.
3. The purpose is explained at the point of collection.
4. The value is changeable from the profile.
5. If no retained rule requires local-day behavior, no time-zone field is collected or stored.

---

# 11. Beta-readiness rollup

External beta requires every `CORE MVP` and `BETA REQUIRED` capability to be `VERIFIED COMPLETE`, and every capability affecting the beta build to be resolved or excluded, per `02_MVP_SCOPE.md` section 9.

| Beta-entry condition | Current state | Blocking capabilities |
| --- | --- | --- |
| Every Core MVP and Beta Required capability has an approved capability ID | Met | — |
| All unresolved capabilities affecting the beta build are resolved or excluded | **Not met** | `DQ-CAP-041`, `DQ-CAP-045` (`DQ-CAP-028` deferred by `DQ-DEC-023`; `DQ-CAP-026` and `027` resolved by `DQ-DEC-015`) |
| Required user flows are approved | **Not met** | `03_USER_FLOWS.md` v0.2 is `DRAFT`; DQ-FLOW-013 is unblocked but the allowance-dependent flows remain incomplete |
| Required screen states are approved | **Not met** | `04_SCREEN_STATE_MATRIX.md` v0.2 is `DRAFT` |
| The implementation gate has been explicitly opened | **Not met** | Gate is `CLOSED` |
| A new learner can complete the full loop unaided | **Not met** | No implementation exists |
| Spanish and English core experiences are complete | **Not met** | `DQ-CAP-002`, `DQ-CAP-038`; Copy Deck not created |
| Beta curriculum floor of one complete lesson per unit is met | **Not met** | `DQ-CAP-013`, `DQ-CAP-038`; no lesson content exists |
| Progress persists across relaunch and sign-in | **Not met** | `DQ-CAP-022` |
| No unresolved gamification mechanic blocks basic learning | **Not met** | None unresolved since `DQ-DEC-015`; energy (`DQ-CAP-026`, `027`) is specified but not verified |
| Accounts are isolated from one another | **Not met** | `DQ-CAP-032`, `DQ-CAP-034` |
| In-app account deletion works as specified | **Not met** | `DQ-CAP-009` |
| Data collection matches documented disclosures | **Not met** | `DQ-CAP-033`; Privacy Policy draft not created |
| No unresolved P0 or P1 defects | Not assessable | No build exists |
| Clean environment setup is reproducible | Not assessable | No repository or migrations verified |
| Core loop passes VoiceOver and TalkBack | **Not met** | `DQ-CAP-035` |
| Two-account isolation testing passes | **Not met** | `DQ-CAP-032`; checklist not created |
| Approved validation metrics can be collected | **Not met** | `DQ-CAP-041` is blocked |
| A beta feedback channel and support contact exist | **Not met** | `DQ-CAP-042` |
| `BETA_TEST_PLAN.md` exists | **Not met** | Supporting document not created |

## 11.1 Capabilities required before beta

The following must be `VERIFIED COMPLETE` before external beta. None currently are.

| Capability ID | Capability | Class | Status |
| --- | --- | --- | --- |
| `DQ-CAP-001` | Language selection and persistence | CORE MVP | `SPECIFIED` |
| `DQ-CAP-002` | Complete bilingual experience | CORE MVP | `SPECIFIED` |
| `DQ-CAP-003` | Natural bilingual financial terminology | CORE MVP | `SPECIFIED` |
| `DQ-CAP-004` | Account registration | CORE MVP | `SPECIFIED` |
| `DQ-CAP-005` | Sign-in and session restoration | CORE MVP | `SPECIFIED` |
| `DQ-CAP-006` | Sign-out | CORE MVP | `SPECIFIED` |
| `DQ-CAP-007` | Password recovery | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-008` | Basic profile management | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-009` | In-app account deletion | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-010` | Policy, privacy, terms, and support access | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-011` | Policy-consent version record | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-012` | Structured learning path | CORE MVP | `SPECIFIED` |
| `DQ-CAP-013` | Published lesson availability | CORE MVP | `SPECIFIED` |
| `DQ-CAP-014` | Recommended next lesson | CORE MVP | `SPECIFIED` |
| `DQ-CAP-015` | Progress visibility | CORE MVP | `SPECIFIED` |
| `DQ-CAP-016` | Short interactive lesson delivery | CORE MVP | `SPECIFIED` |
| `DQ-CAP-017` | Answer selection and submission | CORE MVP | `SPECIFIED` |
| `DQ-CAP-018` | Immediate feedback and explanation | CORE MVP | `SPECIFIED` |
| `DQ-CAP-019` | Lesson exit and recovery | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-020` | Lesson completion and celebration | CORE MVP | `SPECIFIED` |
| `DQ-CAP-021` | Safe retry and duplicate protection | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-022` | Authoritative persistent progress | CORE MVP | `SPECIFIED` |
| `DQ-CAP-023` | Content-version compatibility | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-024` | XP reward | CORE MVP | `SPECIFIED` |
| `DQ-CAP-026` | Hearts and lesson gating (energy) | APPROVED | `SPECIFIED` |
| `DQ-CAP-027` | No-hearts refill (time-based energy refill) | APPROVED | `SPECIFIED` |
| `DQ-CAP-030` | Perfect-score completion rule | APPROVED | `SPECIFIED` |
| `DQ-CAP-032` | Private-by-default progress and account isolation | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-033` | Minimal data collection | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-034` | Server-authoritative protected state | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-035` | Screen-reader support | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-036` | Scalable text and accessible interaction | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-037` | Non-color feedback and reduced-motion respect | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-038` | Copy completeness and financial-content accuracy | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-039` | Loading, error, and offline recovery | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-040` | Privacy-minimized diagnostics | BETA REQUIRED | `SPECIFIED` |
| `DQ-CAP-042` | Beta feedback and support channel | BETA REQUIRED | `SPECIFIED` |

---

# 12. Launch-readiness rollup

Public launch requires every beta-entry requirement plus every `LAUNCH REQUIRED` capability to be `VERIFIED COMPLETE`, per `02_MVP_SCOPE.md` section 10.

| Capability ID | Capability | Status | Additional launch blocker |
| --- | --- | --- | --- |
| `DQ-CAP-043` | External policy, support, and deletion surfaces | `SPECIFIED` | External web resources do not exist |
| `DQ-CAP-044` | Store disclosure alignment | `SPECIFIED` | Depends on the unresolved analytics decision blocking `DQ-CAP-041` |

Additional launch blockers not attached to a single capability:

1. The public-launch curriculum floor is undefined. `02_MVP_SCOPE.md` section 14.1 records four options and no decision. Launch readiness cannot be evaluated until it is approved.
2. Store accounts, bundle identifiers, and build profiles are unverified. `12_RELEASE_AND_OPERATIONS.md` does not exist.
3. Beta validation evidence does not exist, so the Charter's validation criteria cannot be assessed.
4. `docs/supporting/CHANGELOG.md`, `STORE_METADATA_DRAFT.md`, `PRIVACY_POLICY_DRAFT.md`, and `METRICS_QUERIES.sql` do not exist.

---

# 13. Blocked-capability register

| Capability ID | Capability | Blocking reason | Document that must change | Resolution required before |
| --- | --- | --- | --- | --- |
| `DQ-CAP-041` | Validation analytics | The minimum event set, properties, retention period, and consent treatment are undecided | `02_MVP_SCOPE.md` section 14.5 | External beta, and store disclosure under `DQ-CAP-044` |
| `DQ-CAP-045` | Time-zone preference | No approved product rule requires local-day behavior, and `DQ-CAP-028`'s boundary excludes time-zone dependency | `02_MVP_SCOPE.md` section 14.4 | Any collection of a time-zone field |

`DQ-CAP-026` and `DQ-CAP-027` left this register on 2026-10-01 (`DQ-DEC-015`). `DQ-CAP-028` left it on 2026-11-09, deferred by `DQ-DEC-023` (section 14). `docs/supporting/DECISION_MEMO_2026-08-01.md` sets out options and a recommendation for each of the remaining decisions. No decision is recorded until it is approved and logged in `docs/supporting/DECISION_LOG.md`.

A blocked capability must not be implemented, designed, or included in a build. Removing a block requires a decision recorded in `docs/supporting/DECISION_LOG.md` and reflected in the governing document.

---

# 14. Deferred-capability register

| Capability ID | Capability | Reason deferred | Rule while deferred |
| --- | --- | --- | --- |
| `DQ-CAP-025` | Level progression | Not necessary to test the core learning promise | No level logic, display, or asset may appear in any build |
| `DQ-CAP-029` | Badges | Adds reward breadth without proving learning value | No badge rules, inventory, screens, or assets may appear in any build |
| `DQ-CAP-031` | Leaderboard | Adds privacy and social-comparison complexity without proving learning value | No leaderboard, ranking, or public profile exposure may appear in any build |
| `DQ-CAP-028` | Streaks | Deferred beyond the first external beta (`DQ-DEC-023`, 2026-11-09) | No streak calculation, display, `activity_days` write, or time-zone input in any build |

The Product and Engineering Foundation screen map still shows a Leaderboard tab, level-up surfaces, and badge surfaces. Those are historical references. Their presence in the Foundation does not authorize implementation, and `00_PROJECT_INDEX.md` must narrow the Foundation's authority over the screen map when `04_SCREEN_STATE_MATRIX.md` is approved.

---

# 15. Material conflicts recorded

These conflicts were found in the governing documents. They are recorded rather than resolved, per `00_PROJECT_INDEX.md` section 5.

| # | Conflict | Status | Treatment in this ledger |
| --- | --- | --- | --- |
| 1 | Six capabilities read `APPROVED` in the `02_MVP_SCOPE.md` registry while section 14 listed all six as unresolved open decisions | **RESOLVED** in `02_MVP_SCOPE.md` v0.2. Section 14 is now a decision record. Three new classifications distinguish "in scope" from "ready to build" | `DQ-CAP-030` is `SPECIFIED`; `DQ-CAP-026`, `DQ-CAP-027`, `DQ-CAP-028`, `DQ-CAP-041`, and `DQ-CAP-045` are `BLOCKED` for the specific reasons in section 13 |
| 2 | `03_USER_FLOWS.md` section 2 excluded hearts, refill, streaks, perfect-score completion, time zone, and analytics on the grounds that those capabilities were unresolved | **RESOLVED** in `03_USER_FLOWS.md` v0.2. Section 2 now distinguishes deferred capabilities from those approved in principle with a pending mechanism | The flows state learner-visible obligations without inventing mechanisms |
| 3 | DQ-FLOW-013 was marked `BLOCKED BY SCOPE DECISION` pending `DQ-CAP-030` | **RESOLVED** in `03_USER_FLOWS.md` v0.2. DQ-FLOW-013 is `FINAL FOR APPROVAL` and states the perfect-score rule, both threshold paths, and the pending allowance interaction | `DQ-CAP-030` is `SPECIFIED` |
| 4 | The `DQ-CAP-026` registry row had six columns where the header defines seven | **RESOLVED** in `02_MVP_SCOPE.md` v0.2. The boundary cell is restored and states that the allowance size, scope, and reset rule are not yet approved | `DQ-CAP-026` remains `BLOCKED` on the decision itself |
| 5 | `DQ-CAP-027`'s boundary named only prohibited mechanisms | **RESOLVED** 2026-10-01 by `DQ-DEC-015`: time-based refill is the permitted mechanism | `DQ-CAP-027` is `SPECIFIED` |
| 6 | `DQ-CAP-028`'s boundary excludes time-zone dependency while `DQ-CAP-045` exists to supply one | **OPEN** — recorded in `02_MVP_SCOPE.md` section 14.4 | `DQ-CAP-028` and `DQ-CAP-045` are `BLOCKED`; see decision memo decision 4 |
| 7 | `DQ-CAP-041`'s event set, properties, retention, and consent treatment are undefined | **OPEN** — recorded in `02_MVP_SCOPE.md` section 14.5 | `DQ-CAP-041` is `BLOCKED`; see decision memo decision 3 |
| 8 | The public-launch curriculum floor is undefined | **OPEN** — recorded in `02_MVP_SCOPE.md` section 14.1 | Recorded as a launch blocker in section 12 |
| 9 | The file named `04_SCREEN_STATE_MATRIX.md` v0.1 documented a different product | **RESOLVED** — superseded by v0.2; v0.1 moved to `Archive/` and the supersession registered in `00_PROJECT_INDEX.md` v0.2 | Screens cited here are DineroQuest `DQ-SCR-###` identifiers |
| 10 | The perfect-score rule makes a multi-mistake allowance functionally inert | **RESOLVED** 2026-10-01 by `DQ-DEC-015`: a wrong answer no longer ends the attempt; the question returns until answered correctly | `DQ-CAP-026` is `SPECIFIED` |

## 15.1 Proposed corrections

Corrections A, B, C, D, E, F, and G were **applied on 2026-08-01**. This section records what each did, so that the change is auditable rather than silent.

| Correction | Document | What was applied | Status |
| --- | --- | --- | --- |
| A | `02_MVP_SCOPE.md` section 14 | Rewritten from "Open scope decisions" to "Scope decision record". Each subsection now states what was decided, what remains undecided, and what may not be implemented meanwhile. A summary table was added. | Applied; v0.2 |
| B | `02_MVP_SCOPE.md` section 5, `DQ-CAP-026` | The missing seventh column was restored. It states that the allowance size, scope, and reset rule are not approved and that no deduction or gating may be implemented. | Applied; the underlying decision remains open |
| C | `02_MVP_SCOPE.md` section 5, `DQ-CAP-027` | The boundary now states explicitly that no permitted mechanism has been named, and notes that a per-attempt allowance would make retry the recovery. | Applied; the underlying decision remains open |
| D | `02_MVP_SCOPE.md` section 5, `DQ-CAP-028` and `DQ-CAP-045` | Both boundaries now name the conflict between them and defer to section 14.4. | Applied; the underlying decision remains open |
| E | `03_USER_FLOWS.md` section 2 | The nine exclusion bullets were replaced. Deferred capabilities remain excluded; approved-in-principle capabilities are described as learner-visible obligations with the mechanism marked pending. | Applied; v0.2 |
| F | `03_USER_FLOWS.md` sections 4, 6, 8, and 13 | DQ-FLOW-013 changed from `BLOCKED BY SCOPE DECISION` to `FINAL FOR APPROVAL`; the perfect-score rule, both threshold paths, and the pending allowance interaction were written into the flow; section 8 was restructured to separate deferred capabilities from pending-mechanism ones. | Applied; v0.2 |
| G | `00_PROJECT_INDEX.md` sections 7, 10, 14, and 18 | Registry rows 2 through 8 updated from `PLANNED` to their real draft states; a Foundation authority-narrowing table added; a rule added for documents filed under a canonical name that describe a different product; open actions reconciled. | Applied; v0.2 |

Two new classifications were introduced in `02_MVP_SCOPE.md` section 4 to make the distinction that caused the original conflict expressible: `APPROVED — MECHANISM DECISION REQUIRED` and `APPROVED — PRECONDITION NOT MET`. Both mean the capability is in scope and that nothing may be built yet. Without them, a reader had only `APPROVED` and `UNRESOLVED — NOT APPROVED`, neither of which described the actual situation.

---

# 16. Ledger maintenance rules

1. This ledger is updated when a capability changes status, gains evidence, gains or loses an owner, or is blocked or unblocked.
2. A status change without an evidence reference is permitted only for `NOT STARTED`, `SPECIFIED`, `BLOCKED`, `IN PROGRESS`, and `DEFERRED`.
3. `IMPLEMENTED — UNVERIFIED` requires a commit reference.
4. `VERIFIED COMPLETE` requires a complete evidence record for every acceptance criterion.
5. A regression demotes the capability and the demotion records its cause.
6. Acceptance criteria change only when the governing document changes, never to match what was built.
7. This ledger never expands scope. A capability that is not in `02_MVP_SCOPE.md` does not belong here.
8. This ledger is reviewed before implementation begins, before beta entry, and before public release.
9. Every AI handoff must state the ledger version it relied upon.
10. No AI system may promote a capability to `VERIFIED COMPLETE`.

---

# 17. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL` and it becomes the canonical implementation-status source.
2. `00_PROJECT_INDEX.md` must be updated to register its authority.
3. Named human owners must be assigned to every P0 and P1 capability.
4. The blocked capabilities in section 13 must be resolved before the capabilities they gate may be implemented.
5. The conflicts in section 15 must be resolved in their governing documents, with linked entries in `docs/supporting/DECISION_LOG.md`.
6. Approval does not open the implementation gate.
7. Application implementation remains prohibited until a human explicitly updates `00_PROJECT_INDEX.md` to state that the implementation gate is open.
