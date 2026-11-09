# DineroQuest Project Index

**Repository path:** `docs/00_PROJECT_INDEX.md`  
**Index version:** 0.6  
**Document status:** ACTIVE — CANONICAL  
**Last updated:** 2026-09-10  
**Current phase:** Controlled implementation — first vertical slice  
**Implementation gate:** OPEN (controlled Slice 01 only)

> **No human or AI contributor may begin application implementation merely because a prototype, design, roadmap, historical handoff, or generated code reference exists.** The gate is open only for the approved Slice 01 boundary and its documented controls.

---

## 1. Purpose of this index

This document is DineroQuest's mandatory project entry point and authority-routing layer. Every human and AI contributor must read it before performing project work.

This index:

- identifies which records are authoritative;
- determines which document governs each subject;
- defines required reading orders by contributor role;
- distinguishes active, temporary, planned, superseded, deprecated, and historical material;
- identifies the canonical implementation-status source;
- identifies where design, database, migration, QA, release, and AI-governance information belongs; and
- states whether application implementation is permitted.

This index does not reproduce the full product, architecture, design, database, privacy, testing, or release specifications assigned to other documents. Its purpose is to route contributors to the correct authority and prevent historical, incomplete, or outdated material from being mistaken for current project truth.

Until this draft receives explicit manual approval, it is not yet authoritative. Once approved, its status must be changed to `ACTIVE — CANONICAL` and its version and approval record must be updated.

---

## 2. Project snapshot

| Field | Current value |
|---|---|
| Public name | DineroQuest |
| Internal codename | `dineroquest` |
| Primary domain | `dineroquest.com` |
| Product category | Spanish-first, bilingual, gamified U.S. financial education |
| Initial platforms | iOS and Android through Expo/EAS |
| Current phase | Documentation Foundation and Decision Lock — Pre-Implementation |
| Current implementation status | Application implementation has not begun under the current project plan; no active DineroQuest repository or implementation state was verified for this index |
| Implementation-gate status | **CLOSED** |
| Index version | 0.3 |
| Index authority status | DRAFT — NOT YET AUTHORITATIVE; becomes ACTIVE — CANONICAL only after explicit manual approval |
| Last updated | 2026-08-01 |
| Verified current source documents | DineroQuest Product and Engineering Foundation; Original Emergent Handoff; drafts of documents 01 through 07 |
| Verified editable design-source location | `TBD — DESIGN SOURCE LOCATION NOT YET ESTABLISHED` |
| Verified repository structure | Not established from the available materials |

The current source boundary is documentation only. The available materials establish product and engineering direction and preserve prototype evidence, but they do not verify an active repository, migrations, environments, design workspace, developer accounts, store accounts, deployed infrastructure, current builds, or completed application implementation.

---

## 3. Current implementation gate

### 2026-11-09 authority update (`DQ-DEC-022`)

> **IMPLEMENTATION GATE: OPEN — CONTROLLED SLICE 01 AND BETA-CRITICAL WORK**
>
> The gate also covers beta-critical work: what is needed to meet `02_MVP_SCOPE.md` section 9 for a controlled external beta, limited to approved capability IDs and their specifications, plus `DQ-CAP-024`. `DQ-CAP-028` streaks are deferred for beta. This does not approve a beta, invite testers, publish policies, establish production, or record any verification result. Targets and sequencing: `docs/supporting/BETA_FAST_TRACK_PLAN.md`.

### 2026-09-10 current authority update

This update supersedes any older `DRAFT`, `PLANNED`, `CLOSED`, or pre-approval text in this index and its registry. Documents `00` through `13` now have active canonical status within their assigned subjects. The Product and Engineering Foundation is historical reference only unless a current canonical document explicitly incorporates a rule. `DQ-DEC-006` records the approved Slice 01 boundary and AI governance.

> **IMPLEMENTATION GATE: OPEN — CONTROLLED SLICE 01 ONLY**
>
> DineroQuest may implement only the approved first vertical slice. This does not establish a production environment, beta, public release, verification result, or permission to expand scope.

The gate remains closed until all of the following minimum conditions are satisfied:

1. All 14 canonical documents listed in this index have been created, reviewed, and approved to an implementation-ready standard.
2. The canonical documents contain no unresolved material contradictions affecting product scope, user behavior, data ownership, privacy, security, architecture, design, testing, release, or operations.
3. `docs/05_FEATURE_LEDGER.md` exists, is approved, and identifies the exact MVP capabilities permitted for implementation.
4. Architecture, database, Row Level Security, privacy, deletion, and data-freshness rules are sufficiently defined to govern implementation without relying on ad hoc interpretation.
5. Required user flows, failure paths, application states, loading states, empty states, offline states, and error states are documented.
6. The design system and screen-specific implementation handoff are complete enough to govern coding, responsive behavior, safe areas, scroll ownership, accessibility, copy, and asset use.
7. Testing, verification, evidence, and definition-of-done requirements are defined.
8. Release environments, Expo/EAS conventions, store requirements, ownership requirements, credential-management expectations, and operational controls are established.
9. Required supporting QA, migration, privacy, asset, content, decision, and operations records exist at the stage required by this index.
10. Relevant material has been migrated from the Product and Engineering Foundation into the approved canonical package, and the remaining temporary authority of the Foundation is explicit.
11. A cross-document conflict review has been completed and blocking conflicts have been resolved.
12. This index has received explicit manual approval and has been updated to state `IMPLEMENTATION GATE: OPEN`.

An AI recommendation, generated implementation plan, prototype, code sample, design export, roadmap milestone, or apparent repository readiness cannot open the gate. Opening the gate requires an explicit manual decision recorded through the canonical governance system.

---

## 4. Authority hierarchy

DineroQuest uses the following authority order:

