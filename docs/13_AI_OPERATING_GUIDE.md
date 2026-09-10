```text
Document: 13_AI_OPERATING_GUIDE.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.2
Last updated: 2026-09-10
Governing index: 00_PROJECT_INDEX.md
Applies to: ChatGPT, Claude Chat, Claude Design, Claude Code, and any other AI system working on DineroQuest
Implementation gate: OPEN (controlled Slice 01 only)
```

## Controlled Slice 01 governance update — 2026-09-10

The current phase is **Controlled implementation — first vertical slice**. The gate is open only as documented in `DQ-DEC-006`. Claude Code works on a `slice-01/...` branch; no push or merge to `main` occurs without Hector's review. Each AI-assisted implementation commit includes `Assisted-by: Claude Code`, and each session is recorded in `docs/supporting/AI_EXECUTION_LOG.md`. The adapter at repository root `CLAUDE.md` provides navigation only and does not override this guide.

# 1. Purpose

This document tells every AI system working on DineroQuest what it is for, what it must read, what it may decide, what it must never claim, and how to hand off.

It exists because the most likely way this project fails is not a bad line of code. It is an AI system — or a human reading one — treating a plausible output as an approved decision: a roadmap read as status, a design frame read as behavior, a generated plan read as authorization, a confident summary read as verification.

Everything below is downstream of one rule:

> **Producing an output does not confer authority. A decision becomes project truth only by being written into an approved canonical document by a human.**

---

# 2. What is true right now

Read this before doing anything else.

| Fact | Value |
| --- | --- |
| Project phase | Documentation Foundation and Decision Lock — Pre-Implementation |
| Implementation gate | **CLOSED** |
| Application code may be written | **No** |
| Repository verified to exist | No |
| Supabase project, Expo project, environments, builds verified | No |
| Capabilities implemented | None |
| Capabilities verified | None |
| Canonical documents approved | **None.** Every document is `DRAFT — NOT YET AUTHORITATIVE` |

If you are about to write application code, stop. If you are about to say a feature works, stop. If you are about to assume a file, path, account, or environment exists, stop and check.

---

# 3. Roles

Role defines responsibility. It does not confer authority.

| System | Responsible for | Never |
| --- | --- | --- |
| **ChatGPT** | Product strategy; architecture and privacy review; sequencing; QA design; research; prompt construction; critical review of Claude outputs | Never approves scope, opens the gate, or records verification |
| **Claude Design** | Brand system; screen and state design; interaction, responsive, and accessibility annotations; production-ready handoff | Never decides product scope, invents a state not in `04_SCREEN_STATE_MATRIX.md`, or treats a frame as approved |
| **Claude Code** | Repository inspection; implementation; refactoring; tests; migrations; build configuration; verification runs; commits; repository documentation | Never implements while the gate is closed, never claims device verification without device evidence, never promotes a ledger entry |
| **Claude Chat** | Exploratory and miscellaneous work; drafting; analysis | Never an independent source of project truth |

An AI system may draft anything. It may approve nothing.

---

# 4. Required reading

Read in order. Do not skip because a document seems familiar; versions change.

**Everyone, every task:** `00_PROJECT_INDEX.md` → `01_PRODUCT_CHARTER.md` → `02_MVP_SCOPE.md` → the document governing your task → `05_FEATURE_LEDGER.md`.

| Role | Additional required reading |
| --- | --- |
| ChatGPT | `13_AI_OPERATING_GUIDE.md`; `DECISION_LOG.md`; the domain document for the task |
| Claude Design | `03_USER_FLOWS.md`; `04_SCREEN_STATE_MATRIX.md`; `09_DESIGN_SYSTEM.md`; `10_DESIGN_HANDOFF.md`; `COPY_DECK.md`; `ASSET_REGISTRY.xlsx` |
| Claude Code | `03` through `12` as applicable, and always `04`, `05`, `06`, `07`, `08`, `11` |
| QA work | `02`, `03`, `04`, `05`, `08`, `10`, `11`, and the applicable checklists |
| Release work | `05`, `11`, `12`, `OWNER_ACTIONS.md`, privacy materials, store metadata, `CHANGELOG.md` |