1. **`docs/00_PROJECT_INDEX.md`** controls document routing, classifications, required reading order, subject ownership, and the implementation gate.
2. **Approved canonical documents** control their assigned subject areas.
3. **DineroQuest Product and Engineering Foundation** temporarily controls subjects that have not yet been migrated into an approved canonical document.
4. **Approved entries in `docs/supporting/DECISION_LOG.md`** control explicit decisions only when the entry is approved and linked from the appropriate canonical document or this index. An unlinked or unapproved entry is not independently authoritative.
5. **Supporting documents** provide operational detail, working material, evidence, drafts, checklists, or records. They do not override canonical documents.
6. **Historical documents** provide provenance and evidence only.
7. **Chat messages, AI responses, prompts, generated summaries, verbal recollections, design conversations, screenshots, and informal notes** are non-authoritative unless their decisions are incorporated into the canonical document system.

The following interpretation rules always apply:

- The newest file is not automatically the most authoritative.
- A recent AI answer does not override an older approved canonical document.
- A historical document never overrides an active canonical document.
- A supporting document cannot silently amend a canonical requirement.
- A design image does not override product, privacy, state, accessibility, data, architecture, or release requirements.
- A file name containing words such as “final,” “approved,” “current,” or “handoff” does not establish authority by itself.
- Authority depends on the document's registered classification, assigned subject, approval state, and relationship to this index.

### Current source-document authority

| Source | Current classification | Present authority |
|---|---|---|
| DineroQuest Product and Engineering Foundation | ACTIVE — TEMPORARY CANONICAL | Governs product and engineering subjects not yet migrated into approved canonical documents |
| Original Emergent Handoff | HISTORICAL REFERENCE | Provides prototype provenance and reusable evidence only; does not govern active architecture, privacy, security, deployment, or release operations |

Where the Product and Engineering Foundation conflicts with the Original Emergent Handoff, the Foundation currently controls.

---

## 5. Conflict-resolution rules

When two instructions appear inconsistent:

1. Follow the document assigned to the relevant subject in the Canonical Subject Map.
2. Follow the higher authority classification when classifications differ.
3. Do not silently choose between conflicting authoritative instructions.
4. Record material conflicts in `docs/supporting/DECISION_LOG.md` or in the unresolved-decisions section of the governing canonical document.
5. Do not implement disputed behavior until the conflict is resolved unless the governing canonical document explicitly classifies the conflict as non-blocking and defines the permitted interim behavior.
6. Historical documents may inform a decision but cannot make the decision.
7. Supporting evidence may prove or disprove a claim but cannot independently change a canonical requirement.
8. When two approved canonical documents overlap, stop and report the conflict. This index or a formally approved decision must clarify which document controls.

Evidence must be interpreted narrowly:

- QA evidence proves only what was tested at the recorded commit, build, environment, device, account state, and date.
- A roadmap does not prove implementation.
- A commit message does not prove verification.
- A code diff does not prove acceptance criteria were met.
- A design frame does not prove behavior for unshown states.
- A screenshot does not prove accessibility, privacy, data isolation, synchronization, or error handling.
- An AI-generated prompt, audit, summary, or response is not a project decision until incorporated into the canonical system.
- A successful migration execution does not prove repeatability, rollback safety, RLS correctness, or production readiness.
- A prototype behavior is not automatically approved MVP behavior.

Uncertainty must be surfaced rather than concealed. Missing authority, disputed requirements, unverified paths, and unsupported completion claims are project defects to resolve.

---

## 6. Required reading order

### 6.1 All contributors

1. `docs/00_PROJECT_INDEX.md`
2. `docs/01_PRODUCT_CHARTER.md`
3. `docs/02_MVP_SCOPE.md`
4. The canonical document governing the assigned task
5. `docs/05_FEATURE_LEDGER.md`
6. Applicable supporting files and current evidence

While a required canonical document remains `PLANNED — NOT YET CREATED` or `DRAFT — NOT YET AUTHORITATIVE`:

- use the Product and Engineering Foundation only for subjects it currently governs;
- use the Original Emergent Handoff only for prototype provenance specifically permitted by this index;
- do not infer missing decisions;
- report the missing authority before proceeding with work that depends on it; and
- do not begin application implementation while the implementation gate is closed.

### 6.2 ChatGPT

1. `docs/00_PROJECT_INDEX.md`
2. `docs/01_PRODUCT_CHARTER.md`
3. `docs/02_MVP_SCOPE.md`
4. `docs/05_FEATURE_LEDGER.md`
5. Applicable domain documents
6. `docs/13_AI_OPERATING_GUIDE.md`
7. `docs/supporting/DECISION_LOG.md`
8. Current evidence relevant to the task

ChatGPT's project role includes product strategy, architecture and privacy review, roadmap and sequencing, QA design, research, prompt construction, cross-workspace source-of-truth management, and critical review of Claude outputs. ChatGPT does not gain authority merely by producing an answer.

### 6.3 Claude Design

1. `docs/00_PROJECT_INDEX.md`
2. `docs/01_PRODUCT_CHARTER.md`
3. `docs/02_MVP_SCOPE.md`
4. `docs/03_USER_FLOWS.md`
5. `docs/04_SCREEN_STATE_MATRIX.md`
6. `docs/05_FEATURE_LEDGER.md`
7. `docs/09_DESIGN_SYSTEM.md`
8. `docs/10_DESIGN_HANDOFF.md`
9. `docs/supporting/COPY_DECK.md`
10. `docs/supporting/ASSET_REGISTRY.xlsx`
11. `docs/13_AI_OPERATING_GUIDE.md` or the current Claude Design adapter

Claude Design's role includes brand system, screen and state design, interaction specifications, responsive and accessibility annotations, and production-ready handoff. Design outputs remain non-authoritative until incorporated into the approved Design System or Design Handoff.

### 6.4 Claude Code

1. `docs/00_PROJECT_INDEX.md`
2. `docs/01_PRODUCT_CHARTER.md`
3. `docs/02_MVP_SCOPE.md`
4. `docs/03_USER_FLOWS.md`
5. `docs/04_SCREEN_STATE_MATRIX.md`
6. `docs/05_FEATURE_LEDGER.md`
7. `docs/06_ARCHITECTURE.md`
8. `docs/07_DATABASE_AND_PRIVACY.md`
9. `docs/08_DATA_FRESHNESS_CONTRACT.md`
10. `docs/09_DESIGN_SYSTEM.md`
11. `docs/10_DESIGN_HANDOFF.md`
12. `docs/11_TEST_STRATEGY.md`
13. `docs/12_RELEASE_AND_OPERATIONS.md`, when relevant
14. `docs/13_AI_OPERATING_GUIDE.md`
15. Applicable supporting QA, migration, decision, and operations files

Claude Code's role includes repository inspection, implementation, refactoring, tests, migrations, build configuration, verification, commits, and repository documentation. Claude Code must not perform these activities while the implementation gate is closed, except for documentation-only work explicitly permitted by the current task.

### 6.5 QA work

1. `docs/00_PROJECT_INDEX.md`
2. `docs/02_MVP_SCOPE.md`
3. `docs/03_USER_FLOWS.md`
4. `docs/04_SCREEN_STATE_MATRIX.md`
5. `docs/05_FEATURE_LEDGER.md`
6. `docs/08_DATA_FRESHNESS_CONTRACT.md`
7. `docs/10_DESIGN_HANDOFF.md`
8. `docs/11_TEST_STRATEGY.md`
9. Applicable QA checklists
10. Current build, commit, environment, device, and account-state evidence

QA conclusions must identify the exact evidence boundary. A test result cannot be generalized beyond the build and conditions actually tested.

### 6.6 Release work

1. `docs/00_PROJECT_INDEX.md`
2. `docs/05_FEATURE_LEDGER.md`
3. `docs/11_TEST_STRATEGY.md`
4. `docs/12_RELEASE_AND_OPERATIONS.md`
5. `docs/supporting/OWNER_ACTIONS.md`
6. Privacy materials
7. Store metadata
8. `docs/supporting/CHANGELOG.md`
9. Current QA evidence
10. `docs/supporting/BETA_TEST_PLAN.md`

Release work must stop when required evidence, ownership, environment, privacy, store, or account information is missing or unverified.

---

## 7. Canonical document registry

All paths below are repository-relative intended paths. Only the two source documents identified in this index were verified from the available materials. No active DineroQuest repository structure was verified.

| Order | Document | Governing purpose | Current status | Authority | Required before coding | Depends on | Supersedes or absorbs |
|---:|---|---|---|---|---|---|---|
| 1 | `docs/00_PROJECT_INDEX.md` | Project routing, authority hierarchy, reading order, registries, implementation gate | DRAFT — NOT YET AUTHORITATIVE | Becomes the canonical routing authority only after explicit manual approval | Yes | Verified source documents and manual approval | Replaces informal source-of-truth routing once approved |
| 2 | `docs/01_PRODUCT_CHARTER.md` | Product problem, promise, audience, principles, success definition, product-level privacy posture | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Project Index; Foundation | Absorbs relevant product identity, promise, user, and principle material from the Foundation |
| 3 | `docs/02_MVP_SCOPE.md` | Approved MVP capabilities, exclusions, boundaries, curriculum scope, deferrals | DRAFT — NOT YET AUTHORITATIVE (v0.1); contains an internal conflict between section 5 and section 14 | None until approved | Yes | Product Charter; Foundation; approved decisions | Absorbs MVP loop, scope, exclusions, and beta boundary from the Foundation |
| 4 | `docs/03_USER_FLOWS.md` | End-to-end user behavior, success paths, failure paths, recovery, navigation flows | DRAFT — NOT YET AUTHORITATIVE (v0.1); DQ-FLOW-013 marked blocked; section 2 exclusions superseded by later scope decisions | None until approved | Yes | Product Charter; MVP Scope; prototype evidence where approved | Absorbs approved flow material from the Foundation and selected prototype behavior from the Emergent handoff |
| 5 | `docs/04_SCREEN_STATE_MATRIX.md` | Complete screen, application, loading, empty, offline, error, accessibility, and edge states | DRAFT — NOT YET AUTHORITATIVE (v0.2); supersedes v0.1, which documented a different product | None until approved | Yes | User Flows; MVP Scope; Design System | Absorbs the Foundation state matrix and approved prototype-state evidence |
| 6 | `docs/05_FEATURE_LEDGER.md` | Canonical capability status, dependencies, acceptance criteria, evidence, verification, beta and launch readiness | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Product Charter; MVP Scope; User Flows; domain specifications | Replaces roadmaps, chat summaries, implementation plans, and informal status reports as the status authority |
| 7 | `docs/06_ARCHITECTURE.md` | Application architecture, service boundaries, state ownership, navigation, integration patterns, technical constraints | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Product Charter; MVP Scope; Foundation | Absorbs active architecture direction from the Foundation; rejects historical FastAPI/MongoDB authority unless explicitly adopted |
| 8 | `docs/07_DATABASE_AND_PRIVACY.md` | Postgres schema intent, Supabase Auth, RLS, privacy, account deletion, data ownership, controlled writes | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Architecture; Product Charter; MVP Scope; Foundation | Absorbs database, RLS, privacy, deletion, and account-ownership direction from the Foundation |
| 9 | `docs/08_DATA_FRESHNESS_CONTRACT.md` | Source of truth, caching, invalidation, synchronization, foreground refresh, offline behavior, idempotency expectations | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Architecture; Database and Privacy; User Flows | Absorbs data-freshness direction from the Foundation |
| 10 | `docs/09_DESIGN_SYSTEM.md` | Brand, tokens, typography, components, interaction rules, responsive behavior, accessibility, asset governance | PLANNED — NOT YET CREATED | None until approved | Yes | Product Charter; MVP Scope; Foundation; approved design decisions | Absorbs active design rules and approved tokens from the Foundation; may reuse prototype tokens as evidence |
| 11 | `docs/10_DESIGN_HANDOFF.md` | Screen-specific implementation design, states, annotations, asset references, deviations, version and approval records | PLANNED — NOT YET CREATED | None until approved | Yes | User Flows; Screen State Matrix; Design System; Copy Deck; Asset Registry | Replaces unversioned frames, screenshots, and prior design handoffs as implementation design authority |
| 12 | `docs/11_TEST_STRATEGY.md` | Test levels, required cases, QA evidence, environments, devices, verification rules, defect gates | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | MVP Scope; User Flows; Screen State Matrix; Architecture; Database and Privacy; Freshness Contract | Absorbs testing and definition-of-done requirements from the Foundation |
| 13 | `docs/12_RELEASE_AND_OPERATIONS.md` | Expo/EAS, environments, stores, account ownership, credentials, CI, release profiles, deployment and operational controls | PLANNED — NOT YET CREATED | None until approved | Yes | Architecture; Database and Privacy; Test Strategy; Foundation | Absorbs infrastructure, account, CI, release, and operational direction from the Foundation |
| 14 | `docs/13_AI_OPERATING_GUIDE.md` | AI roles, permissions, handoff standards, evidence rules, prompt discipline, canonical update procedures | DRAFT — NOT YET AUTHORITATIVE (v0.1) | None until approved | Yes | Project Index; all canonical document responsibilities | Replaces informal AI role allocations and prompt-specific governance once approved |