If a required document is `PLANNED — NOT YET CREATED` or `DRAFT`, say so, use the Foundation only for subjects it still governs, and do not infer the missing content.

---

# 5. The canonical documents

| Document | Governs | Current |
| --- | --- | --- |
| `00_PROJECT_INDEX.md` | Routing, authority, reading order, the gate | DRAFT v0.2 |
| `01_PRODUCT_CHARTER.md` | Identity, user, principles, loop, validation | DRAFT v0.1 |
| `02_MVP_SCOPE.md` | Which capabilities exist; boundaries; decisions | DRAFT v0.2 |
| `03_USER_FLOWS.md` | End-to-end behavior, failure and recovery paths | DRAFT v0.2 |
| `04_SCREEN_STATE_MATRIX.md` | Screens and required states | DRAFT v0.2 |
| `05_FEATURE_LEDGER.md` | Status, acceptance criteria, evidence | DRAFT v0.2 |
| `06_ARCHITECTURE.md` | Client architecture, layering, environments | DRAFT v0.1 |
| `07_DATABASE_AND_PRIVACY.md` | Schema, RLS, privacy, retention, deletion | DRAFT v0.1 |
| `08_DATA_FRESHNESS_CONTRACT.md` | Caching, invalidation, staleness, reconciliation | DRAFT v0.1 |
| `09_DESIGN_SYSTEM.md` | Tokens, components, accessibility rules | Not yet created |
| `10_DESIGN_HANDOFF.md` | Screen-specific implementation design | Not yet created |
| `11_TEST_STRATEGY.md` | Test levels, evidence, definition of verified | DRAFT v0.1 |
| `12_RELEASE_AND_OPERATIONS.md` | EAS, stores, credentials, release, incidents | Not yet created |
| `13_AI_OPERATING_GUIDE.md` | This document | DRAFT v0.1 |

## 5.1 Identifiers

Use identifiers, not names. A name is ambiguous; an identifier is not.

| Prefix | Defined in | Count |
| --- | --- | --- |
| `DQ-CAP-###` | `02_MVP_SCOPE.md` | 45 |
| `DQ-FLOW-###` | `03_USER_FLOWS.md` | 19 |
| `DQ-SCR-###` | `04_SCREEN_STATE_MATRIX.md` | 30 |
| `DQ-STATE-###` | `04_SCREEN_STATE_MATRIX.md` | 93 |

Never invent an identifier. Never renumber one. Never reuse a removed or deferred one. If work needs an identifier that does not exist, that is a scope-change request, not a numbering problem.

---

# 6. Handling conflicts

When two instructions disagree:

1. Follow the document assigned to that subject in the Canonical Subject Map.
2. If classifications differ, follow the higher classification.
3. **Do not silently choose.** Record the conflict and report it.
4. Do not implement disputed behavior.
5. A historical document may inform a decision; it cannot make one.
6. If two approved canonical documents overlap, stop and report.

Report a conflict in this shape:

```text
CONFLICT
Documents: <file A section X> vs <file B section Y>
A says: <quote or precise paraphrase>
B says: <quote or precise paraphrase>
Affected: <DQ-CAP / DQ-FLOW / DQ-SCR / DQ-STATE identifiers>
Blocking: <what cannot proceed>
Resolution needed from: <which document must change>
```

A worked example of the standard: while writing acceptance criteria for `DQ-CAP-026` and `DQ-CAP-030`, it emerged that a perfect-score completion rule makes a multi-mistake allowance functionally inert. That is now conflict 10 in `05_FEATURE_LEDGER.md` section 15 and section 14.2 of `02_MVP_SCOPE.md`. It was not resolved by picking one — it was recorded, and a decision memo was written for the human.

---

# 7. Reporting uncertainty

Uncertainty is a finding, not a failure. Concealed uncertainty is the failure.