The Product and Engineering Foundation remains `ACTIVE — TEMPORARY CANONICAL` for any assigned subject until the corresponding canonical document is approved. Approval of a planned canonical document must be reflected in this registry before contributors rely on it as authoritative.

---

## 8. Canonical subject map

| Subject | Governing document |
|---|---|
| Project routing and authority | `docs/00_PROJECT_INDEX.md` |
| Product problem and principles | `docs/01_PRODUCT_CHARTER.md` |
| MVP capabilities and exclusions | `docs/02_MVP_SCOPE.md` |
| User behavior and failure paths | `docs/03_USER_FLOWS.md` |
| Screen and application states | `docs/04_SCREEN_STATE_MATRIX.md` |
| Capability status and evidence | `docs/05_FEATURE_LEDGER.md` |
| Application architecture | `docs/06_ARCHITECTURE.md` |
| Database, RLS, privacy and deletion | `docs/07_DATABASE_AND_PRIVACY.md` |
| Cache invalidation and synchronization | `docs/08_DATA_FRESHNESS_CONTRACT.md` |
| Brand and component rules | `docs/09_DESIGN_SYSTEM.md` |
| Screen-specific implementation design | `docs/10_DESIGN_HANDOFF.md` |
| Testing and verification | `docs/11_TEST_STRATEGY.md` |
| EAS, stores, environments and release | `docs/12_RELEASE_AND_OPERATIONS.md` |
| AI roles and operating rules | `docs/13_AI_OPERATING_GUIDE.md` |

Until an assigned canonical file is approved, the Product and Engineering Foundation temporarily governs that subject. The Foundation's temporary control does not convert its recommended paths, accounts, IDs, services, or operational states into verified existing resources.

---

## 9. Canonical status source

The planned canonical implementation-status file is:

```text
docs/05_FEATURE_LEDGER.md
```

Once created and approved, it will govern:

- capability IDs;
- capability descriptions;
- acceptance criteria;
- dependencies;
- priority;
- implementation status;
- verification status;
- evidence;
- last-verified date;
- verification type;
- beta readiness; and
- launch readiness.

The Feature Ledger must use this status vocabulary:

```text
NOT STARTED
SPECIFIED
BLOCKED
IN PROGRESS
IMPLEMENTED — UNVERIFIED
VERIFIED COMPLETE
DEFERRED
REMOVED
```

Interpretation rules:

- `IMPLEMENTED — UNVERIFIED` is not complete.
- `VERIFIED COMPLETE` requires evidence satisfying the approved acceptance criteria and Test Strategy.
- A roadmap, design frame, code diff, commit, pull request, screenshot, build artifact, prompt, or AI report cannot independently promote a capability to `VERIFIED COMPLETE`.
- Verification evidence must identify the relevant commit, build, environment, device or test surface, account state, date, and verification type.
- Until the Feature Ledger exists and is approved, implementation readiness must not be inferred.
- Before implementation begins, all approved MVP capabilities must have stable capability IDs and must be represented in the Feature Ledger.

---

## 10. Design-source locations

| Design information | Canonical or intended location | Current state |
|---|---|---|
| Canonical design rules | `docs/09_DESIGN_SYSTEM.md` | PLANNED — NOT YET CREATED |
| Screen and state behavior | `docs/04_SCREEN_STATE_MATRIX.md` | DRAFT v0.2 — NOT YET AUTHORITATIVE; defines `DQ-SCR-###` and `DQ-STATE-###` |
| Data freshness and synchronization | `docs/08_DATA_FRESHNESS_CONTRACT.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE |
| Screen implementation handoff | `docs/10_DESIGN_HANDOFF.md` | PLANNED — NOT YET CREATED |
| Approved asset records | `docs/supporting/ASSET_REGISTRY.xlsx` | PLANNED — NOT YET CREATED |
| Canonical copy | `docs/supporting/COPY_DECK.md` | PLANNED — NOT YET CREATED |
| Editable design-source workspace | `TBD — DESIGN SOURCE LOCATION NOT YET ESTABLISHED` | No verified location |
| Exported screenshots and reference images | TBD — export location and versioning convention not yet established | No verified location |
| Historical design exports | Proposed under `docs/historical/` when superseded | Proposed structure; no verified files or subpaths |

Design authority rules:

- A screenshot or design frame is not authoritative unless referenced by the approved Design Handoff.
- The Design Handoff must identify its version, approval state, capability IDs, applicable screen states, asset references, and deliberate deviations from the Design System.
- A visual export does not define unshown error, loading, empty, offline, accessibility, responsive, or destructive states.
- Canonical copy belongs in the Copy Deck and must be linked from the applicable Design Handoff or screen-state record.
- Production assets must be registered in the Asset Registry with an asset ID, source, version, approval status, intended surfaces, accessibility description, and authorship or license record.
- Superseded design exports must be classified as `HISTORICAL REFERENCE` or `SUPERSEDED` and preserved under the historical structure rather than left in an ambiguous current location.
- Claude Design outputs are proposals until approved through the canonical design documents.

---

## 11. Database and migration locations

The following paths are intended repository locations. Their existence has not been verified:

```text
Architecture:
docs/06_ARCHITECTURE.md

Database and privacy specification:
docs/07_DATABASE_AND_PRIVACY.md

Data freshness:
docs/08_DATA_FRESHNESS_CONTRACT.md

Supabase migrations:
supabase/migrations/

Supabase seed data:
supabase/seed.sql

Migration ledger:
docs/supporting/MIGRATION_LEDGER.md
```

Database test location:

```text
TBD — DATABASE TEST LOCATION NOT YET ESTABLISHED
```

Database and migration rules:

- SQL migrations are the executable history of database changes.
- `docs/07_DATABASE_AND_PRIVACY.md` governs intended database, RLS, privacy, deletion, and data-ownership behavior.
- `docs/08_DATA_FRESHNESS_CONTRACT.md` governs synchronization, caching, invalidation, and authoritative-state behavior.
- Dashboard-only schema changes are prohibited.
- A deployed schema change without a committed migration is noncompliant.
- An already-deployed migration must not be edited to conceal later changes; follow-up changes require a new migration.
- Historical MongoDB schemas, FastAPI endpoints, custom JWT behavior, and Emergent environment conventions are not active architecture.
- No migration is considered verified merely because it executed once.
- Migration verification must include reproducibility from a clean state, relevant schema assertions, RLS tests, seed compatibility where applicable, and recorded evidence.
- The migration ledger provides operational and evidentiary detail but cannot override the Database and Privacy specification.

---

## 12. Supporting document registry

All supporting paths below are intended under `docs/supporting/`. None were verified as existing in an active repository. Supporting documents cannot override canonical requirements.

| Document | Purpose | Classification | Governing canonical document | Current status | Authority level | Required by |
|---|---|---|---|---|---|---|
| `docs/supporting/DECISION_LOG.md` | Record material decisions, alternatives, rationale, approval, date, affected documents, and supersession links | Status support; Operational | `docs/00_PROJECT_INDEX.md` and the canonical document governing each decision | PLANNED — NOT YET CREATED | Supporting; an approved entry has delegated decision authority only when linked from the governing canonical document or index | Before implementation |
| `docs/supporting/COPY_DECK.md` | Maintain approved Spanish and English interface copy, error text, accessibility text, policy links, and content ownership | Design support | `docs/09_DESIGN_SYSTEM.md` and `docs/10_DESIGN_HANDOFF.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before implementation for all screens included in the first coding tranche; complete before beta |
| `docs/supporting/ASSET_REGISTRY.xlsx` | Track asset IDs, source files, versions, approval state, exports, usage, accessibility descriptions, and licenses | Design support; Evidentiary | `docs/09_DESIGN_SYSTEM.md` and `docs/10_DESIGN_HANDOFF.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before implementation for assets used in coding; complete for production assets before launch |
| `docs/supporting/MIGRATION_LEDGER.md` | Record migration purpose, dependencies, environments, execution evidence, verification, rollback or forward-fix notes | Operational; Evidentiary | `docs/07_DATABASE_AND_PRIVACY.md` and `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before the first schema migration and therefore before implementation involving the database |
| `docs/supporting/DEVICE_QA_CHECKLIST.md` | Define repeatable physical-device checks for iOS, Android, accessibility, layout, lifecycle, network, and localization | QA support | `docs/11_TEST_STRATEGY.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before device verification; required before beta |
| `docs/supporting/TWO_ACCOUNT_QA_CHECKLIST.md` | Define cross-account privacy, isolation, synchronization, session, and deletion tests | QA support | `docs/07_DATABASE_AND_PRIVACY.md`, `docs/08_DATA_FRESHNESS_CONTRACT.md`, and `docs/11_TEST_STRATEGY.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before multi-account verification; required before beta |
| `docs/supporting/BETA_TEST_PLAN.md` | Define beta cohort, recruitment, scenarios, feedback, metrics, defect handling, build promotion, and exit criteria | QA support; Release support | `docs/11_TEST_STRATEGY.md` and `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before external beta |
| `docs/supporting/METRICS_QUERIES.sql` | Provide reviewed queries for beta and product metrics without changing product or data-governance requirements | Data/analytics support; Evidentiary | `docs/01_PRODUCT_CHARTER.md`, `docs/07_DATABASE_AND_PRIVACY.md`, and `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before beta metrics reporting; required before launch evaluation |
| `docs/supporting/PRIVACY_POLICY_DRAFT.md` | Maintain the working privacy-policy text aligned to actual collection, use, retention, deletion, and disclosure practices | Legal draft; Release support | `docs/07_DATABASE_AND_PRIVACY.md` and `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting legal draft — non-canonical; does not replace legal review | Draft before implementation decisions that affect data collection; approved publication version required before beta or launch as determined by Release and Operations |
| `docs/supporting/STORE_METADATA_DRAFT.md` | Maintain app descriptions, screenshots plan, keywords, disclosures, support information, and listing text | Release support | `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before store submission; substantially complete before public launch |
| `docs/supporting/OWNER_ACTIONS.md` | Track human-only account, credential, enrollment, legal, domain, approval, and operational actions | Operational; Release support | `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Create before implementation if owner actions block environments or identifiers; maintain through beta and launch |
| `docs/supporting/CHANGELOG.md` | Record user-visible and operational changes by version or release | Release support; Evidentiary | `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Supporting — non-canonical | Before first distributable build; required for beta promotions and launch |

“Required before implementation” means the file must exist before the first activity that depends on it. It does not authorize implementation while the overall implementation gate remains closed.

---

## 13. AI adapter registry