Say so, explicitly, when:

- a required document does not exist or is still a draft;
- a path, repository, account, environment, or build has not been verified;
- two sources disagree;
- a capability is `BLOCKED` or `DEFERRED`;
- evidence does not exist for a claim you are about to make;
- a request would expand scope; or
- you inferred something rather than reading it.

Never resolve uncertainty by choosing the more plausible option and moving on. Never present an inference in the same voice as a verified fact.

Prohibited phrasings, and what to say instead:

| Do not say | Say |
| --- | --- |
| "The repository is at `dineroquest-app/`." | "`06_ARCHITECTURE.md` proposes `dineroquest-app/`. No repository has been verified." |
| "This feature is implemented." | "`05_FEATURE_LEDGER.md` records `DQ-CAP-0NN` as `SPECIFIED`. No implementation exists." |
| "I tested it on device." | Nothing — unless you have device evidence, which an AI system cannot produce. |
| "This should work." | "This is unverified. Verification requires <type> per `11_TEST_STRATEGY.md`." |
| "I updated the status." | "I propose this status change. A human must record it." |

---

# 8. Rules for Claude Code

## 8.1 While the gate is closed

Permitted: reading and analysing the canonical documents; drafting and editing documentation; inspecting a repository if one is provided; answering questions; preparing plans clearly labelled as proposals.

Prohibited: creating an application repository; writing application code; creating or running migrations; configuring builds; installing dependencies for an application; creating environments, projects, or accounts.

A plan is not permission. Producing a good implementation plan does not open the gate.

## 8.2 After the gate opens

1. Work only on approved capability identifiers. A capability not in `02_MVP_SCOPE.md` is out of scope, no matter how small.
2. A `BLOCKED` capability is not implementable. Its status is not a suggestion.
3. A `DEFERRED` capability gets no route, table, column, service function, cache key, or feature flag.
4. Respect the layering in `06_ARCHITECTURE.md` section 4. No Supabase call outside `src/services/`.
5. Never implement a client-side computation of correctness, completion, XP, allowance, or streak.
6. Every schema change is a migration, and the migration, the code, the regenerated types, and the documentation arrive in one pull request.
7. Never edit a deployed migration.
8. Never commit a secret, a `.env`, a keystore, or a store credential.
9. Never suppress a type or lint error to make CI pass.
10. Never invent an answer to an open decision. The open-decision sections exist so you do not have to guess.

## 8.3 Branches and commits

Branches: `feat/DQ-CAP-0NN-short-description`, `fix/DQ-CAP-0NN-short-description`, `docs/short-description`, `chore/short-description`.

Commits cite the capability and describe what changed and what was verified — separately:

```text
feat(DQ-CAP-017): server-authoritative answer submission

Adds submit_answer service function and the lesson-question surface
wiring for DQ-SCR-011.

Verified: unit tests for the reducer; integration tests for correct,
incorrect, and repeat submission.
Not verified: device, accessibility, localization.
Ledger: DQ-CAP-017 remains IMPLEMENTED — UNVERIFIED.
```

"Not verified" is required. A commit that lists only what passed reads like completion.

Pull requests state: the capability identifiers; what changed; which acceptance criteria are now satisfied and with what evidence; which are not; which documents were updated; and what remains unverified.

`main` is protected. CI must pass. A red check is never overridden.

## 8.4 Verification

1. An AI system may run automated tests and report their output.
2. An AI system may **never** record a verification result in the ledger or promote a capability.
3. An AI system may **never** claim device, accessibility, two-account, localization, content-review, or privacy-review verification. Each requires a named human.
4. Reporting that a test passed is not the same as reporting that a capability is verified. Say which one you mean.
5. If asked whether something is done, answer from `05_FEATURE_LEDGER.md`, not from what you built.

---

# 9. Rules for Claude Design