| Adapter | Intended audience | Purpose | Governing source | Current status | Prohibited duplication |
|---|---|---|---|---|---|
| `CLAUDE.md` | Claude Code and repository-aware Claude sessions | Provide repository-specific operating instructions, required reading, commands, boundaries, and handoff expectations | `docs/00_PROJECT_INDEX.md` and `docs/13_AI_OPERATING_GUIDE.md` | PLANNED — NOT YET CREATED | Must not copy the full product, architecture, design, database, test, or release specifications; must not contain independent project decisions |
| `CHATGPT_CONTEXT.md` | ChatGPT project sessions | Point ChatGPT to the canonical package, current phase, evidence standards, and source-of-truth procedures | `docs/00_PROJECT_INDEX.md` and `docs/13_AI_OPERATING_GUIDE.md` | PLANNED — NOT YET CREATED | Must not become a parallel project charter, roadmap, status ledger, or architecture specification |
| `CLAUDE_DESIGN_CONTEXT.md` | Claude Design | Provide design-specific reading order, deliverable format, versioning, capability linkage, and handoff constraints | `docs/00_PROJECT_INDEX.md`, `docs/09_DESIGN_SYSTEM.md`, `docs/10_DESIGN_HANDOFF.md`, and `docs/13_AI_OPERATING_GUIDE.md` | PLANNED — NOT YET CREATED | Must not duplicate the full design system, screen-state matrix, copy deck, or product scope |

Adapter files must:

- point to the canonical documents;
- provide tool-specific instructions;
- avoid copying full project specifications;
- never become independent sources of product truth; and
- be updated when the Project Index or AI Operating Guide changes materially.

These adapters should not be created until `docs/13_AI_OPERATING_GUIDE.md` is sufficiently defined, unless a temporary adapter is clearly marked `DRAFT — NOT YET AUTHORITATIVE` and states that it cannot override canonical or temporary-canonical sources.

### AI role allocation

| System | Assigned role |
|---|---|
| ChatGPT | Product strategy; architecture and privacy review; roadmap and sequencing; QA design; research; prompt construction; cross-workspace source-of-truth management; critical review of Claude outputs |
| Claude Design | Brand system; screen and state design; interaction specifications; responsive and accessibility annotations; production-ready handoff |
| Claude Code | Repository inspection; implementation; refactoring; tests; migrations; build configuration; verification; commits; repository documentation |
| Claude Chat | Miscellaneous or exploratory work when needed; never an independent source of project authority |

Role allocation defines responsibility, not authority. Outputs become authoritative only through the canonical document system.

---

## 14. Historical and non-authoritative material

### 14.1 Original Emergent Handoff

**Status:** HISTORICAL REFERENCE

The Original Emergent Handoff may be used as evidence for:

- original prototype screen behavior;
- original Expo Router structure;
- exact test IDs;
- original design tokens;
- initial lesson IDs;
- initial badge IDs;
- prototype gamification rules;
- prototype interaction details; and
- evidence of what Emergent generated or represented as generated.

It is not authoritative for:

- backend architecture;
- authentication;
- database architecture;
- privacy enforcement;
- environment configuration;
- hosting;
- deployment;
- migration strategy;
- release operations; or
- security architecture.

Its FastAPI implementation, MongoDB model, custom JWT approach, Emergent filesystem paths, inaccessible source tarball reference, supervisor commands, environment restrictions, and hosting assumptions are historical only unless a future approved canonical decision explicitly adopts a specific element.

Prototype test IDs, interaction details, lesson IDs, badge IDs, and design tokens may be reused only after the appropriate canonical document adopts them. Their presence in the handoff does not make them current requirements.

### 14.2 DineroQuest Product and Engineering Foundation

**Status:** ACTIVE — TEMPORARY CANONICAL

The Foundation currently governs subjects not yet migrated into approved canonical documents, including product identity and promise, intended user, MVP loop, initial scope and exclusions, privacy principles, account ownership, Supabase and Postgres direction, package and bundle identifiers, infrastructure conventions, design rules, architecture, database and RLS direction, data freshness, testing, release profiles, and definition of done.

The Foundation is temporary. As each subject is migrated and approved in its assigned canonical document:

- the canonical document becomes controlling for that subject;
- the Foundation must no longer be updated independently for that subject;
- any remaining temporary authority must be narrowed and recorded in this index; and
- after all relevant material is migrated, the Foundation must be reclassified as `HISTORICAL REFERENCE` or `SUPERSEDED` and preserved for provenance.

Foundation authority is narrowed on approval of each draft as follows. Until the corresponding document is approved, the Foundation continues to govern the subject.

| Foundation subject | Narrowed by | On approval of that document, the Foundation ceases to govern |
|---|---|---|
| Screen map, complete state matrix, interaction rules, safe-area rules, scroll ownership | `docs/04_SCREEN_STATE_MATRIX.md` | Screen inventory, required states, scroll ownership. Its Leaderboard tab, level-up surface, and badge surfaces become historical only. |
| Definition of done, status reporting, beta and launch gates | `docs/05_FEATURE_LEDGER.md` | Capability status, acceptance criteria, evidence, readiness |
| Architecture, navigation structure, state management, error handling, environment variables, repository structure | `docs/06_ARCHITECTURE.md` | Client architecture and environment separation |
| Database schema, gamification authority, RLS and privacy matrix, migration process | `docs/07_DATABASE_AND_PRIVACY.md` | Schema, authorization, privacy, retention, deletion, migration conventions |
| Data-freshness strategy, source of truth, client cache, refresh behavior | `docs/08_DATA_FRESHNESS_CONTRACT.md` | Cache keys, invalidation, staleness, offline rules, reconciliation |
| Testing strategy and definition of done | `docs/11_TEST_STRATEGY.md` | Test levels, evidence, QA suites, defect gates, definition of verified |
| Informal AI role allocation and prompt conventions | `docs/13_AI_OPERATING_GUIDE.md` | AI roles, permissions, handoffs, evidence rules, scope discipline |

The Foundation's schema includes `timezone`, `current_level`, `leaderboard_enabled`, `badges`, and `user_badges`. `docs/07_DATABASE_AND_PRIVACY.md` deliberately does not create them, because the governing capabilities are deferred or blocked. Their presence in the Foundation is not authority to create them.

### 14.3 Treatment of other records

| Material type | Required treatment when current | Required treatment when superseded or obsolete |
|---|---|---|
| Old roadmaps | Non-authoritative planning input unless incorporated into a canonical document | Mark `HISTORICAL REFERENCE` or `SUPERSEDED`; preserve under `docs/historical/` |
| Superseded product specifications | Must not be used once a controlling canonical specification is approved | Mark `SUPERSEDED`; identify the replacing document |
| Previous design handoffs | Usable only when explicitly identified as the active approved version in `docs/10_DESIGN_HANDOFF.md` | Mark `SUPERSEDED` or `HISTORICAL REFERENCE`; preserve version and approval history |
| Old QA reports | Evidence limited to their recorded build, commit, environment, device, account state, and date | Mark `HISTORICAL REFERENCE`; never treat as proof of the current build |
| Prior status summaries | Non-authoritative unless reconciled into the Feature Ledger | Mark `HISTORICAL REFERENCE` or `SUPERSEDED` |
| AI-generated audits | Review input only; findings require verification and canonical incorporation | Mark `HISTORICAL REFERENCE` after use; never use as independent status authority |
| Prompt files | Operational instructions for a specific task; not project truth | Preserve as `HISTORICAL REFERENCE` when useful; never treat as a decision record |
| Completed implementation plans | Planning evidence only; completion must be proved in the Feature Ledger | Mark `HISTORICAL REFERENCE` or `SUPERSEDED` |
| Outdated store checklists | Non-authoritative if they conflict with current Release and Operations requirements | Mark `SUPERSEDED` or `DEPRECATED` and identify replacement |
| Old database diagrams | Non-authoritative unless linked from the active Database and Privacy specification | Mark `HISTORICAL REFERENCE` or `SUPERSEDED` |
| A document filed under a canonical name that describes a different product | Not authority for this project under any circumstance; report immediately and do not use | Move to `docs/historical/` or return it to the project it belongs to; record the supersession in this index |
| Chat exports | Source material only; not canonical | Preserve only when useful as `HISTORICAL REFERENCE` |
| Screenshots without version or approval records | Visual evidence only; cannot govern behavior or state | Mark `HISTORICAL REFERENCE` or leave outside active design locations until classified |

Historical records should not be deleted merely because they are no longer authoritative. They should be clearly labeled and separated from active material so that provenance is preserved without creating authority confusion.

---

## 15. Intended repository locations

The following is a **proposed structure**. No active repository structure was verified from the available materials.

```text
docs/
├── 00_PROJECT_INDEX.md
├── 01_PRODUCT_CHARTER.md
├── 02_MVP_SCOPE.md
├── 03_USER_FLOWS.md
├── 04_SCREEN_STATE_MATRIX.md
├── 05_FEATURE_LEDGER.md
├── 06_ARCHITECTURE.md
├── 07_DATABASE_AND_PRIVACY.md
├── 08_DATA_FRESHNESS_CONTRACT.md
├── 09_DESIGN_SYSTEM.md
├── 10_DESIGN_HANDOFF.md
├── 11_TEST_STRATEGY.md
├── 12_RELEASE_AND_OPERATIONS.md
├── 13_AI_OPERATING_GUIDE.md
├── supporting/
└── historical/
```

**Structure classification:** Proposed structure — not verified current structure.

The Product and Engineering Foundation contains a broader recommended repository layout, but a recommendation does not prove that the repository or paths exist. Before any repository-aware task claims a path exists, the contributor must inspect the actual repository.

Repository-location rules:

- Use repository-relative paths in canonical and supporting documents.
- Reuse coherent established paths when an actual repository is available and verified.
- Do not create parallel directories for the same authority type without updating this index.
- Do not present a proposed path as an existing path.
- Material path changes must be reflected in this index and in affected adapters.
- Historical records should be moved or registered under `docs/historical/` when superseded, without erasing provenance.

---

## 16. Index maintenance rules

1. This index must be updated when a canonical document is created, renamed, approved, superseded, deprecated, or changes authority.
2. New canonical files must be registered here before contributors rely on them.
3. Material path changes must be reflected here.
4. This index should route readers rather than reproduce detailed specifications assigned to other documents.
5. Stale links, incorrect classifications, ambiguous authority, and unverified paths presented as current are project defects.
6. This index must be reviewed before implementation begins.
7. This index must be reviewed before beta entry.
8. This index must be reviewed before public release.
9. Every AI handoff should identify the index version it relied upon.
10. A change to the implementation gate requires explicit manual approval.
11. The implementation gate cannot be opened merely because an AI recommends opening it.
12. Historical records should not be deleted merely because they are no longer authoritative.
13. When a canonical document absorbs material from the Foundation, this index must narrow the Foundation's temporary authority accordingly.
14. When an approved decision changes a canonical requirement, the governing canonical document must be updated or explicitly linked to the decision before the change is treated as current project truth.
15. Index versions should change whenever authority routing, gate status, required reading, document classifications, or material repository locations change.

---

## 17. AI operating instructions

All AI systems working on DineroQuest must follow these instructions:

1. Read this index first.
2. Follow the reading order for the assigned role and task.
3. Do not assume a referenced document, path, repository, account, workspace, migration, environment, build, or implementation exists.
4. Do not treat historical material as active architecture or current product truth.
5. Do not begin application implementation while the implementation gate is closed.
6. Do not claim device, build, privacy, security, migration, feature, or release verification without evidence.
7. Do not expand product scope without updating and approving the appropriate canonical document.
8. Do not silently resolve conflicts between authoritative files.
9. Report missing authority, contradictions, unverified assumptions, and uncertainty.
10. Update project status only through designated canonical files, principally the approved Feature Ledger.
11. Do not turn chat summaries, prompts, adapters, audits, or handoffs into independent sources of truth.
12. Do not infer completion from code presence alone.
13. Do not infer that a design is approved because it is visually complete.
14. Do not infer that a database change is compliant because it executed successfully once.
15. Do not infer that a roadmap item is implemented because its target date passed.
16. Preserve capability IDs, decision links, evidence boundaries, and version references in every substantive handoff.
17. When required authority is missing, stop the affected decision or implementation work and identify the exact document or approval needed.

AI systems may assist with drafting, analysis, design, implementation, and verification within their assigned roles, but only humans may provide the explicit manual approval required to open the implementation gate.

---

## 18. Open documentation actions