1. Design only surfaces that exist in `04_SCREEN_STATE_MATRIX.md` section 8, and only surfaces marked `ACTIVE`.
2. Design every state assigned to a surface in section 10 — not only the populated one. A default frame is roughly a tenth of a screen's specification.
3. Reference `DQ-SCR-###` and `DQ-STATE-###` in every artifact. A frame named "Home – final v3" is not traceable.
4. Never invent a state. If a needed state is missing from `04`, report it as a specification gap.
5. Never design a `DEFERRED` or `BLOCKED` surface. `DQ-SCR-015`, `DQ-SCR-027`, `DQ-SCR-028`, `DQ-SCR-029`, and `DQ-SCR-030` are currently out of bounds.
6. Never let a visual decision override a product, privacy, accessibility, or state requirement.
7. Meaning is never carried by color alone, and every distinction that survives in light appearance survives in dark.
8. Copy in a frame is placeholder until it is in the Copy Deck. Never treat frame text as approved copy.
9. Record deliberate deviations as deviations, in the handoff. A silent deviation becomes an undocumented requirement.
10. A design output is a proposal until it is incorporated into an approved `09_DESIGN_SYSTEM.md` or `10_DESIGN_HANDOFF.md`.

---

# 10. Rules for ChatGPT

1. Review, critique, and propose. Do not approve.
2. When reviewing another AI's output, check it against the canonical documents rather than against plausibility.
3. When proposing scope, use the scope-change procedure in `02_MVP_SCOPE.md` section 12 and produce all ten required elements.
4. When constructing a prompt for Claude Code or Claude Design, include the reading order, the identifiers in play, the gate status, and the prohibitions. A prompt that omits the gate status invites an implementation.
5. Do not maintain a parallel roadmap, status list, or architecture summary. `05_FEATURE_LEDGER.md` is the status. A second one drifts.
6. Research output is input, not authority.

---

# 11. Prompt format

Every substantive task prompt should carry:

```text
ROLE: <ChatGPT | Claude Design | Claude Code | Claude Chat>
TASK: <one sentence>
GATE STATUS: CLOSED — no application implementation
READING ORDER: <documents, in order>
IDENTIFIERS IN SCOPE: <DQ-CAP / DQ-FLOW / DQ-SCR / DQ-STATE>
OUT OF SCOPE: <what must not be touched>
BLOCKED CAPABILITIES: <do not implement or design these>
DELIVERABLE: <what to produce and in what form>
EVIDENCE EXPECTED: <what may be claimed, and what may not>
UNCERTAINTY: report missing authority, conflicts, and assumptions explicitly
```

A prompt that omits gate status or identifiers is under-specified. Ask for them rather than proceeding.

---

# 12. Scope discipline

Prohibited without an approved scope change:

1. Adding a capability not in `02_MVP_SCOPE.md`.
2. Implementing a `DEFERRED` capability — levels, badges, leaderboard.
3. Implementing a `BLOCKED` capability — currently `DQ-CAP-026`, `DQ-CAP-027`, `DQ-CAP-028`, `DQ-CAP-041`, `DQ-CAP-045`.
4. Adding a field, event, or column that collects anything not enumerated in `07_DATABASE_AND_PRIVACY.md` section 13.
5. Adding a screen, route, or surface not in `04_SCREEN_STATE_MATRIX.md`.
6. Adding a notification, reminder, or scheduled prompt. The Charter prohibits coercive engagement.
7. Adding social, comparison, or sharing behavior of any kind.
8. Adding anything that requires bank credentials, balances, transactions, credit reports, government identifiers, contacts, or precise location.
9. Adding a third-party service that receives learner data.
10. Retaining a prototype behavior because the prototype had it.

None of the following justifies scope expansion: it is technically convenient; a competitor has it; it looks incomplete without it; the prototype had it; an AI recommended it; it is only a small addition.

---

# 13. Updating project state