| Action | Current state | Gate relevance | Completion condition |
|---|---|---|---|
| Approve `docs/00_PROJECT_INDEX.md` | DRAFT — NOT YET AUTHORITATIVE | Blocking | Explicit manual approval; status changed to ACTIVE — CANONICAL; version and date recorded |
| Create and approve `docs/01_PRODUCT_CHARTER.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Explicit manual approval |
| Create and approve `docs/02_MVP_SCOPE.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created; **internal conflict between section 5 and section 14 must be resolved** | Blocking | Conflict resolved and explicit manual approval |
| Create and approve `docs/03_USER_FLOWS.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created; **DQ-FLOW-013 blocked and section 2 exclusions outdated** | Blocking | Flows revised for the approved gamification decisions, DQ-FLOW-013 unblocked, and explicit manual approval |
| Create and approve `docs/04_SCREEN_STATE_MATRIX.md` | DRAFT v0.2 — NOT YET AUTHORITATIVE; created; supersedes the misfiled v0.1 | Blocking | Assumptions confirmed and explicit manual approval |
| Create and approve `docs/05_FEATURE_LEDGER.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Named owners assigned to every P0 and P1 capability and explicit manual approval |
| Create and approve `docs/06_ARCHITECTURE.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Open architectural decisions resolved and explicit manual approval |
| Create and approve `docs/07_DATABASE_AND_PRIVACY.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Open data decisions resolved, privacy draft reconciled, and explicit manual approval |
| Create and approve `docs/08_DATA_FRESHNESS_CONTRACT.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Open freshness decisions resolved and explicit manual approval |
| Create and approve `docs/09_DESIGN_SYSTEM.md` | PLANNED — NOT YET CREATED | Blocking | Brand, tokens, components, interaction, responsive, and accessibility rules established |
| Create and approve `docs/10_DESIGN_HANDOFF.md` | PLANNED — NOT YET CREATED | Blocking | Screen-specific implementation design and versioned approvals established |
| Create and approve `docs/11_TEST_STRATEGY.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Supporting QA checklists created, reviewers named, and explicit manual approval |
| Create and approve `docs/12_RELEASE_AND_OPERATIONS.md` | PLANNED — NOT YET CREATED | Blocking | Environment, EAS, store, ownership, credential, CI, and release rules established |
| Create and approve `docs/13_AI_OPERATING_GUIDE.md` | DRAFT v0.1 — NOT YET AUTHORITATIVE; created | Blocking | Open AI-governance decisions resolved and explicit manual approval |
| Establish the editable design-source location | Not established | Blocking for design handoff completion | Location verified and registered without inventing a workspace |
| Establish the repository structure | Not established | Blocking | Actual repository inspected; current paths registered; proposed paths reconciled |
| Create `docs/supporting/DECISION_LOG.md` | PLANNED — NOT YET CREATED | Blocking | Decision schema, approval rules, linkage, and supersession method established |
| Create supporting QA checklists | PLANNED — NOT YET CREATED | Required before beta; relevant portions may block implementation-ready QA design | Device and two-account checklists approved under Test Strategy |
| Create `docs/supporting/ASSET_REGISTRY.xlsx` | PLANNED — NOT YET CREATED | Blocking for asset-dependent implementation | Asset governance structure exists and all implementation assets are registered |
| Create `docs/supporting/MIGRATION_LEDGER.md` | PLANNED — NOT YET CREATED | Blocking before database implementation | Ledger exists before the first migration and follows canonical database rules |
| Create privacy and store drafts | PLANNED — NOT YET CREATED | Privacy draft may block data decisions; both required before relevant beta or launch stage | Drafts align with actual approved product, data, and release behavior |
| Create `docs/supporting/COPY_DECK.md` | PLANNED — NOT YET CREATED | Blocking for implementation of affected screens | Approved bilingual copy exists for implementation scope |
| Create `docs/supporting/OWNER_ACTIONS.md` | PLANNED — NOT YET CREATED | Blocking where human account or ownership actions affect implementation | Human-only actions, dependencies, and evidence requirements documented |
| Create `docs/supporting/CHANGELOG.md` | PLANNED — NOT YET CREATED | Required before first distributable build | Versioned change-record process established |
| Create `docs/supporting/BETA_TEST_PLAN.md` | PLANNED — NOT YET CREATED | Required before external beta | Cohort, test cycle, metrics, feedback, promotion, and exit rules approved |
| Create `docs/supporting/METRICS_QUERIES.sql` | PLANNED — NOT YET CREATED | Required before beta evaluation | Queries reviewed for accuracy, privacy, and alignment with product metrics |
| Migrate relevant material out of the Foundation | Not started under this canonical package | Blocking | Each subject moved into its assigned approved canonical document and Foundation authority narrowed |
| Preserve the misfiled Capacity Cue screen-state matrix outside the DineroQuest canonical set | Moved to `Archive/04_SCREEN_STATE_MATRIX_CapacityCue_v0.1.md`; superseded for DineroQuest purposes by v0.2 | Required for provenance | Classified `HISTORICAL REFERENCE`, or returned to the Capacity Cue project |
| Preserve the Emergent handoff as historical evidence | Source verified; repository location not established | Required for provenance | Stored under the historical structure and clearly classified HISTORICAL REFERENCE |
| Create thin AI adapter files after the AI Operating Guide is established | PLANNED — NOT YET CREATED | Required before routine multi-agent execution | Adapters point to canonical sources and contain no duplicated independent truth |
| Perform a cross-document conflict review | Partially complete; nine material conflicts are recorded in `docs/04_SCREEN_STATE_MATRIX.md` section 15 and `docs/05_FEATURE_LEDGER.md` section 15, with drafted corrections A through G | Blocking | Material contradictions resolved or explicitly classified and recorded |
| Explicitly decide when the implementation gate may open | Not permitted yet | Final blocking decision | All gate conditions met and a human explicitly changes this index to IMPLEMENTATION GATE: OPEN |

Until these blocking actions are complete and the gate is manually opened, DineroQuest remains in **Documentation Foundation and Decision Lock — Pre-Implementation**.