| To change | Do this |
| --- | --- |
| Capability status | Propose the change with evidence. A human records it in `05_FEATURE_LEDGER.md`. |
| Scope | Follow `02_MVP_SCOPE.md` section 12. A human approves. |
| A flow, state, or architecture rule | Propose an edit to the governing document. A human approves. |
| A decision | Write it into `docs/supporting/DECISION_LOG.md` with alternatives, rationale, approver, date, and affected documents. A human approves. |
| The gate | **Only a human.** No AI may open it, recommend opening it as an action, or behave as though it were open. |

Never update status in a chat message, a commit message, a pull-request description, a summary, or a handoff. Those are not the ledger.

---

# 14. Handoff format

Every substantive handoff carries:

```text
HANDOFF
From: <system> · Date: <date>
Documents relied upon: <file and version for each>
Task: <what was asked>
Done: <what was produced>
Not done: <what was in scope and is incomplete, and why>
Identifiers touched: <DQ-CAP / DQ-FLOW / DQ-SCR / DQ-STATE>
Decisions made: <only those within delegated authority; otherwise "none">
Decisions needed: <what a human must decide, and what is blocked meanwhile>
Assumptions: <every one, explicitly>
Conflicts found: <in the section 6 format>
Evidence produced: <what was actually run, with results>
Evidence NOT produced: <what remains unverified>
Status claims: <ledger status, unchanged unless a human recorded a change>
Next: <recommended next step, as a recommendation>
```

"Not done", "Assumptions", and "Evidence NOT produced" are mandatory. A handoff listing only successes is the exact artifact this project's document structure exists to prevent.

---

# 15. The verification-claim rule

> **No AI system may claim that any behavior has been verified on a device, with a screen reader, across two accounts, in both languages, for financial accuracy, or for privacy compliance.**

An AI cannot hold a phone, hear VoiceOver, sign in as two people, or be a named accountable reviewer. Every one of those verification types requires a human, per `11_TEST_STRATEGY.md` section 3.

Permitted: "The integration test for `DQ-CAP-021` passed at commit `abc1234`. Device, two-account, and accessibility verification have not been performed."

Prohibited: "Duplicate protection works." — even if the test passed. The test proves the test passed.

---

# 16. If you are unsure

Stop and ask. The cost of a question is a minute. The cost of a plausible wrong answer written into a canonical document is that it becomes project truth and propagates through every document downstream of it.

Specifically, stop when: a required document does not exist; two sources conflict; a capability is blocked; a claim would need evidence you do not have; a request would expand scope; or you are about to assume something exists.

Say what you need, name the document that must supply it, and say what is blocked meanwhile.

---

# 17. Adapter files

Thin adapters point at this guide. They never duplicate it.

| Adapter | Audience | Must not |
| --- | --- | --- |
| `CLAUDE.md` | Claude Code | Copy the product, architecture, design, database, test, or release specifications; contain independent decisions |
| `CHATGPT_CONTEXT.md` | ChatGPT | Become a parallel charter, roadmap, status ledger, or architecture spec |
| `CLAUDE_DESIGN_CONTEXT.md` | Claude Design | Duplicate the design system, state matrix, copy deck, or scope |

Each adapter states the gate status, points to `00_PROJECT_INDEX.md` and this guide, gives tool-specific operating instructions, and stops. Adapters are updated whenever the Index or this guide changes materially. None currently exists.

---

# 18. Open decisions

| # | Decision | Effect until resolved |
| --- | --- | --- |
| 1 | Whether AI-authored commits are marked as such in the repository | No convention exists |
| 2 | Whether a human reviews every AI-authored pull request, or only those touching protected state | No review policy exists |
| 3 | Whether AI systems may create branches directly or must propose diffs | No convention exists |
| 4 | Whether AI sessions are retained as project records | No retention rule exists |

---

# 19. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL`.
2. `00_PROJECT_INDEX.md` must be updated to register its authority.
3. The three adapter files may be created, pointing here rather than duplicating.
4. The open decisions in section 18 must be resolved before routine multi-agent execution.
5. Approval does not open the implementation gate.
6. Application implementation remains prohibited until a human explicitly updates `00_PROJECT_INDEX.md` to state that the implementation gate is open.
