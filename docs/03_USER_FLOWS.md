# DineroQuest User Flows

```text
Document: 03_USER_FLOWS.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.5
Last updated: 2026-10-02
Governing index: 00_PROJECT_INDEX.md
Governed by:
- 01_PRODUCT_CHARTER.md
- 02_MVP_SCOPE.md
Implementation gate: OPEN (controlled Slice 01 only)
```

## 1. Purpose

This document defines the end-to-end user behavior for the approved DineroQuest MVP capabilities.

It converts the Product Charter and MVP Scope into concrete flow contracts covering:

* initiation and entry conditions;
* user intent;
* normal completion;
* alternate valid paths;
* cancellation and back-out;
* validation, network, server, session, permission, stale-state, and uncertain-outcome failures;
* recovery and reconciliation;
* user-visible results;
* authoritative product-state results;
* applicable capability IDs; and
* downstream state requirements.

This document is intended to guide:

* `04_SCREEN_STATE_MATRIX.md`;
* `05_FEATURE_LEDGER.md`;
* Claude Design;
* Claude Code after the implementation gate is opened;
* QA and test design;
* accessibility review; and
* later design and implementation handoffs.

This document does not define application architecture, routes, database structures, visual design, final interface copy, analytics events, or implementation status.

No behavior in this document authorizes implementation while the Project Index implementation gate remains closed.

---

## 2. Source authority and interpretation

This document follows the authority order established by `00_PROJECT_INDEX.md`:

1. `00_PROJECT_INDEX.md`
2. `01_PRODUCT_CHARTER.md`
3. `02_MVP_SCOPE.md`
4. DineroQuest Product and Engineering Foundation for behavior not yet migrated
5. Approved linked entries in `docs/supporting/DECISION_LOG.md`, when available
6. Original Emergent Handoff as historical prototype evidence only

The Original Emergent Handoff does not authorize its historical levels, hearts, refills, streaks, badges, leaderboard, perfect-score requirement, backend architecture, or account model.

Where historical prototype behavior conflicts with `02_MVP_SCOPE.md`, the MVP Scope controls.

The following source conflicts were resolved through the authority hierarchy:

* Historical levels are excluded because DQ-CAP-025 is `DEFERRED`.
* Historical badges are excluded because DQ-CAP-029 is `DEFERRED`.
* The historical leaderboard is excluded because DQ-CAP-031 is `DEFERRED`.
* Perfect-score completion **is adopted**. DQ-CAP-030 is approved and decided in `02_MVP_SCOPE.md` section 14.3: a lesson is complete only when every answer in the attempt is correct. DQ-FLOW-013 describes both the threshold-met and threshold-not-met paths.
* A mistake allowance **is in scope**. DQ-CAP-026 is approved in principle, but its size, scope, and reset rule are undecided under `02_MVP_SCOPE.md` section 14.2. The flows therefore describe *where* the allowance is consumed and *what the learner is told*, and deliberately do not state a numeric allowance. No deduction or gating may be implemented until the mechanism is decided.
* A refill path **is in scope in principle**. DQ-CAP-027 is approved, but no permitted mechanism has been named. DQ-FLOW-009 describes the blocked-entry condition and the recovery obligation without naming a mechanism. Note that if the allowance is resolved as per-attempt, retry is the recovery and no separate refill mechanism exists.
* A streak **is in scope**. DQ-CAP-028 is approved in principle with no streak loss, urgency messaging, reminders, or notifications. The day boundary is undecided under `02_MVP_SCOPE.md` section 14.4, so no flow states when a streak increments.
* Time-zone collection remains excluded. DQ-CAP-045's precondition is not met; no approved rule currently requires local-day behavior.
* No validation analytics behavior is defined. DQ-CAP-041's event set is undecided under `02_MVP_SCOPE.md` section 14.5.

Where a capability is approved in principle but its mechanism is undecided, these flows state the learner-visible obligation and mark the mechanism as pending. This is deliberate: a flow that invents a mechanism would become an accidental scope decision.

### 2.1 Energy amendment — `DQ-DEC-015` (2026-10-01)

`DQ-DEC-015` decides the mechanism the bullets above left pending for DQ-CAP-026 and DQ-CAP-027, and restates DQ-CAP-030 (`02_MVP_SCOPE.md` v0.4 section 14.2–14.3). It supersedes `DQ-DEC-001` and `DQ-DEC-002`. Where any statement in this document says the allowance mechanism is pending, that no heart is deducted, that no lesson access is blocked, or that one incorrect answer ends an attempt, this section controls:

1. **Energy.** Each learner has account-level energy, maximum 25; a new account starts full. Each answer the server records uses 1, and a wrong answer uses 1 more. The balance never goes below 0. Energy refills by 1 every 30 minutes of server time, up to 25. Nothing else refills it.
2. **The gate (DQ-FLOW-009, DQ-FLOW-010, DQ-FLOW-012).** With 0 energy no lesson attempt can be started or resumed and no answer can be submitted. The refusal records nothing; the learner stays where they were, with any selection kept. The path, the lesson start, and the question show that energy is out, why, and the time until the next unit (`DQ-STATE-196`). When the server reports energy again, the surface says so and the learner continues at the same question (`DQ-STATE-197`). An attempt with nothing left to answer can still be completed at 0; completing costs nothing.
3. **Mistakes (DQ-FLOW-011).** A wrong answer no longer ends the attempt. Its result and the correct option (`DQ-DEC-013`) are shown, the explanation is available on request (`DQ-DEC-020`), and the learner continues. After the first pass through the questions, each missed question is asked again — marked as a review (`DQ-STATE-198`) — until it is answered correctly. The server alone decides which question comes next.
4. **Completion (DQ-FLOW-013).** A lesson is complete when every question has been answered correctly once, re-asked answers included. The threshold-not-met path applies only to an attempt ended under the superseded rule; from there the learner starts a new attempt from the lesson start. `DQ-SCR-015` is retired for Slice 01.
5. **Unknown energy (`DQ-STATE-199`).** If energy cannot be read, no balance and no block is claimed; a write the server refuses at 0 is shown as the out-of-energy state.
6. **Never.** Energy is never framed as punishment, loss, or urgency; no reminder or notification is sent; earned progress is never hidden or withdrawn (Charter v0.4). No payment, advertisement, gem, or subscription refill exists (`02_MVP_SCOPE.md` section 7).

---

## 3. Flow-ID governance

Flow IDs use the format:

```text
DQ-FLOW-001
DQ-FLOW-002
DQ-FLOW-003
...
```

Rules:

1. Flow IDs become permanent after approval.
2. Flow IDs do not encode routes, screens, dates, platforms, or technologies.
3. Approved flow IDs must not be renumbered.
4. Removed flows retain their IDs and are marked `REMOVED`.
5. Deferred flows retain their IDs when previously established and are marked `DEFERRED`.
6. A single flow may reference multiple capability IDs.
7. Error states within a flow do not receive separate flow IDs unless the user goal, initiation point, or authoritative outcome differs materially.
8. These IDs must be reused by the Screen State Matrix, Feature Ledger, Design Handoff, and Test Strategy.

---

## 4. Flow registry

| Flow ID     | Flow name                                            | Primary capability IDs                                                 | Actor                  | Scope status                    | Depends on                            | Final or blocked          |
| ----------- | ---------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------- | ------------------------------- | ------------------------------------- | ------------------------- |
| DQ-FLOW-001 | First launch and session resolution                  | DQ-CAP-001, DQ-CAP-005, DQ-CAP-032, DQ-CAP-039                         | Learner                | CORE MVP / BETA REQUIRED        | —                                     | FINAL FOR APPROVAL        |
| DQ-FLOW-002 | Language selection                                   | DQ-CAP-001, DQ-CAP-002, DQ-CAP-003                                     | Learner                | CORE MVP                        | DQ-FLOW-001                           | FINAL FOR APPROVAL        |
| DQ-FLOW-003 | Product onboarding                                   | DQ-CAP-001, DQ-CAP-002, DQ-CAP-003, DQ-CAP-010, DQ-CAP-033, DQ-CAP-038 | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-002                           | FINAL FOR APPROVAL        |
| DQ-FLOW-004 | Account registration                                 | DQ-CAP-004, DQ-CAP-010, DQ-CAP-011, DQ-CAP-032, DQ-CAP-033             | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-002, DQ-FLOW-003              | FINAL FOR APPROVAL        |
| DQ-FLOW-005 | Sign-in                                              | DQ-CAP-005, DQ-CAP-032, DQ-CAP-039                                     | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-001                           | FINAL FOR APPROVAL        |
| DQ-FLOW-006 | Password recovery                                    | DQ-CAP-007, DQ-CAP-032, DQ-CAP-039                                     | Learner                | BETA REQUIRED                   | DQ-FLOW-005                           | FINAL FOR APPROVAL        |
| DQ-FLOW-007 | Sign-out                                             | DQ-CAP-006, DQ-CAP-032, DQ-CAP-039                                     | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-005                           | FINAL FOR APPROVAL        |
| DQ-FLOW-008 | View learning path                                   | DQ-CAP-012, DQ-CAP-013, DQ-CAP-014, DQ-CAP-015, DQ-CAP-022             | Learner                | CORE MVP                        | DQ-FLOW-005                           | FINAL FOR APPROVAL        |
| DQ-FLOW-009 | Start lesson                                         | DQ-CAP-013, DQ-CAP-014, DQ-CAP-016, DQ-CAP-023, DQ-CAP-039             | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-008                           | FINAL FOR APPROVAL        |
| DQ-FLOW-010 | Select and submit an answer                          | DQ-CAP-017, DQ-CAP-018, DQ-CAP-034                                     | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-009                           | FINAL FOR APPROVAL        |
| DQ-FLOW-011 | Receive answer feedback and continue                 | DQ-CAP-018, DQ-CAP-037, DQ-CAP-038                                     | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-010                           | FINAL FOR APPROVAL        |
| DQ-FLOW-012 | Exit or interrupt lesson                             | DQ-CAP-019, DQ-CAP-039                                                 | Learner                | BETA REQUIRED                   | DQ-FLOW-009                           | FINAL FOR APPROVAL        |
| DQ-FLOW-013 | Complete lesson                                      | DQ-CAP-020, DQ-CAP-021, DQ-CAP-022, DQ-CAP-024, DQ-CAP-030, DQ-CAP-034 | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-010, DQ-FLOW-011              | FINAL FOR APPROVAL        |
| DQ-FLOW-014 | Resume after failed or uncertain completion          | DQ-CAP-021, DQ-CAP-022, DQ-CAP-039                                     | Learner                | BETA REQUIRED                   | DQ-FLOW-013                           | FINAL FOR APPROVAL        |
| DQ-FLOW-015 | Refresh and reconcile progress                       | DQ-CAP-015, DQ-CAP-022, DQ-CAP-023, DQ-CAP-039                         | Learner                | CORE MVP / BETA REQUIRED        | DQ-FLOW-005, DQ-FLOW-008, DQ-FLOW-013 | FINAL FOR APPROVAL        |
| DQ-FLOW-016 | View and edit basic profile                          | DQ-CAP-001, DQ-CAP-002, DQ-CAP-008                                     | Learner                | BETA REQUIRED                   | DQ-FLOW-005                           | FINAL FOR APPROVAL        |
| DQ-FLOW-017 | View privacy, terms, support, and policy information | DQ-CAP-010, DQ-CAP-043                                                 | Learner                | BETA REQUIRED / LAUNCH REQUIRED | DQ-FLOW-003 or DQ-FLOW-005            | FINAL FOR APPROVAL        |
| DQ-FLOW-018 | Delete account                                       | DQ-CAP-009, DQ-CAP-032, DQ-CAP-033                                     | Learner                | BETA REQUIRED                   | DQ-FLOW-005, DQ-FLOW-017              | FINAL FOR APPROVAL        |
| DQ-FLOW-019 | Submit beta feedback or request support              | DQ-CAP-010, DQ-CAP-042                                                 | Learner or beta tester | BETA REQUIRED                   | DQ-FLOW-017                           | FINAL FOR APPROVAL        |

`BLOCKED BY SCOPE DECISION` means that the flow structure is defined, but a material unresolved scope decision prevents the flow from becoming a complete final contract. No flow currently carries this status. DQ-FLOW-013 was previously blocked pending DQ-CAP-030, which is now decided in `02_MVP_SCOPE.md` section 14.3.

---

## 5. Cross-flow rules

### 5.1 Cancellation

1. Non-destructive flows must permit a safe return where practical.
2. Cancellation before submission must not create authoritative state.
3. Cancellation after an authoritative action must not imply that the action was reversed.
4. Destructive actions require explicit confirmation.
5. Unsaved input behavior must be communicated before it is discarded when the loss would be material.
6. Cancellation must return the learner to the closest safe prior state.
7. A cancelled operation may remain available for later retry unless the operation has already completed authoritatively.

### 5.2 Failure-state truthfulness

Every relevant flow must distinguish among:

* validation failed;
* request definitely failed;
* request may have succeeded;
* request succeeded but confirmation was not received;
* session expired;
* permission denied;
* offline;
* content unavailable;
* stale or incompatible state; and
* unknown error.

A generic failure message must not be used when the product cannot determine whether an authoritative action occurred.

### 5.3 Retry and duplicate protection

1. Retrying must not create duplicate accounts, lesson completions, XP awards, policy-consent records, support submissions, or deletion requests.
2. If an action was already accepted, a retry must reconcile to the accepted result.
3. The client must not infer failure merely because confirmation was not received.
4. Duplicate taps while a request is pending must not produce multiple authoritative actions.
5. Actions with an uncertain outcome must be reconciled before a new equivalent action is created.

### 5.4 Session expiration

1. Private account information must no longer be exposed after the session is determined to be invalid.
2. Non-sensitive unsaved input may be retained when safe.
3. Protected actions require reauthentication.
4. The intended destination may be preserved when doing so does not expose private information or create an unsafe replay.
5. After successful reauthentication, the learner resumes at the closest safe point.
6. Destructive actions must require a fresh confirmation after reauthentication.

### 5.5 Privacy

1. One learner’s private account or progress must never be displayed to another learner.
2. Locally retained state must be bound to the correct authenticated account.
3. Core flows must not request:

   * bank credentials;
   * account balances;
   * transaction histories;
   * credit reports;
   * Social Security numbers;
   * contacts;
   * precise location; or
   * individualized financial records.
4. Account-recovery responses must avoid revealing whether an account exists unnecessarily.
5. Support and feedback flows must discourage the inclusion of sensitive financial or identity information.
6. User-entered display names and support text must not be translated automatically.
7. Private content must not briefly appear during session resolution or account switching.

### 5.6 Accessibility

Every applicable flow must support:

* completion through assistive technology;
* logical focus order;
* material outcome announcements;
* non-color-only meaning;
* increased text sizes and wrapping;
* adequate interactive targets;
* no required time-limited response;
* reduced-motion preferences;
* accessible error identification;
* accessible destructive-action confirmation; and
* equivalent Spanish and English accessibility labels and messages.

Detailed component behavior belongs in later design documents.

### 5.7 Bilingual behavior

1. Every user-facing step must work in Spanish and English.
2. Spanish must be treated as a first-class product language.
3. A language change must transition the current flow coherently rather than leaving mixed-language content.
4. Error, recovery, privacy, accessibility, and destructive-action messages must exist in both languages.
5. Useful English equivalents for U.S. financial terminology may be included where they aid understanding.
6. User-entered data must not be mechanically translated.
7. Previously persisted lesson content must be re-resolved in the selected language when the content is available in that language.
8. A missing translation for an in-scope flow is a content failure, not permission to expose incomplete or raw internal text.

### 5.8 Offline behavior

1. Offline lesson start and offline lesson completion are not permitted in the MVP.
2. Appropriate last-known account-bound content and progress may be shown read-only when the current account can be identified safely.
3. Read-only offline state must be labeled as potentially stale.
4. Protected writes must remain unavailable until connectivity returns.
5. Offline operation must never create local state that appears authoritative when it has not been accepted by the authoritative system.

### 5.9 Authoritative state

The authoritative system controls:

* account identity;
* valid current session;
* policy-consent records;
* published lesson availability;
* answer evaluation;
* lesson completion;
* persistent progress;
* XP awards;
* account deletion status; and
* other protected account state.

The learner interface may display pending or last-known state, but it must not represent such state as authoritative until confirmed.

---

# 6. Detailed user flows

## DQ-FLOW-001 — First launch and session resolution

```text
Flow ID: DQ-FLOW-001
Flow name: First launch and session resolution
Primary actor: Learner
Supporting actors: Authoritative session system, protected progress system
Related capability IDs:
- DQ-CAP-001
- DQ-CAP-005
- DQ-CAP-032
- DQ-CAP-039
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- First application launch
- Relaunch after prior use
- Foreground return requiring session validation
- Protected destination reached without resolved session state
Preconditions:
- The application can begin local startup.
- No account-specific content has yet been exposed during the current launch.
User goal:
- Reach the correct safe entry state without seeing another learner’s information.
Authoritative outcome:
- The application resolves the current session and routes to the appropriate unauthenticated, onboarding, account-access, or authenticated learning state.
```

### Normal success path

1. The learner launches DineroQuest.
2. The application presents a neutral startup state that contains no private account data.
3. The application resolves:

   * whether a language preference exists;
   * whether informational onboarding has been completed;
   * whether a current session exists;
   * whether that session remains valid; and
   * which account, if any, owns locally retained private state.
4. If no prior language preference exists, the learner is routed to DQ-FLOW-002.
5. If a language exists but required informational onboarding is incomplete, the learner is routed to DQ-FLOW-003.
6. If no valid session exists, the learner is routed to account access.
7. If a valid session exists, the authoritative system confirms the account identity before private progress is shown.
8. Account-bound local state is reconciled or withheld until it is confirmed to belong to the authenticated account.
9. The learner is routed to DQ-FLOW-008 or to the protected destination that initiated session resolution.
10. No data from a previously signed-in account is briefly rendered during the transition.

### Alternate valid paths

* A valid session exists and no remote refresh is required before the last-known protected state can be displayed.
* A valid session exists, but progress refresh continues after safe account identity confirmation.
* The application is launched from a protected destination; after successful session resolution, the learner continues to that destination when safe.
* The application is launched after account deletion; no deleted-account private state is restored.
* The application is launched offline with an account-bound, previously validated local session representation. Appropriate last-known content may be shown read-only only when account identity can be determined safely.

### Cancellation and back-out paths

* Startup resolution itself cannot be cancelled because a routing decision is required.
* The learner may leave or terminate the application at any time.
* Termination during resolution creates no new authoritative state.
* On the next launch, resolution starts again from a neutral state.

### Failure paths

* **No network on first launch:** Route to language or unauthenticated entry where possible. Explain that sign-in, registration, and lesson start require connectivity.
* **No network with prior valid account-bound state:** Show only safe last-known state marked offline and read-only. Do not expose state when account ownership cannot be confirmed.
* **Expired session:** Remove access to protected state and route to sign-in with an explanation that authentication is required.
* **Corrupted session:** Discard the unusable session representation, clear exposed private state, and route to sign-in.
* **Session belongs to a different prior account:** Clear or isolate that account’s private local state before rendering the current account.
* **Session validation timeout:** Remain in a neutral state or offer safe offline read-only entry when permitted. Do not guess that the session is valid.
* **Server unavailable:** Explain that account status cannot currently be confirmed. Retry must remain available.
* **Permission denied:** End protected access and route to sign-in or a safe unauthenticated state.
* **Unsupported or invalid local onboarding state:** Return to the earliest safe required step without exposing private information.
* **Unknown error:** Show a neutral recovery state with retry and safe unauthenticated entry where possible.

### Recovery rules

* The learner may retry session resolution.
* A failed session validation must not delete authoritative account data.
* Corrupted local session material may be cleared without deleting the account.
* After reauthentication, the learner resumes at the protected destination where safe.
* If connectivity returns from an offline read-only state, the application must reconcile before enabling protected writes.
* The product must distinguish an invalid session from an unavailable validation service.

### Postconditions

```text
User-visible postcondition:
The learner sees the correct language, onboarding, account-access, offline read-only, or authenticated learning state.

Authoritative product-state postcondition:
No authoritative product state changes solely because session resolution occurred.

No-change postcondition after cancellation:
Application termination during resolution creates no account, progress, consent, or learning-state change.
```

### Required downstream states

`04_SCREEN_STATE_MATRIX.md` must cover:

* neutral startup;
* first launch;
* language required;
* onboarding required;
* valid authenticated session;
* no session;
* expired session;
* corrupted session;
* session validation loading;
* offline unauthenticated launch;
* offline account-bound read-only launch;
* server unavailable;
* permission denied;
* retry;
* protected-destination restoration; and
* private-state clearing during account transition.

### Privacy and accessibility notes

* Startup announcements must not disclose private information.
* The neutral startup state must be accessible without trapping screen-reader focus.
* Session errors must explain the next action in both languages.
* Previously displayed account data must be removed before another account is resolved.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-002 — Language selection

```text
Flow ID: DQ-FLOW-002
Flow name: Language selection
Primary actor: Learner
Supporting actors: Language-preference persistence system
Related capability IDs:
- DQ-CAP-001
- DQ-CAP-002
- DQ-CAP-003
Scope classification: CORE MVP
Entry points:
- First launch without a saved language
- Product onboarding
- Basic profile settings
Preconditions:
- Spanish and English language experiences are available for the active scope.
User goal:
- Select the language in which DineroQuest should operate.
Authoritative outcome:
- The learner’s selected language is persisted and becomes the coherent language for all in-scope user-facing behavior.
```

### Normal success path

1. The learner sees Spanish and English as equivalent selectable options.
2. Spanish is presented as the initial default selection for first launch.
3. The learner may retain Spanish or select English.
4. Changing the selection before continuing updates the current selection without saving an authoritative preference yet.
5. The learner explicitly continues or saves.
6. The selection is validated as one of the supported languages.
7. The preference is persisted.
8. All subsequent in-scope interface, account, lesson, feedback, policy-link, recovery, and accessibility text resolves in the selected language.
9. On first launch, the learner continues to DQ-FLOW-003.
10. From profile settings, the learner returns to the profile or prior safe destination with the updated language active.

### Alternate valid paths

* The learner changes from Spanish to English before continuing.
* The learner changes from English back to Spanish before continuing.
* An authenticated learner changes language from profile settings.
* A returning learner’s persisted language is applied automatically during startup.
* Useful English financial terms may remain visible alongside Spanish explanations where approved content requires them.

### Cancellation and back-out paths

* On first launch, the learner may exit the application before saving. No preference becomes authoritative.
* If the learner navigates back from an unsaved selection, the prior persisted language remains authoritative.
* From profile settings, cancellation discards the pending language change.
* No confirmation is required unless other unsaved profile changes would also be lost.
* Retry remains available after a persistence failure.

### Failure paths

* **No language selected due to invalid state:** Continuing remains unavailable until Spanish or English is selected.
* **Unsupported value:** Reject the invalid value and retain the last valid selection.
* **Persistence definitely failed:** Keep the learner on the language step and preserve the selected option for retry.
* **Persistence outcome unknown:** Reconcile the saved preference before issuing another save.
* **Session expired during profile language change:** Preserve the pending selection when safe, require reauthentication, and resume the save flow.
* **Network unavailable during first selection:** The product may preserve the language locally for unauthenticated onboarding, but it must not claim account-level persistence until confirmed after authentication.
* **Localized content missing:** Do not expose raw keys, partially translated system text, or another language without explanation. Present a safe content-unavailable state.
* **Unknown error:** Preserve the pending selection and allow retry or cancellation.

### Recovery rules

* The selected option remains visible after retryable failures.
* A first-launch local preference may guide unauthenticated onboarding but must later reconcile with the authenticated account preference.
* If an account preference already exists, the authoritative account preference controls after sign-in unless the learner explicitly saves a new one.
* A retry must update the same preference rather than create multiple preference records.
* A completed save followed by a missing confirmation must reconcile to the saved language.

### Postconditions

```text
User-visible postcondition:
All available in-scope content is displayed coherently in Spanish or English.

Authoritative product-state postcondition:
The selected language is stored as the learner’s current language preference when persistence succeeds.

No-change postcondition after cancellation:
The prior persisted preference remains unchanged, or no preference exists if the learner exits before first-launch persistence.
```

### Required downstream states

* Spanish selected by default;
* English selected;
* changing selection;
* continue unavailable due to invalid state;
* save in progress;
* saved;
* local-only first-launch preference;
* persistence failure;
* outcome unknown;
* session expired;
* missing localization;
* cancel with prior preference retained; and
* coherent post-change content refresh.

### Privacy and accessibility notes

* Language options must be understandable to screen readers in both languages.
* Selection must not be communicated through color alone.
* Focus must move predictably after a language is selected or saved.
* User-entered content must not be translated automatically.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-003 — Product onboarding

```text
Flow ID: DQ-FLOW-003
Flow name: Product onboarding
Primary actor: Learner
Supporting actors: Policy-information provider, onboarding-state persistence system
Related capability IDs:
- DQ-CAP-001
- DQ-CAP-002
- DQ-CAP-003
- DQ-CAP-010
- DQ-CAP-033
- DQ-CAP-038
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- First launch after language selection
- Restart after incomplete onboarding
Preconditions:
- A current language has been selected.
User goal:
- Understand DineroQuest’s purpose, educational boundary, and privacy posture before proceeding to account access.
Authoritative outcome:
- The learner reaches account registration or sign-in with onboarding completion recorded when applicable.
```

### Normal success path

1. The learner sees a short informational introduction in the selected language.
2. The onboarding explains that DineroQuest:

   * teaches practical U.S. financial concepts;
   * provides educational information rather than individualized advice;
   * supports Spanish and English; and
   * does not require bank-account access or private financial records for core learning.
3. The learner may move through the limited approved onboarding content.
4. Applicable policy, privacy, or support links are available without requiring account creation.
5. The learner chooses to continue.
6. Informational onboarding completion is persisted.
7. The learner is routed to account registration or sign-in.
8. No excessive tutorial, gamification explanation, social setup, financial-data request, or institutional onboarding is introduced.

### Alternate valid paths

* The learner changes language during onboarding and the full onboarding state refreshes coherently.
* The learner opens a privacy, terms, support, or educational-boundary resource and then returns to the same onboarding position.
* The learner skips remaining informational onboarding after the required minimum purpose and privacy information is available.
* A returning unauthenticated learner who already completed onboarding proceeds directly to account access.
* The learner selects sign-in rather than registration.

### Cancellation and back-out paths

* The learner may return to language selection before onboarding completion.
* The learner may exit the application at any point.
* Exiting before completion does not create an account or policy-consent record.
* Unsaved onboarding position may be discarded.
* On relaunch, the learner resumes at the earliest incomplete required onboarding step.
* Skipping informational onboarding is not equivalent to accepting policies or creating an account.

### Failure paths

* **Policy link unavailable:** Explain that the resource could not be opened and allow retry or return. Do not fabricate policy content.
* **Offline:** Bundled onboarding information may remain available. External resources may be unavailable and must be identified as such.
* **Language content missing:** Stop the affected onboarding step and present a safe bilingual content-error state.
* **Onboarding-completion persistence failed:** Allow the learner to continue to account access, but retry persistence so onboarding does not repeat unnecessarily.
* **Persistence outcome unknown:** Reconcile before writing another completion record.
* **Application terminated:** No account or protected state is created. Resume safely on relaunch.
* **Unknown error:** Permit retry, language change, or safe exit.

### Recovery rules

* Onboarding completion retries must be idempotent.
* A failure to open an optional external resource must not permanently block account access unless an approved policy requires access before registration.
* A required policy acceptance must be handled in DQ-FLOW-004 and must not be inferred from onboarding completion.
* Changing language must retain the learner’s logical onboarding position when possible.
* The learner resumes at the first incomplete required onboarding step.

### Postconditions

```text
User-visible postcondition:
The learner understands DineroQuest’s educational purpose, privacy posture, and account-access next step.

Authoritative product-state postcondition:
Informational onboarding is recorded as completed when persistence succeeds. No account or policy acceptance is created solely by completing onboarding.

No-change postcondition after cancellation:
No account, consent, progress, or protected learning state is created.
```

### Required downstream states

* first onboarding step;
* later informational step;
* Spanish content;
* English content;
* continue;
* skip where permitted;
* back to language;
* policy link loading;
* policy link unavailable;
* offline policy resource;
* language switch;
* onboarding-completion persistence failure;
* application termination and resume; and
* return to account access.

### Privacy and accessibility notes

* Onboarding must not request financial account information.
* Educational-boundary information must be perceivable by screen readers.
* Decorative content must not obstruct logical reading order.
* Reduced motion must not prevent understanding.
* Skipping must not bypass any separately required legal consent.

### Open decisions

* The final number and exact copy of onboarding steps belong in the Design Handoff and Copy Deck.
* The exact required policy set belongs in approved privacy and policy documentation.
* Neither decision prevents approval of this flow.

---

## DQ-FLOW-004 — Account registration

```text
Flow ID: DQ-FLOW-004
Flow name: Account registration
Primary actor: Learner
Supporting actors: Account system, policy-information provider, consent-record system
Related capability IDs:
- DQ-CAP-004
- DQ-CAP-010
- DQ-CAP-011
- DQ-CAP-032
- DQ-CAP-033
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Account-access state
- Product onboarding completion
- Sign-in flow
Preconditions:
- The learner is unauthenticated.
- A supported language is selected.
User goal:
- Create a private DineroQuest account using the minimum approved information.
Authoritative outcome:
- One private account is created, required consent records are attributable to their applicable versions, and the learner enters the correct authenticated account.
```

### Normal success path

1. The learner chooses account registration.
2. The learner sees fields for:

   * display name;
   * email address;
   * password; and
   * current language.
3. The learner can access applicable privacy, terms, support, and account-deletion information.
4. Any required policy acknowledgement is presented clearly and separately from optional communications.
5. The learner enters the required information.
6. The product validates:

   * required fields;
   * email format;
   * password requirements;
   * supported language; and
   * required policy acknowledgement.
7. Validation errors are associated with the affected fields and do not erase valid input.
8. The learner explicitly submits registration.
9. Submission controls prevent duplicate taps while the request is pending.
10. The authoritative system creates one account and records applicable policy-version acceptance.
11. The returned authenticated identity is confirmed before private state is displayed.
12. The learner is routed to DQ-FLOW-008.
13. The initial account contains only the minimum approved identity, language, consent, and private learning state.

### Alternate valid paths

* The learner changes language before registration submission.
* The learner opens policy or support information and returns with entered form data preserved when safe.
* The learner leaves registration and chooses sign-in.
* The email matches an existing account; the learner is directed toward sign-in or password recovery without exposing unnecessary account details.
* Account creation succeeds but the initial session is not established; the learner is directed to sign-in without creating another account.

### Cancellation and back-out paths

* The learner may cancel before submission.
* Unsaved registration input is discarded when leaving unless safely retained for immediate return.
* Password input must not be retained beyond what is necessary for the active form.
* No account or consent record is created before successful submission.
* The learner returns to account access or sign-in.
* No destructive confirmation is required.

### Failure paths

* **Missing required input:** Identify each missing field and remain on registration.
* **Invalid email:** Explain the format requirement without sending a request.
* **Weak password:** Explain the approved requirements without exposing internal security details.
* **Unsupported language:** Reject the value and require Spanish or English.
* **Required policy acknowledgement missing:** Prevent submission and identify the requirement.
* **Duplicate email:** Provide a safe response directing the learner to sign-in or password recovery. Do not disclose unrelated account details.
* **Duplicate tap:** Process one registration attempt.
* **Network unavailable before submission:** Do not attempt account creation. Preserve non-sensitive form input when safe.
* **Request definitely failed:** Explain that no account was created and allow retry.
* **Request timed out with outcome unknown:** Do not immediately resubmit. Reconcile by checking whether the account or registration transaction was accepted.
* **Account created but confirmation failed:** Treat as an uncertain or successful account creation, not a definite failure. Direct the learner to safe session recovery or sign-in.
* **Session expired:** Not normally applicable before authentication; any stale temporary authorization must be cleared.
* **Permission denied:** Do not create the account. Present a safe support path if the denial is unexpected.
* **Server unavailable:** Preserve eligible input and allow retry later.
* **Policy resource unavailable:** If policy access is legally required before consent, registration remains blocked. If the resource is optional at that moment, allow safe return and retry.
* **Partial failure:** If the account exists but a required consent record is not confirmed, protected use must not proceed until the state is reconciled.
* **Unknown error:** State that registration could not be confirmed and prevent duplicate-account creation until reconciliation.

### Recovery rules

* Valid non-sensitive input should remain available after retryable failures.
* Password retention must be limited to the active registration context.
* Outcome-unknown registration must be reconciled before another account-creation request is made.
* If the account already exists after an uncertain response, the learner proceeds through sign-in or safe session restoration.
* Required consent records must be idempotent by user, policy type, and applicable version.
* A duplicate email must never create a second account.
* Reauthentication is not required before initial registration, but account access after an uncertain outcome may require sign-in.

### Postconditions

```text
User-visible postcondition:
The learner enters the private learning experience or receives a truthful account-access recovery path.

Authoritative product-state postcondition:
One account exists with the approved minimum identity information, language preference, and required policy-version records.

No-change postcondition after cancellation:
No account, consent record, or private progress is created.
```

### Required downstream states

* empty registration;
* partially completed form;
* display-name validation;
* invalid email;
* weak password;
* missing consent;
* policy link;
* submitting;
* duplicate tap suppressed;
* duplicate email;
* offline;
* server unavailable;
* request definitely failed;
* registration outcome unknown;
* account created but session unavailable;
* successful registration;
* safe routing to sign-in; and
* cancellation.

### Privacy and accessibility notes

* Registration must not request bank credentials, Social Security numbers, financial balances, contacts, or precise location.
* Error text must be programmatically associated with fields.
* Password requirements and visibility behavior must be accessible.
* Policy links and acknowledgements must be operable by assistive technology.
* Display names must not be treated as public profiles.

### Open decisions

* Exact password rules require approval in the applicable account-security specification.
* Exact required policy types and versions require approved policy materials.
* These decisions affect detailed validation and copy but do not prevent approval of the flow structure.

---

## DQ-FLOW-005 — Sign-in

```text
Flow ID: DQ-FLOW-005
Flow name: Sign-in
Primary actor: Learner
Supporting actors: Authentication system, protected progress system
Related capability IDs:
- DQ-CAP-005
- DQ-CAP-032
- DQ-CAP-039
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Account-access state
- Registration flow
- Expired-session recovery
- Protected destination requiring authentication
Preconditions:
- The learner is unauthenticated or the prior session is invalid.
User goal:
- Authenticate and restore the correct private account and progress.
Authoritative outcome:
- A valid session is established for the intended account and its authoritative progress is loaded or safely reconciled.
```

### Normal success path

1. The learner chooses sign-in.
2. The learner enters an email address and password.
3. The product validates that both fields are present and the email format is plausible.
4. The learner explicitly submits.
5. Submission is placed in progress and duplicate taps are ignored.
6. The authentication system validates the credentials.
7. A valid session is established.
8. The account identity is confirmed before private local state is displayed.
9. The product retrieves or reconciles the account’s authoritative language and progress.
10. Any local state belonging to another account is removed or isolated.
11. The learner is routed to DQ-FLOW-008 or to the protected destination that initiated authentication.
12. The restored progress matches the authenticated account.

### Alternate valid paths

* The learner switches to registration.
* The learner enters DQ-FLOW-006.
* A protected destination is restored after sign-in.
* The account language differs from the unauthenticated local language; the authenticated account preference becomes authoritative.
* The learner signs in after a previous account was locally signed out; only the newly authenticated account’s state is shown.

### Cancellation and back-out paths

* The learner may leave before submission.
* Unsaved email may be retained for immediate convenience when safe.
* Password must not persist beyond the active sign-in context.
* No session is created on cancellation.
* The learner returns to account access or onboarding.
* Password recovery remains available.

### Failure paths

* **Empty fields:** Identify the missing fields and do not submit.
* **Malformed email:** Identify the format problem and do not submit.
* **Invalid credentials:** Provide a nonjudgmental error that does not reveal which credential was incorrect.
* **Rate limited:** Explain that sign-in is temporarily limited and provide an appropriate retry path without exposing internal thresholds.
* **Offline:** Do not accept the sign-in request. Provide retry after reconnection.
* **Request timeout:** Distinguish between no session established and an outcome that requires session resolution.
* **Server unavailable:** Preserve the email when safe and allow retry.
* **Expired session detected during sign-in:** Clear the invalid session material and continue the new authentication attempt.
* **Permission denied after authentication:** Do not expose protected progress. End the unusable session and provide support or retry.
* **Account restored but progress unavailable:** Enter a protected loading or recovery state; do not display another account’s progress.
* **Stale local progress:** Prefer authoritative progress and use DQ-FLOW-015.
* **Unknown error:** Do not claim invalid credentials unless confirmed.

### Recovery rules

* The learner may retry after correcting input or connectivity.
* Invalid credential responses do not erase the entered email.
* Rate-limited attempts must not be bypassed through repeated requests.
* If session establishment is uncertain, DQ-FLOW-001 must resolve the current session before another sign-in request is sent.
* Successful sign-in followed by a progress-load failure must preserve the valid session while progress recovery is attempted.
* Reauthentication returns the learner to the intended destination where safe.

### Postconditions

```text
User-visible postcondition:
The learner enters the correct private account or receives a truthful, recoverable sign-in error.

Authoritative product-state postcondition:
A valid authenticated session exists for the intended account. No progress is changed solely by signing in.

No-change postcondition after cancellation:
No session is established and no account or progress state changes.
```

### Required downstream states

* empty sign-in;
* partial form;
* invalid email;
* missing password;
* submitting;
* duplicate tap suppressed;
* invalid credentials;
* rate limited;
* offline;
* server unavailable;
* session outcome unknown;
* authenticated progress loading;
* progress-load failure;
* successful restoration;
* protected-destination restoration; and
* cancellation.

### Privacy and accessibility notes

* Authentication errors must not unnecessarily reveal account existence.
* Password fields, errors, and recovery links must be accessible.
* The learner’s email must not be announced unexpectedly in shared environments.
* Private progress must not render before the account identity is confirmed.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-006 — Password recovery

```text
Flow ID: DQ-FLOW-006
Flow name: Password recovery
Primary actor: Learner
Supporting actors: Account-recovery system, external recovery-link handler
Related capability IDs:
- DQ-CAP-007
- DQ-CAP-032
- DQ-CAP-039
Scope classification: BETA REQUIRED
Entry points:
- Sign-in
- Account-access help
Preconditions:
- The learner is unauthenticated or cannot use the current password.
User goal:
- Regain access to the account through an approved secure recovery process.
Authoritative outcome:
- The account password is reset through a valid recovery authorization and the learner can return to sign-in.
```

### Normal success path

1. The learner selects password recovery.
2. The learner enters an email address.
3. The product validates the email format.
4. The learner submits the request.
5. The product presents a privacy-preserving confirmation that recovery instructions will be sent when the address is eligible.
6. The learner accesses the approved recovery link.
7. The recovery authorization is validated.
8. The learner enters and confirms a new password.
9. Password requirements are validated.
10. The new password is submitted.
11. The authoritative account system confirms the reset.
12. The recovery authorization can no longer be reused.
13. The learner returns to sign-in and authenticates using the new password.

### Alternate valid paths

* The learner returns to sign-in after requesting recovery.
* The learner requests a new recovery link after an expired link.
* The learner opens the recovery resource on another supported device and then returns to DineroQuest.
* The learner already remembers the password and cancels recovery.

### Cancellation and back-out paths

* Before requesting recovery, the learner may cancel and return to sign-in.
* After requesting recovery, cancellation does not revoke a message already sent.
* Before submitting a new password, the learner may leave; no password change occurs.
* Unsaved password input must be discarded.
* The learner may request a new recovery process later.

### Failure paths

* **Missing email:** Prevent submission.
* **Invalid email format:** Explain the format requirement.
* **Unknown account:** Use the same privacy-preserving confirmation as for an eligible account where required.
* **Rate limited:** Explain that another request cannot currently be sent and provide an appropriate retry path.
* **Offline request:** Do not claim that instructions were sent.
* **Server unavailable:** Preserve the entered email and allow retry.
* **Recovery link expired:** Explain that a new recovery request is required.
* **Recovery link invalid or already used:** Reject it and provide a new-request path.
* **New password invalid:** Identify the password requirement without exposing internal security details.
* **Passwords do not match:** Prevent submission.
* **Reset request timed out with outcome unknown:** Require the learner to test the new password through sign-in or reconcile before submitting another reset.
* **Session unexpectedly active for another account:** Do not apply the reset to that account. Keep recovery bound to the authorized target account.
* **Unknown error:** Do not disclose whether the account exists.

### Recovery rules

* Email input may be preserved after retryable request failures.
* New-password fields must not be preserved after leaving the secure reset context.
* Recovery links must expire or become unusable after successful use.
* A completed reset followed by missing confirmation must be tested through normal sign-in rather than repeated blindly.
* Rate limiting must not reveal account existence.
* The learner resumes at sign-in after a confirmed reset.

### Postconditions

```text
User-visible postcondition:
The learner receives a privacy-preserving request confirmation, completes a valid password reset, or receives a clear recovery error.

Authoritative product-state postcondition:
The account password changes only after valid recovery authorization and successful confirmation.

No-change postcondition after cancellation:
The password remains unchanged. A previously sent recovery message may still exist but does not alter the account.
```

### Required downstream states

* recovery entry;
* empty email;
* invalid email;
* submitting request;
* privacy-preserving confirmation;
* rate limited;
* offline;
* server unavailable;
* valid link;
* expired link;
* invalid link;
* new-password validation;
* password mismatch;
* reset submitting;
* reset outcome unknown;
* reset successful; and
* return to sign-in.

### Privacy and accessibility notes

* Recovery confirmation must not unnecessarily reveal whether an account exists.
* Recovery-link status and password errors must be announced accessibly.
* New-password controls must support assistive technology and increased text.
* Sensitive reset authorization details must not appear in routine support messages.

### Open decisions

* Exact recovery-link lifetime and password rules belong in the account-security specification.
* These do not prevent approval of the flow.

---

## DQ-FLOW-007 — Sign-out

```text
Flow ID: DQ-FLOW-007
Flow name: Sign-out
Primary actor: Learner
Supporting actors: Session system
Related capability IDs:
- DQ-CAP-006
- DQ-CAP-032
- DQ-CAP-039
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Basic profile or account settings
Preconditions:
- A learner is authenticated.
User goal:
- End access to the current account on the active device.
Authoritative outcome:
- The current local authenticated session is removed, private local state is no longer exposed, and the navigation context resets to unauthenticated entry.
```

### Normal success path

1. The learner selects sign-out.
2. The product initiates session termination.
3. Local access to the current account is removed.
4. Private account state is cleared from active views.
5. Any remote session-revocation step is attempted where applicable.
6. Navigation is reset so protected destinations are no longer reachable.
7. The learner returns to account access.
8. Reentry requires sign-in.

### Alternate valid paths

* The learner signs out while offline. Local sign-out still completes for shared-device privacy, while any remote revocation is deferred or identified as unavailable.
* A remote revocation succeeds before local cleanup.
* Local cleanup succeeds while remote confirmation is unavailable.
* The learner later signs in to the same account and authoritative progress is restored.

### Cancellation and back-out paths

* Sign-out does not require destructive confirmation.
* If the product presents an intermediate confirmation, the learner may cancel before session termination starts.
* Cancellation leaves the current session and account state unchanged.
* After local session termination, cancellation must not restore the old session.

### Failure paths

* **Local session removal fails:** Keep private data hidden, enter a safe locked state, and require retry or application restart.
* **Remote revocation fails:** Complete local sign-out and truthfully indicate that remote revocation could not be confirmed if this affects security.
* **Network unavailable:** Complete local sign-out.
* **Request timeout:** Do not leave the account visibly signed in merely because remote confirmation is missing.
* **Session already expired:** Treat the learner as signed out and clear local private state.
* **Permission denied:** Clear local access and return to unauthenticated entry.
* **Partial failure:** Distinguish successful local sign-out from unconfirmed remote revocation.
* **Unknown error:** Prioritize removal of local private access.

### Recovery rules

* Local sign-out must be retryable until active private state is removed.
* A remote-revocation retry must not recreate the local session.
* The learner must sign in again to regain access.
* If stale private content remains cached, it must remain inaccessible and must not display during the next account transition.
* A sign-out request sent more than once must have the same signed-out outcome.

### Postconditions

```text
User-visible postcondition:
The learner sees unauthenticated account access and cannot navigate back into protected account views.

Authoritative product-state postcondition:
The active device no longer holds a usable current session. Remote revocation status is recorded or reconciled where applicable.

No-change postcondition after cancellation:
The current session and visible account state remain active.
```

### Required downstream states

* sign-out action available;
* optional pre-action cancellation;
* sign-out in progress;
* local sign-out completed;
* offline local sign-out;
* remote revocation unconfirmed;
* session already expired;
* local cleanup failure;
* safe locked state; and
* unauthenticated navigation reset.

### Privacy and accessibility notes

* Sign-out must remove private content from the accessibility tree.
* Shared-device privacy takes precedence over waiting for remote confirmation.
* Sign-out status must be announced without exposing account details.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-008 — View learning path

```text
Flow ID: DQ-FLOW-008
Flow name: View learning path
Primary actor: Learner
Supporting actors: Published-content system, authoritative progress system
Related capability IDs:
- DQ-CAP-012
- DQ-CAP-013
- DQ-CAP-014
- DQ-CAP-015
- DQ-CAP-022
Scope classification: CORE MVP
Entry points:
- Successful registration
- Successful sign-in
- Lesson completion
- Return from profile or support
- Application relaunch with valid session
Preconditions:
- The learner is authenticated.
- The current account identity is resolved.
User goal:
- Understand available learning content, completed work, current position, and the recommended next lesson.
Authoritative outcome:
- The learner sees a path based on published content and reconciled authoritative progress.
```

### Normal success path

1. The learner enters the learning path.
2. Published units and lessons are retrieved or safely loaded from valid last-known content.
3. Authoritative completion progress is retrieved or reconciled.
4. The path presents the approved foundational subjects in their approved order.
5. Published lessons are identified as:

   * completed;
   * recommended next;
   * otherwise available; or
   * unavailable because they are unpublished or incompatible.
6. The recommended next lesson is derived from published content and authoritative progress.
7. Completed lessons are clearly distinguishable without relying on color alone.
8. The learner may select an available lesson and enter DQ-FLOW-009.
9. The product does not display levels, hearts, streaks, badges, leaderboard position, or social progress.
10. The learner’s progress remains private.

### Alternate valid paths

* **First-time learner:** No lessons are complete, and the first approved available lesson is recommended.
* **Returning learner:** Previously completed lessons and the next available lesson are shown.
* **All currently available lessons complete:** The learner sees a completion state explaining that all currently published lessons are complete.
* **No available lesson:** The learner sees an honest content-unavailable state rather than an empty or broken path.
* **Offline:** Valid account-bound last-known path and progress may appear read-only and marked potentially stale.
* **Progress changed on another device:** DQ-FLOW-015 reconciles and updates the path.
* **Content changed:** Compatible content is refreshed; incompatible content follows DQ-CAP-023 handling.

### Cancellation and back-out paths

* Viewing the learning path creates no authoritative state.
* The learner may leave for profile, policy, support, or sign-out.
* A refresh may be cancelled by leaving the surface; it must not alter authoritative progress.
* Selecting a lesson may be cancelled before the lesson starts under DQ-FLOW-009.

### Failure paths

* **Initial content loading failure:** Show retry and do not display invented lessons.
* **Progress loading failure with valid cached state:** Show last-known account-bound progress marked stale.
* **Progress loading failure without valid cached state:** Show a progress-unavailable state and prevent misleading completion indicators.
* **Offline:** Disable lesson start and protected writes.
* **Unpublished lesson referenced by stale content:** Remove it from active availability and reconcile the recommendation.
* **No published lessons:** Show a truthful no-available-content state.
* **Stale progress:** Mark the state and trigger DQ-FLOW-015.
* **Content-version mismatch:** Do not allow the affected lesson to start until compatibility is resolved.
* **Session expired:** Remove private progress from view and require sign-in.
* **Permission denied:** Do not expose progress; provide a safe account-access recovery path.
* **Server unavailable:** Show appropriate last-known state or a retryable unavailable state.
* **Unknown error:** Preserve safe navigation and retry.

### Recovery rules

* Manual refresh must remain available when online.
* App foreground may trigger DQ-FLOW-015.
* Completed authoritative work must not disappear silently.
* If local and authoritative progress disagree, authoritative progress controls after reconciliation.
* If the server already records completion, the path must display it rather than requesting another completion.
* Cached content must remain associated with its content version and account.

### Postconditions

```text
User-visible postcondition:
The learner sees available published lessons, completed work, and the recommended next lesson, or a truthful offline or unavailable state.

Authoritative product-state postcondition:
Viewing the path creates no progress or reward state. A reconciliation may update the displayed representation to match existing authoritative state.

No-change postcondition after cancellation:
No lesson attempt, completion, XP award, or profile change occurs.
```

### Required downstream states

* initial loading;
* first-time learner;
* returning learner;
* partially completed path;
* recommended next lesson;
* completed lesson;
* available lesson;
* unpublished or unavailable content;
* no published lessons;
* all current lessons complete;
* manual refresh;
* refresh in progress;
* stale progress;
* offline read-only path;
* content-version mismatch;
* progress unavailable;
* server error;
* session expired; and
* permission denied.

### Privacy and accessibility notes

* Only the authenticated learner’s progress may be shown.
* Path order, availability, completion, and recommendation must be accessible without color-only meaning.
* Long translated lesson titles must wrap.
* Any recommended status must be announced without implying personalized financial advice.

### Open decisions

* The public-launch curriculum floor remains unresolved in `02_MVP_SCOPE.md`, but it does not prevent the beta path flow from being defined.

---

## DQ-FLOW-009 — Start lesson

```text
Flow ID: DQ-FLOW-009
Flow name: Start lesson
Primary actor: Learner
Supporting actors: Published-content system, protected lesson-attempt system
Related capability IDs:
- DQ-CAP-013
- DQ-CAP-014
- DQ-CAP-016
- DQ-CAP-023
- DQ-CAP-039
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Selection of an available lesson from the learning path
Preconditions:
- The learner is authenticated.
- The selected lesson appears available.
- Network connectivity is available.
User goal:
- Begin the selected approved learning activity.
Authoritative outcome:
- Compatible published lesson content is loaded and an authoritative attempt is established when required.
```

### Normal success path

1. The learner selects an available lesson.
2. The product verifies that the learner still has a valid session.
3. The product verifies that the lesson:

   * exists;
   * is published;
   * is available under the current path rules; and
   * has a compatible content version.
4. The approved lesson content is loaded in the learner’s selected language.
5. Any required protected lesson attempt is established.
6. The learner sees the first learning interaction.
7. Energy is evaluated by the authoritative system (section 2.1): with 0 energy the attempt is not started or resumed, and the learner sees that energy is out and the time until the next unit (`DQ-STATE-196`). No payment gate or paid refill exists.
8. The learner proceeds to DQ-FLOW-010.

### Alternate valid paths

* The selected lesson was previously completed but remains available for review or replay under an approved path rule.
* A valid existing incomplete attempt from the same live session is resumed when the authoritative system confirms it.
* The learner returns to the path before meaningful interaction.
* The lesson recommendation changed after selection, but the selected lesson remains valid and available.

### Cancellation and back-out paths

* Before meaningful interaction, the learner may return to the learning path without confirmation.
* No completion or XP is created.
* A newly created but unused attempt may be closed or retained as non-completed according to the later data specification.
* If lesson loading is in progress, the learner may leave without creating visible progress.
* Retry remains available.

### Failure paths

* **Offline:** Lesson start is prohibited. The learner remains on the path with reconnection guidance.
* **Lesson unpublished since path load:** Explain that the lesson is no longer available and return to the refreshed path.
* **Lesson not found:** Return to the path and reconcile content.
* **Content-version mismatch:** Do not begin the lesson. Refresh compatible content or provide a retry path.
* **Session expired:** Require reauthentication and preserve the intended lesson destination where safe.
* **Permission denied:** Do not load protected attempt state.
* **Lesson content incomplete in the selected language:** Treat the lesson as unavailable for that language.
* **Attempt creation definitely failed:** Do not present the lesson as started.
* **Attempt creation outcome unknown:** Reconcile whether an attempt already exists before creating another.
* **Request timeout:** Preserve the selected lesson destination and allow safe retry after reconciliation.
* **Server unavailable:** Return to a retryable lesson-loading state.
* **Unknown error:** Do not show partial lesson content that could be inconsistent or misleading.

### Recovery rules

* The learner may retry after connectivity or service recovery.
* A duplicate lesson-start request must not create conflicting active attempts.
* An outcome-unknown attempt creation must be reconciled before another attempt is established.
* After reauthentication, the learner may resume the intended lesson when it remains published and compatible.
* If the lesson becomes unavailable, the learner returns to the refreshed path.
* Offline-cached content must not be used to begin or complete a new lesson.

### Postconditions

```text
User-visible postcondition:
The learner sees the first interaction of the selected lesson or a truthful unavailable or retry state.

Authoritative product-state postcondition:
A lesson attempt exists when required, bound to the correct learner, lesson, and compatible content version. No completion or XP exists yet.

No-change postcondition after cancellation:
The lesson remains incomplete and no reward is awarded.
```

### Required downstream states

* lesson selected;
* loading;
* available and active;
* cancellation before interaction;
* offline prohibition;
* lesson unpublished;
* lesson not found;
* incompatible content version;
* missing translation;
* session expired;
* permission denied;
* attempt creation failed;
* attempt creation outcome unknown;
* server unavailable; and
* retry.

### Privacy and accessibility notes

* Lesson content and attempt state must belong to the current learner.
* Loading and failure status must be announced.
* The first meaningful control must receive logical focus.
* Lesson availability must not depend on unresolved heart or level mechanics.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-010 — Select and submit an answer

```text
Flow ID: DQ-FLOW-010
Flow name: Select and submit an answer
Primary actor: Learner
Supporting actors: Protected answer-evaluation system
Related capability IDs:
- DQ-CAP-017
- DQ-CAP-018
- DQ-CAP-034
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Active lesson question or equivalent interaction
Preconditions:
- A compatible active lesson attempt exists.
- The learner is viewing an unanswered interaction.
User goal:
- Deliberately select and submit a response for evaluation.
Authoritative outcome:
- One response is accepted and evaluated by the authoritative system for the active learner, attempt, and question.
```

### Normal success path

1. The learner reviews the question and available responses.
2. Submission is unavailable while no response is selected.
3. The learner selects one response.
4. The selected state is identifiable through text, semantics, or iconography in addition to visual styling.
5. The learner may change the selection before submission.
6. Selection does not automatically submit.
7. The learner explicitly submits the selected response.
8. The submission control enters a pending state and duplicate taps are ignored.
9. The authoritative system validates:

   * current session;
   * current learner;
   * active attempt;
   * current question;
   * content version; and
   * selected option.
10. The authoritative system evaluates the response.
11. One accepted answer result is recorded.
12. The product transitions to DQ-FLOW-011.

### Alternate valid paths

* The learner changes the selected response multiple times before submission.
* The learner deselects or replaces the response before submission when the interaction permits it.
* The learner leaves before submission under DQ-FLOW-012.
* A repeated submission request resolves to the already accepted answer result.
* The response is correct or incorrect; both are valid learning outcomes.

### Cancellation and back-out paths

* Before submission, the learner may exit under DQ-FLOW-012.
* An unsubmitted selection creates no authoritative answer result.
* The learner may cancel an exit confirmation and return with the selection preserved during the active session.
* After the response is accepted, back-out must not imply that the submitted answer was withdrawn.

### Failure paths

* **No answer selected:** Submission remains unavailable.
* **Invalid option:** Reject the submission and require a valid available response.
* **Duplicate tap:** Accept at most one answer submission.
* **Already answered:** Return the existing authoritative result rather than recording another answer.
* **Submission in progress:** Prevent selection changes that would create ambiguity unless the pending request is safely cancelled before transmission.
* **Network unavailable before transmission:** Preserve the selected response and identify it as unsubmitted.
* **Request definitely failed:** Preserve the selected response and permit retry.
* **Request timeout with outcome unknown:** Do not invite immediate resubmission. Reconcile whether the answer was accepted.
* **Response accepted but confirmation lost:** Retrieve the accepted result and continue to feedback.
* **Session expired:** Preserve the unsubmitted selection when safe, require reauthentication, and reconcile before submission.
* **Permission denied:** Do not record the response.
* **Content-version mismatch:** Stop submission and require compatible lesson recovery.
* **Stale question:** Reconcile the active attempt and question position.
* **Server unavailable:** Preserve the selected response and allow retry.
* **Unknown error:** Distinguish unknown acceptance status from definite failure.

### Recovery rules

* Unsubmitted selection should remain available after retryable failures during the active lesson session.
* If outcome is unknown, the product must query or reconcile the authoritative answer state.
* If the answer was accepted, the learner proceeds to feedback without submitting again.
* If the answer was not accepted, the learner may retry the same selected response.
* Reauthentication must occur before protected submission continues.
* Retry must not produce duplicate answer records or duplicated downstream rewards.

### Postconditions

```text
User-visible postcondition:
The learner sees that the answer is being checked and then proceeds to respectful feedback, or receives a truthful retry or reconciliation state.

Authoritative product-state postcondition:
One answer result exists for the applicable attempt and question when submission succeeds.

No-change postcondition after cancellation:
An unsubmitted selection creates no authoritative answer result.
```

### Required downstream states

* no selection;
* response selected;
* changed selection;
* submission unavailable;
* submitting;
* duplicate tap suppressed;
* correct result pending feedback;
* incorrect result pending feedback;
* offline with unsubmitted selection;
* request definitely failed;
* outcome unknown;
* already answered;
* session expired;
* permission denied;
* stale question;
* content-version mismatch;
* server unavailable; and
* retry.

### Privacy and accessibility notes

* Answer content must not be included in privacy-minimized routine diagnostics unless explicitly approved.
* Selection, submission, pending state, and result must be announced accessibly.
* Correctness must not be signaled through color alone.
* No response timer is permitted.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-011 — Receive answer feedback and continue

```text
Flow ID: DQ-FLOW-011
Flow name: Receive answer feedback and continue
Primary actor: Learner
Supporting actors: Protected answer-evaluation system, published-content system
Related capability IDs:
- DQ-CAP-018
- DQ-CAP-037
- DQ-CAP-038
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Accepted answer submission
- Reconciliation of a previously accepted answer
Preconditions:
- An authoritative answer result exists.
User goal:
- Understand whether the response was correct, why, and what to do next.
Authoritative outcome:
- The accepted result is communicated accurately and the lesson advances to the next interaction or completion transition.
```

### Normal success path

1. The product presents the authoritative correct or incorrect result.
2. The result uses text and accessible semantics in addition to color.
3. The product makes a useful explanation in the selected language available from the result, behind a details control; it is not shown by default (`DQ-DEC-020`).
4. Relevant English financial terminology may be included where it supports comprehension.
5. Incorrect feedback remains respectful, nonjudgmental, and educational.
6. The answer used energy — 1, or 2 when incorrect — as the server recorded it (section 2.1). An incorrect answer does not end the attempt; the correct option is shown at once, and the question will be asked again after the first pass.
7. The learner may open the explanation with the details control; it appears only after activation.
8. The learner explicitly continues.
9. If the server names another question — the next in order, or a missed question returning as a review (`DQ-STATE-198`) — it becomes active.
10. If every question has now been answered correctly, the product transitions to DQ-FLOW-013.

### Alternate valid paths

* The answer is correct.
* The answer is incorrect.
* The learner uses assistive technology and the result is announced automatically.
* Reduced-motion preference suppresses nonessential transitions.
* The learner exits while feedback is displayed under DQ-FLOW-012.
* The explanation includes a qualification that the concept may vary by institution, state, tax status, or individual circumstance.

### Cancellation and back-out paths

* The learner may exit while feedback is displayed.
* The accepted answer remains authoritative.
* Exiting does not reverse correctness or erase the accepted answer.
* If the learner cancels exit, the same feedback remains visible.
* Continuing cannot be undone merely by navigating back.

### Failure paths

* **Explanation unavailable but result known:** Preserve and display the result, identify that the explanation could not be loaded, and offer retry. This is a content failure.
* **Result retrieval failure with known accepted submission:** Reconcile rather than asking the learner to submit again.
* **Network unavailable after result cached:** Display the accepted result and available explanation; do not advance into actions requiring connectivity without confirmation.
* **Network unavailable before feedback retrieved:** Show an outcome-pending recovery state.
* **Content-version mismatch:** Preserve the accepted result and provide a safe exit or compatible recovery path.
* **Session expired:** Remove protected lesson details where required, reauthenticate, and reconcile the accepted result.
* **Permission denied:** Stop protected content display and require account recovery.
* **Continue request duplicated:** Advance only once.
* **Final-question status stale:** Reconcile whether another question remains or completion should begin.
* **Unknown error:** Do not change a known correct result into an unknown or incorrect result.

### Recovery rules

* Feedback retrieval may be retried without resubmitting the answer.
* A known accepted answer must remain accepted after reauthentication or relaunch.
* If the explanation cannot be recovered, the learner must receive a safe fallback explaining that the detailed explanation is temporarily unavailable; the issue must remain visible for QA.
* Continuing must be idempotent and must not skip multiple questions.
* The learner resumes at the accepted result or next confirmed question.

### Postconditions

```text
User-visible postcondition:
The learner understands the answer result and explanation and advances safely or exits with the accepted result preserved.

Authoritative product-state postcondition:
No new answer result is created. The attempt advances only to the next valid interaction or completion transition.

No-change postcondition after cancellation:
The accepted answer remains recorded and the learner remains at the same feedback state if exit is cancelled.
```

### Required downstream states

* correct feedback;
* incorrect feedback;
* explanation;
* qualified financial explanation;
* non-color result;
* continue available;
* continue in progress;
* duplicate continue suppressed;
* next question;
* final-question transition;
* explanation unavailable;
* feedback retrieval failure;
* outcome pending;
* offline;
* content-version mismatch;
* session expired; and
* exit from feedback.

### Privacy and accessibility notes

* Result announcements must not rely on motion, haptics, or color alone.
* Feedback must be respectful and free from shame.
* Explanations must remain readable at increased text sizes.
* Screen-reader focus moves to the result. The result, and after a miss the correct answer, are announced once; the hidden explanation is not announced because an answer was submitted (`DQ-DEC-020`).
* The details control has a clear accessible label and exposes its expanded or collapsed state; once activated, the explanation follows it in reading order, before the continue action. Sighted and screen-reader users get the same disclosure.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-012 — Exit or interrupt lesson

```text
Flow ID: DQ-FLOW-012
Flow name: Exit or interrupt lesson
Primary actor: Learner
Supporting actors: Protected lesson-attempt system, session system
Related capability IDs:
- DQ-CAP-019
- DQ-CAP-039
Scope classification: BETA REQUIRED
Entry points:
- Visible exit or back action during a lesson
- Application backgrounding
- Application termination
- Session expiration
- Connectivity loss
Preconditions:
- A lesson has been selected or started.
User goal:
- Leave or survive interruption without being misled about what work was preserved.
Authoritative outcome:
- The learner returns to a safe destination with a truthful distinction between unsubmitted work, accepted answers, incomplete attempt state, and completed progress.
```

### Normal success path: exit before meaningful interaction

1. The learner chooses to leave before selecting or submitting a response.
2. No confirmation is required.
3. The learner returns to the learning path.
4. No lesson completion or XP is created.

### Normal success path: exit after selection but before submission

1. The learner chooses to leave after selecting but before submitting.
2. The product explains that the current unsubmitted selection will be discarded.
3. The learner confirms exit.
4. The selection is discarded.
5. The learner returns to the learning path.
6. No answer result, completion, or XP is created.

### Normal success path: exit after one or more accepted answers

1. The learner chooses to leave after meaningful interaction.
2. The product explains that the lesson is not complete and that in-progress lesson position is not guaranteed to persist across exit.
3. The learner confirms exit.
4. Accepted answer results already recorded remain associated with the incomplete attempt as governed by later data specifications.
5. The lesson is not marked complete.
6. No completion XP is awarded.
7. On the next start, the default MVP behavior is to restart the incomplete lesson unless the authoritative system explicitly confirms a resumable compatible attempt.

### Application backgrounding

1. Temporary in-memory lesson state may remain while the application is briefly backgrounded.
2. On foreground return, session, connectivity, attempt state, and content compatibility are checked.
3. If all remain valid, the learner resumes at the same safe state.
4. If they do not remain valid, the learner receives an explanation and a restart, reauthentication, or reconciliation path.

### Application termination

1. Unsubmitted selections are not authoritative and may be lost.
2. Accepted answer results remain accepted only when the authoritative system recorded them.
3. Incomplete lesson position is not promised across full termination.
4. On relaunch, the learner returns to the learning path or a confirmed resumable attempt.
5. Completion uncertainty is handled through DQ-FLOW-014.

### Alternate valid paths

* The learner cancels the exit confirmation and continues.
* Connectivity is lost while the learner is reading a question but before submission.
* Connectivity is lost while feedback already exists locally.
* The session expires while an unsubmitted response is selected.
* The learner backgrounds and returns without state loss.
* A compatible authoritative resumable attempt exists and is restored.

### Cancellation and back-out paths

* Exit before meaningful interaction requires no confirmation.
* Exit after a selected response or accepted answer requires confirmation because work may be lost or the lesson may restart.
* Cancelling exit returns the learner to the same lesson state.
* No authoritative accepted answer is reversed by cancelling or confirming exit.
* Unsaved selection behavior must be explicit.

### Failure paths

* **Connectivity loss before submission:** Preserve the selection during the active session and identify it as unsubmitted.
* **Connectivity loss after submission with unknown outcome:** Enter answer reconciliation rather than allowing exit to erase uncertainty.
* **Session expired:** Hide protected content where required, preserve non-sensitive intent, and require reauthentication.
* **Application termination during answer submission:** Reconcile the answer on return.
* **Application termination during completion:** Use DQ-FLOW-014.
* **Content version changed while backgrounded:** Do not continue an incompatible attempt without reconciliation.
* **Attempt no longer available:** Explain that the incomplete lesson must restart.
* **Unknown interruption error:** Return to the closest safe state without claiming that unconfirmed work was saved.

### Recovery rules

* The product must explicitly distinguish:

  * unsubmitted selection;
  * accepted answer;
  * incomplete attempt;
  * completion submission pending; and
  * completed lesson.
* No offline completion is allowed.
* A confirmed accepted answer must not be submitted again after interruption.
* An incomplete lesson may restart without being marked complete.
* Completion uncertainty must be reconciled before another completion submission.
* Reauthentication returns the learner to the closest safe state when compatible.

### Postconditions

```text
User-visible postcondition:
The learner returns to the path, resumes a valid attempt, or receives a clear explanation that the incomplete lesson must restart.

Authoritative product-state postcondition:
Accepted answers remain accepted when recorded. The lesson remains incomplete unless completion was separately confirmed.

No-change postcondition after cancellation:
The learner remains in the active lesson state and no authoritative state is reversed.
```

### Required downstream states

* exit before interaction;
* selected but unsubmitted;
* exit confirmation;
* exit cancelled;
* exit confirmed;
* accepted answers but incomplete;
* backgrounded;
* foreground-resume check;
* temporary state restored;
* session expired;
* connectivity lost;
* content-version changed;
* app terminated;
* incomplete attempt restart;
* authoritative resumable attempt;
* answer outcome unknown; and
* completion outcome unknown.

### Privacy and accessibility notes

* Exit confirmation must explain consequences in plain language.
* Focus must return to the initiating control when exit is cancelled.
* Background snapshots or task-switcher representations must not expose unnecessary private lesson information where platform controls permit.
* No punitive language may be used for leaving a lesson.

### Open decisions

* Detailed retention of incomplete attempt records belongs in `07_DATABASE_AND_PRIVACY.md`.
* The flow establishes the MVP user-facing contract: incomplete lesson position is not guaranteed across exit or termination, and the product must never claim preservation without authoritative confirmation.

---

## DQ-FLOW-013 — Complete lesson

```text
Flow ID: DQ-FLOW-013
Flow name: Complete lesson
Primary actor: Learner
Supporting actors: Protected lesson-completion system, authoritative progress system
Related capability IDs:
- DQ-CAP-020
- DQ-CAP-021
- DQ-CAP-022
- DQ-CAP-024
- DQ-CAP-030
- DQ-CAP-034
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Completion of the final lesson interaction
Preconditions:
- All required lesson interactions for the active attempt have authoritative answer results.
- The attempt uses a compatible content version.
User goal:
- Finish the lesson, understand the result, receive any approved XP, and return to the updated learning path.
Authoritative outcome:
- The lesson is completed or not completed according to the approved completion threshold, with idempotent progress and XP handling.
```

> **COMPLETION THRESHOLD: PERFECT SCORE**
>
> DQ-CAP-030 is approved and decided in `02_MVP_SCOPE.md` section 14.3.
>
> **A lesson is complete only when every answer in the attempt is evaluated correct by the authoritative system.**
>
> **Restated by `DQ-DEC-015`:** complete when every question has been answered correctly once, re-asked answers included (section 2.1). A missed question returns until it is answered correctly, so a current attempt does not end with the threshold unmet.
>
> The threshold is evaluated server-side. The client never decides completion. The rule is recorded as a beta hypothesis: its frustration and learning consequences must be measured during beta and reported against `01_PRODUCT_CHARTER.md` section 8.
>
> The learner must be able to know the rule before it matters. `04_SCREEN_STATE_MATRIX.md` requires the requirement to be communicated on `DQ-SCR-010` at lesson start, not disclosed for the first time on failure.

### Normal success path when the completion threshold is met

1. The final answer feedback is completed.
2. The product initiates lesson completion for the active attempt.
3. The submission control enters a pending state and duplicate actions are suppressed.
4. The authoritative system validates:

   * learner identity;
   * active attempt;
   * lesson identity;
   * content version;
   * accepted answer results; and
   * the approved completion threshold.
5. The authoritative system determines that every answer in the attempt was correct, so the threshold is met.
6. One completion record is created or an existing completion is returned.
7. Any approved nonredeemable XP is calculated and awarded authoritatively.
8. The learner sees a restrained completion acknowledgement and result summary.
9. The acknowledgement does not include levels, badges, leaderboard status, or redeemable rewards. An approved streak representation may appear under DQ-CAP-028 once its day boundary is decided; it must carry no loss, urgency, or countdown framing.
10. The learner continues.
11. Progress is refreshed or reconciled.
12. The learner returns to DQ-FLOW-008 with updated completion and next-lesson state.

### Normal success path when the completion threshold is not met

1. The authoritative system determines that at least one answer in the attempt was incorrect, so the threshold is not met.
2. The attempt result is acknowledged respectfully. The learner is told what they got right, not only what they got wrong.
3. The lesson is not represented as completed, and the reason is stated plainly rather than implied.
4. Any XP outcome follows the separately approved XP rule under DQ-CAP-024.
5. The learner is offered an immediate retry path without shame, delay, or penalty.
6. The result is never framed as failure, loss, or wasted effort. The Charter requires that a wrong answer lead to explanation and encouragement.
7. The learner may instead return to the learning path and retry later. Neither choice is presented as the better one.
8. Under `DQ-DEC-015` this path is reached only by an attempt ended under the superseded `DQ-DEC-001` rule; the learner starts a new attempt from the lesson start.

> **MISTAKE-ALLOWANCE INTERACTION — RESOLVED by `DQ-DEC-015` (section 2.1).** The text below is kept as history.
>
> DQ-CAP-026 is approved in principle, but its size, scope, and reset rule are undecided.
>
> Because the completion threshold is a perfect score, an attempt can no longer complete once any answer is incorrect. An allowance greater than one therefore permits a learner to continue answering questions in an attempt that has already failed. `02_MVP_SCOPE.md` section 14.2 records this interaction, and `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 1 sets out the coherent combinations.
>
> Until that decision is made, this flow does not state how many incorrect answers an attempt tolerates, and no deduction or gating may be implemented.

### Alternate valid paths

* The lesson was already completed in an earlier accepted request; the existing completion result is returned.
* The learner replays a previously completed lesson. The replay must not create an unauthorized duplicate completion or duplicate reward.
* XP is zero or positive according to the approved reward rule.
* The completion result is accepted but progress refresh continues afterward.
* The content-version conflict is detected before completion and must be reconciled.

### Cancellation and back-out paths

* Before completion submission begins, the learner may remain on final feedback or exit under DQ-FLOW-012.
* Once completion submission begins, the learner may leave the application, but the action must be treated as pending or outcome unknown.
* Leaving does not cancel a completion already accepted by the authoritative system.
* A completed lesson cannot be undone through ordinary back navigation.

### Failure paths

* **Duplicate completion request:** Return the original accepted completion result.
* **Already-completed lesson:** Reconcile to the existing completion and do not duplicate XP.
* **Network unavailable before submission:** Preserve the completion-ready attempt and allow retry when online.
* **Request definitely failed:** Keep the attempt completion-ready and permit retry.
* **Timeout with outcome unknown:** Use DQ-FLOW-014 before sending another completion request.
* **Server succeeded but confirmation failed:** Reconcile to the recorded completion.
* **Content-version mismatch:** Do not calculate completion against incompatible content. Preserve the attempt for resolution.
* **Session expired:** Require reauthentication, then reconcile the attempt and completion status.
* **Permission denied:** Do not create progress or XP.
* **Partial failure—completion recorded, XP status unknown:** Reconcile both completion and XP without duplicating either.
* **Partial failure—XP recorded, progress display stale:** Refresh progress and return the accepted result.
* **Server unavailable:** Preserve the completion-ready attempt and allow retry.
* **Unknown error:** Distinguish unknown outcome from confirmed failure.

### Recovery rules

* Completion requests must be idempotent.
* XP must not be awarded more than once for the same eligible completion event.
* An uncertain completion must be reconciled under DQ-FLOW-014.
* A confirmed completion must remain completed across relaunch, sign-out/sign-in, and another device.
* A stale learning path must be refreshed under DQ-FLOW-015.
* The client must not calculate or declare final completion, correctness, or XP independently.
* A replay must follow an approved reward policy and must not exploit duplicate requests.

### Postconditions

```text
User-visible postcondition:
The learner sees a respectful completion or not-yet-complete result and an appropriate next action.

Authoritative product-state postcondition:
The lesson completion and any XP award are recorded once according to the approved completion and reward rules.

No-change postcondition after cancellation:
If completion submission has not begun, no completion or XP is created. If submission has begun, the outcome must be reconciled rather than treated as cancelled.
```

### Required downstream states

* final answer completed;
* completion-ready;
* completion submitting;
* duplicate action suppressed;
* threshold met;
* threshold not met;
* completion acknowledgement;
* XP awarded;
* no XP awarded;
* already completed;
* replay;
* request definitely failed;
* outcome unknown;
* completion recorded but confirmation missing;
* partial completion/XP reconciliation;
* content-version conflict;
* session expired;
* permission denied;
* retry; and
* return to updated path.

### Privacy and accessibility notes

* Completion and XP must remain private.
* Completion must be announced accessibly without relying on animation.
* Motion must not block return navigation.
* Result copy must remain educational and nonjudgmental.
* XP must be identified as nonredeemable and must not imply financial value where clarification is needed.

### Open decisions

**Blocking decision: approved completion threshold.**

A final contract requires formal resolution of DQ-CAP-030, including whether completion is based on:

* an approved score threshold;
* participation plus recorded mastery;
* required correction or review;
* another explicitly approved rule; or
* a perfect score, if formally justified and approved.

The decision must also clarify the relationship between threshold failure, retry, review, and XP.

---

## DQ-FLOW-014 — Resume after failed or uncertain completion

```text
Flow ID: DQ-FLOW-014
Flow name: Resume after failed or uncertain completion
Primary actor: Learner
Supporting actors: Protected lesson-completion system, authoritative progress system
Related capability IDs:
- DQ-CAP-021
- DQ-CAP-022
- DQ-CAP-039
Scope classification: BETA REQUIRED
Entry points:
- Relaunch after completion submission
- Return after completion timeout
- Foreground after interruption during completion
- Retry from a completion-error state
Preconditions:
- A completion submission was initiated or may have been initiated.
User goal:
- Learn whether completion succeeded and continue without losing work or receiving duplicate rewards.
Authoritative outcome:
- Completion and XP status are reconciled to one definitive authoritative result.
```

### Normal success path: server already recorded completion

1. The learner returns after an interruption or timeout.
2. The product identifies the relevant account, lesson, attempt, and completion request.
3. The authoritative system is queried for the accepted result.
4. The system confirms that completion was recorded.
5. The original completion and XP result is returned.
6. No new completion or XP is created.
7. The learner sees a brief explanation that the prior submission was recovered.
8. The learner continues to the updated learning path.

### Normal success path: server did not record completion

1. The product confirms that no completion was recorded.
2. The completion-ready attempt remains valid and compatible.
3. The learner is told that the prior submission did not complete.
4. The learner retries the same completion action.
5. The authoritative system records one result.
6. The learner continues through DQ-FLOW-013.

### Alternate valid paths

* The server recorded completion but progress display is stale.
* Completion exists but XP reconciliation is still required.
* The content version changed after the attempt became completion-ready.
* The learner signs out and later signs in before reconciliation.
* The learner returns on another device.

### Cancellation and back-out paths

* The learner may leave the reconciliation state.
* Leaving must not erase the pending reconciliation reference.
* The product must not invite a new lesson completion for the same attempt until the outcome is resolved.
* A confirmed completion remains authoritative even if the learner leaves before viewing confirmation.

### Failure paths

* **Offline:** Explain that completion status cannot be confirmed and preserve the pending reconciliation.
* **Server unavailable:** Keep the status as unknown and allow retry later.
* **Session expired:** Require reauthentication, then continue reconciliation.
* **Permission denied:** Stop and provide a protected support path.
* **Attempt not found:** Check authoritative progress before concluding that completion failed.
* **Completion found but reward detail unavailable:** Display completion as confirmed and continue reward reconciliation separately.
* **Content-version conflict with no completion:** Do not resubmit until the attempt is resolved under DQ-CAP-023.
* **Duplicate retry:** Return the same accepted result.
* **Unknown error:** Keep the result explicitly unknown.

### Recovery rules

* “Outcome unknown” must remain distinct from “failed.”
* The completion request identity must be reusable for reconciliation.
* If completion exists, retries return the accepted result.
* If completion does not exist and the attempt remains valid, retry uses the same logical completion operation.
* No duplicate XP, completion, or progress record may result.
* The learner may resume reconciliation after relaunch, sign-in, or another device when the authoritative system can identify the operation.

### Postconditions

```text
User-visible postcondition:
The learner receives a confirmed completion, a confirmed non-completion with retry, or an explicitly unresolved status.

Authoritative product-state postcondition:
Exactly one completion and eligible XP result exists, or no completion exists and the attempt remains eligible for safe retry.

No-change postcondition after cancellation:
The pending or confirmed authoritative outcome remains unchanged and must be reconciled later.
```

### Required downstream states

* relaunch reconciliation;
* completion status checking;
* completion recovered;
* no completion recorded;
* safe retry;
* offline unknown;
* server unavailable;
* session expired;
* permission denied;
* attempt not found;
* completion confirmed but XP pending;
* stale progress;
* content-version conflict;
* duplicate retry; and
* unresolved outcome.

### Privacy and accessibility notes

* Recovery explanations must not expose internal identifiers.
* The distinction between complete, failed, and unknown must be announced clearly.
* Retry controls must remain accessible and must not rely on repeated animation.

### Open decisions

None beyond the completion-threshold decision governing DQ-FLOW-013.

---

## DQ-FLOW-015 — Refresh and reconcile progress

```text
Flow ID: DQ-FLOW-015
Flow name: Refresh and reconcile progress
Primary actor: Learner
Supporting actors: Authoritative progress system, published-content system
Related capability IDs:
- DQ-CAP-015
- DQ-CAP-022
- DQ-CAP-023
- DQ-CAP-039
Scope classification: CORE MVP / BETA REQUIRED
Entry points:
- Application foreground
- Manual refresh
- Sign-in
- Sign-out followed by sign-in
- Lesson completion
- Return from another device
- Stale-state detection
Preconditions:
- The learner is authenticated or has a safely identified account-bound read-only state.
User goal:
- See current progress without losing completed work or being misled by stale local state.
Authoritative outcome:
- Local displayed progress is reconciled to authoritative progress and compatible published content.
```

### Normal success path

1. A refresh or reconciliation trigger occurs.
2. The product confirms the current account identity.
3. Current published content versions and authoritative progress are retrieved.
4. The product compares them with the displayed state.
5. Confirmed completed lessons remain completed.
6. Newly completed work from another device appears.
7. Stale local completion that was never accepted is not promoted to authoritative completion.
8. The recommended next lesson is recalculated.
9. The learner sees the updated learning path.
10. No completed work is silently removed without a clear compatibility or account explanation.

### Alternate valid paths

* No differences are found.
* Progress changed on another device.
* A completion was recovered through DQ-FLOW-014.
* Content changed but existing progress remains compatible.
* Content changed and an incomplete attempt is incompatible.
* A learner signs out and signs in to the same account.
* A learner signs in to a different account; only that account’s progress appears.
* Offline last-known progress remains visible until connectivity returns.

### Cancellation and back-out paths

* A manual refresh may be abandoned by leaving the surface.
* Leaving does not cancel an authoritative refresh already accepted.
* No progress is deleted because the learner cancels a refresh.
* On return, stale-state indicators remain until reconciliation succeeds.

### Failure paths

* **Offline:** Keep valid last-known account-bound progress marked stale and read-only.
* **Server unavailable:** Preserve last-known state and allow retry.
* **Session expired:** Remove protected progress from active view and require sign-in.
* **Permission denied:** Do not display or modify progress.
* **Different account detected:** Remove the prior account’s visible state before loading the new account.
* **Local completion not present authoritatively:** Do not silently discard it if it represents an unresolved completion; route to DQ-FLOW-014.
* **Authoritative completion missing unexpectedly:** Present a progress discrepancy state and avoid claiming loss until investigated.
* **Content-version mismatch:** Preserve confirmed completion where interpretable and block incompatible incomplete attempts.
* **Partial refresh:** Do not mix content and progress versions in a misleading way.
* **Unknown error:** Retain safe last-known state and identify it as stale.

### Recovery rules

* Reconciliation may be retried.
* The authoritative system controls final progress.
* An unresolved completion must be reconciled rather than overwritten.
* Cross-device changes must converge without duplicate completion or XP.
* Account switching must clear or isolate the previous account’s state.
* Compatible completed work must survive content refresh.
* Incompatible incomplete attempts require restart or explicit recovery, not silent mutation.

### Postconditions

```text
User-visible postcondition:
The learner sees current authoritative progress or a clearly marked stale or unavailable state.

Authoritative product-state postcondition:
No new progress is created solely by refresh. Existing authoritative progress remains intact and the displayed representation aligns with it.

No-change postcondition after cancellation:
Authoritative progress remains unchanged. The displayed state may remain stale until the next successful reconciliation.
```

### Required downstream states

* foreground refresh;
* manual refresh;
* refreshing;
* no changes;
* progress updated;
* another-device change;
* same-account restoration;
* different-account transition;
* offline stale state;
* server unavailable;
* session expired;
* permission denied;
* unresolved local completion;
* content-version compatible;
* content-version incompatible;
* partial refresh prevented;
* progress discrepancy; and
* retry.

### Privacy and accessibility notes

* Progress from different accounts must never be combined.
* Refresh status and material changes must be announced.
* Stale-state indicators must not rely on color alone.
* Completed-work discrepancies must use calm, non-accusatory language.

### Open decisions

None that prevent approval of this flow.

---

## DQ-FLOW-016 — View and edit basic profile

```text
Flow ID: DQ-FLOW-016
Flow name: View and edit basic profile
Primary actor: Learner
Supporting actors: Protected profile system, language-preference system
Related capability IDs:
- DQ-CAP-001
- DQ-CAP-002
- DQ-CAP-008
Scope classification: BETA REQUIRED
Entry points:
- Authenticated profile or account settings
Preconditions:
- The learner is authenticated.
User goal:
- View and correct the display name or language preference.
Authoritative outcome:
- Approved profile fields are updated for the current learner only.
```

### Normal success path

1. The learner opens the basic profile.
2. The product displays the current:

   * display name; and
   * language preference.
3. The learner chooses to edit one or both fields.
4. The learner changes the display name and/or language.
5. The product validates:

   * required display-name rules; and
   * supported language.
6. The learner explicitly saves.
7. The protected profile system updates the current learner’s approved fields.
8. If language changed, all in-scope interface and content refresh coherently.
9. The learner returns to the profile with the confirmed values visible.
10. No biography, public profile, social handle, avatar upload, level, badge collection, streak, or leaderboard option is introduced.

### Alternate valid paths

* The learner changes only the display name.
* The learner changes only the language.
* The learner changes both fields in one save.
* The learner changes the language and returns to the learning path in the new language.
* The save already succeeded but confirmation was delayed; the profile reconciles to the accepted values.

### Cancellation and back-out paths

* The learner may cancel before saving.
* Unsaved edits are discarded.
* If the learner attempts to leave after making changes, the product must either:

  * clearly discard them; or
  * provide an unsaved-changes confirmation.
* Cancellation returns to the profile with prior authoritative values.
* No authoritative state changes.

### Failure paths

* **Missing display name:** Prevent save and identify the requirement.
* **Invalid display name:** Explain the approved constraint.
* **Unsupported language:** Reject the value.
* **Network unavailable:** Preserve edits locally within the active form and allow retry.
* **Request definitely failed:** Keep the prior authoritative profile and preserve pending edits.
* **Outcome unknown:** Reconcile the profile before another save.
* **Session expired:** Preserve non-sensitive pending edits when safe, reauthenticate, and resume.
* **Permission denied:** Do not modify the profile.
* **Partial failure:** Do not leave the profile in a state that falsely represents one field as saved if its outcome is unknown.
* **Localized content refresh failure after language save:** Keep the language preference authoritative but present a content-refresh recovery state.
* **Unknown error:** Do not overwrite the prior confirmed values.

### Recovery rules

* Pending edits remain available after retryable failures during the active edit session.
* An outcome-unknown save must be reconciled before resubmission.
* A completed language change must refresh all localized content without creating mixed-language flows.
* If the profile was updated on another device, reconciliation must display the current authoritative values.
* Reauthentication is required before a protected save continues after session expiration.

### Postconditions

```text
User-visible postcondition:
The learner sees the confirmed display name and language or receives a recoverable save error.

Authoritative product-state postcondition:
Only the current learner’s approved basic profile fields are updated.

No-change postcondition after cancellation:
The prior display name and language remain authoritative.
```

### Required downstream states

* profile loading;
* profile populated;
* edit mode;
* display-name validation;
* language selection;
* unsaved changes;
* discard confirmation;
* save in progress;
* save successful;
* offline;
* save definitely failed;
* outcome unknown;
* session expired;
* permission denied;
* language refresh in progress;
* language refresh failure; and
* cancellation.

### Privacy and accessibility notes

* The profile is private and must not imply public discoverability.
* User-entered display names must not be translated.
* Field labels, validation, save status, and unsaved-change warnings must be accessible.
* The flow must support increased text and logical focus after save.

### Open decisions

* Exact display-name length and character rules belong in the later data and copy specifications.
* These do not prevent approval of the flow.

---

## DQ-FLOW-017 — View privacy, terms, support, and policy information

```text
Flow ID: DQ-FLOW-017
Flow name: View privacy, terms, support, and policy information
Primary actor: Learner
Supporting actors: Policy-information provider, external resource provider
Related capability IDs:
- DQ-CAP-010
- DQ-CAP-043
Scope classification: BETA REQUIRED / LAUNCH REQUIRED
Entry points:
- Product onboarding
- Registration
- Basic profile or account settings
- Support entry
- Account deletion flow
Preconditions:
- The applicable resource has an approved destination or approved in-app content.
User goal:
- Understand DineroQuest’s privacy, terms, support, and account-deletion information.
Authoritative outcome:
- The learner reaches the requested approved resource without changing account or learning state.
```

### Normal success path

1. The learner selects one of the available resources:

   * privacy information;
   * terms;
   * support;
   * account-deletion information; or
   * external account-deletion request resource when launch-relevant.
2. The product identifies whether the resource is available in-app or through an approved external destination.
3. The resource opens in the selected language where available.
4. The learner reviews the information.
5. The learner returns to the same safe point in DineroQuest.
6. No policy acceptance is inferred merely from viewing a resource.
7. No account, progress, or profile state changes.

### Alternate valid paths

* The learner opens a resource before registration.
* The learner opens a resource while authenticated.
* The learner opens the external account-deletion resource.
* The learner changes language and reopens the appropriate localized resource.
* Support provides an external channel rather than in-app messaging.

### Cancellation and back-out paths

* The learner may close or leave the resource at any time.
* The learner returns to onboarding, registration, profile, support, or deletion flow as appropriate.
* No authoritative state changes.
* A required acknowledgement in registration remains incomplete until explicitly submitted through DQ-FLOW-004.

### Failure paths

* **External link cannot open:** Explain the failure and allow retry or safe return.
* **Offline:** Locally available approved content may remain accessible. External resources must be identified as unavailable.
* **Resource not configured:** Do not invent a URL or support address. Present an unavailable state.
* **Localized resource unavailable:** Offer the approved available-language handling without presenting a partially translated flow as complete.
* **Resource removed or stale:** Do not display unapproved cached legal content as current without version indication.
* **Return-to-app failure:** On relaunch, route through DQ-FLOW-001.
* **Session expired while viewing external content:** Resolve the session before returning to protected settings.
* **Unknown error:** Preserve the learner’s safe return destination.

### Recovery rules

* The learner may retry opening the resource.
* Failure to open an optional resource must not corrupt registration or account state.
* If access is required before a legal acknowledgement, the dependent action remains blocked until the approved resource is available.
* External deletion access must not be mistaken for completed deletion.
* Returning to the app must not repeat an unrelated prior submission.

### Postconditions

```text
User-visible postcondition:
The learner views the requested approved information or receives a truthful unavailable state.

Authoritative product-state postcondition:
No account, consent, profile, progress, or deletion state changes solely from viewing a resource.

No-change postcondition after cancellation:
The learner returns to the prior safe context with no authoritative state change.
```

### Required downstream states

* privacy resource;
* terms resource;
* support resource;
* account-deletion information;
* external deletion resource;
* resource loading;
* localized resource;
* external link failure;
* offline;
* resource not configured;
* stale resource;
* safe return;
* session resolution on return; and
* retry.

### Privacy and accessibility notes

* External resources must meet equivalent accessibility and bilingual expectations where within DineroQuest’s control.
* Link purpose must be clear before activation.
* Returning focus must be predictable.
* No unapproved support address or policy URL may be invented.

### Open decisions

* Final policy URLs, support destinations, publication versions, and language availability belong in later policy and release documents.
* DQ-CAP-043 external public resources become launch requirements but may be prepared earlier.

---

## DQ-FLOW-018 — Delete account

```text
Flow ID: DQ-FLOW-018
Flow name: Delete account
Primary actor: Learner
Supporting actors: Authentication system, protected account-deletion system, support provider
Related capability IDs:
- DQ-CAP-009
- DQ-CAP-032
- DQ-CAP-033
Scope classification: BETA REQUIRED
Entry points:
- Account or privacy settings
- External account-deletion resource where applicable
Preconditions:
- The learner is authenticated for in-app deletion or follows an approved external identity-verification process.
User goal:
- Permanently remove account access and initiate handling of associated data under the approved deletion and retention policy.
Authoritative outcome:
- Account access is removed and associated data is handled according to the approved deletion and retention policy.
```

### Required deletion-status distinctions

The product must distinguish:

```text
DELETION NOT ATTEMPTED
DELETION FAILED
DELETION STATUS UNKNOWN
DELETION COMPLETED
```

These states must never be collapsed into a generic deletion error.

### Normal success path

1. The learner opens account deletion from account settings.
2. The product explains:

   * that deletion is destructive;
   * that account access will be removed;
   * that associated learning progress will be handled according to the approved deletion and retention policy; and
   * that the action is different from sign-out.
3. The learner chooses to proceed.
4. The product requires explicit destructive confirmation.
5. The learner reauthenticates.
6. The product confirms that reauthentication applies to the current account.
7. The learner submits the final deletion request.
8. Duplicate submissions are suppressed.
9. The protected deletion system completes the approved deletion action.
10. The product receives authoritative confirmation.
11. Local session and private state are cleared.
12. Protected navigation is reset.
13. The learner sees a deletion-completed acknowledgement without private account details.
14. The learner returns to unauthenticated entry.
15. Signing in with the deleted account is no longer treated as normal account access.

### Alternate valid paths

* The learner cancels before final submission.
* Reauthentication fails and the learner retries.
* The learner uses an approved external deletion-request path.
* The server completes deletion but the application does not receive confirmation.
* The learner returns after deletion was completed on another device or through support.
* The approved deletion process schedules some data handling according to a later retention policy without falsely claiming immediate erasure of every record.

### Cancellation and back-out paths

* The learner may cancel before final deletion submission.
* Cancellation returns to account settings.
* No account or data state changes.
* Reauthentication alone does not delete the account.
* Once deletion is confirmed authoritatively, cancellation cannot reverse it.
* A new account, if allowed later, is a separate action and must not restore deleted progress automatically.

### Failure paths

#### Deletion not attempted

Applies when:

* the learner cancels before final submission;
* required confirmation is not completed;
* reauthentication is not completed; or
* validation prevents transmission.

Result:

* the account remains active;
* the current session remains active unless separately expired; and
* no deletion request exists.

#### Deletion failed

Applies only when the authoritative system confirms that deletion was rejected or did not occur.

Examples:

* reauthentication failed;
* permission was denied;
* the request was rejected before any destructive action;
* the authoritative system explicitly reports no deletion.

Result:

* the account remains active unless the session separately expires;
* the learner may retry after correcting the failure; and
* the product must not imply that deletion occurred.

#### Deletion status unknown

Applies when:

* the request timed out after transmission;
* connectivity was lost after submission;
* the server response was unavailable;
* the application terminated while deletion was processing; or
* a partial result prevents certainty.

Result:

* the product must not state either that deletion failed or completed;
* access to potentially deleted private state must be handled conservatively;
* reconciliation is required before another deletion request is issued.

#### Deletion completed

Applies when:

* authoritative confirmation is received; or
* later reconciliation confirms that deletion completed.

Result:

* account access is removed;
* local session and private state are cleared;
* the learner returns to unauthenticated entry; and
* associated data is handled according to the approved deletion and retention policy.

#### Additional failures

* **Network unavailable before submission:** Deletion is not attempted.
* **Reauthentication session expires:** Require reauthentication again.
* **Wrong account context:** Stop deletion and resolve the correct account.
* **Duplicate tap:** Process one deletion request.
* **Account already deleted:** Reconcile to completed deletion and clear local state.
* **Server completed deletion but confirmation failed:** Reconcile to completed deletion.
* **Permission denied:** Classify as deletion failed unless another result is possible.
* **Support escalation required:** Provide a support or external deletion path without exposing sensitive information.
* **Unknown error before transmission:** Deletion is not attempted.
* **Unknown error after transmission:** Deletion status is unknown.

### Recovery rules

* Destructive confirmation must be repeated after reauthentication if the prior confirmation context is no longer valid.
* Outcome-unknown deletion must be reconciled before retry.
* If the account no longer exists because deletion completed, local private state must be cleared.
* Failure to sign in alone is not sufficient proof of deletion; the product must avoid an unsupported conclusion.
* A repeated deletion request must not affect unrelated accounts.
* Support escalation must verify identity through an approved process.
* Local access must be removed when deletion is confirmed.
* The product must not claim immediate removal of all retained records until `07_DATABASE_AND_PRIVACY.md` defines and approves retention behavior.

### Postconditions

```text
User-visible postcondition:
The learner sees one truthful status: not attempted, failed, unknown, or completed.

Authoritative product-state postcondition:
If completed, account access is removed and associated data is handled according to the approved deletion and retention policy. If failed or not attempted, the account remains active. If unknown, reconciliation remains pending.

No-change postcondition after cancellation:
The account, progress, consent records, and session remain unchanged unless the session independently expires.
```

### Required downstream states

* deletion information;
* destructive warning;
* first confirmation;
* reauthentication;
* reauthentication failure;
* final confirmation;
* submission in progress;
* duplicate action suppressed;
* deletion not attempted;
* deletion failed;
* deletion status unknown;
* deletion completed;
* network unavailable before submission;
* timeout after submission;
* account already deleted;
* wrong account context;
* local state clearing;
* unauthenticated navigation reset;
* support escalation; and
* external deletion path.

### Privacy and accessibility notes

* The destructive nature and consequences must be announced clearly.
* Confirmation controls must be accessible and must not rely on color.
* The current account must be identified without exposing unnecessary private details.
* Support escalation must discourage sending passwords, bank data, Social Security numbers, or sensitive financial records.
* The flow must not imply deletion of unrelated legal or operational records before policy approval.

### Open decisions

* Data-retention periods, legal holds, backup handling, and deletion sequencing belong in `07_DATABASE_AND_PRIVACY.md`.
* Exact external deletion identity-verification behavior belongs in later privacy and operations documents.
* These decisions do not prevent approval of the user-facing status distinctions and safety contract.

---

## DQ-FLOW-019 — Submit beta feedback or request support

```text
Flow ID: DQ-FLOW-019
Flow name: Submit beta feedback or request support
Primary actor: Learner or beta tester
Supporting actors: Support provider, external feedback channel
Related capability IDs:
- DQ-CAP-010
- DQ-CAP-042
Scope classification: BETA REQUIRED
Entry points:
- Support information
- Beta feedback entry
- Recoverable error state
Preconditions:
- An approved support or beta-feedback destination exists.
User goal:
- Report a technical problem, confusion, or learning concern without exposing unnecessary sensitive information.
Authoritative outcome:
- One support or feedback submission is accepted by the approved channel, or the learner is directed to an available alternative.
```

### Normal success path

1. The learner opens support or beta feedback.
2. The learner chooses a category such as:

   * technical issue;
   * confusing navigation;
   * unclear lesson explanation;
   * content concern; or
   * general beta feedback.
3. The product explains that the learner should not include:

   * passwords;
   * Social Security numbers;
   * bank credentials;
   * account numbers;
   * transaction details;
   * credit reports; or
   * other sensitive financial information.
4. The learner provides the minimum information needed to describe the issue.
5. Optional technical context is limited to approved privacy-minimized diagnostics.
6. The learner reviews and submits.
7. Duplicate taps are suppressed.
8. The approved channel confirms receipt.
9. The learner returns to the prior safe state.

### Alternate valid paths

* The learner cancels without submitting.
* The learner uses an approved external support channel.
* The learner reports a technical problem from an error state.
* The learner provides feedback in Spanish or English.
* The learner submits without attaching technical diagnostics.
* The in-app entry opens an external email or web form rather than creating an in-app conversation.

### Cancellation and back-out paths

* The learner may cancel before submission.
* Unsaved feedback may be discarded after a clear warning when substantial text would be lost.
* No support request is created.
* The learner returns to the prior safe state.
* The learner may use an alternate channel later.

### Failure paths

* **Missing required description:** Identify the minimum information needed.
* **Sensitive-information warning triggered:** Prompt the learner to remove the information before submission where detectable.
* **Network unavailable:** Preserve non-sensitive draft text during the active session and offer the alternative channel when available.
* **Request definitely failed:** Preserve eligible draft content and allow retry.
* **Request timeout with outcome unknown:** Reconcile or warn that receipt could not be confirmed before resubmission.
* **Duplicate submission:** Accept one request or return the original receipt.
* **External channel unavailable:** Provide the approved alternative without inventing contact details.
* **Session expired:** Support may remain available unauthenticated where approved; protected account context must be removed.
* **Diagnostic attachment failed:** Allow feedback submission without the diagnostic when safe.
* **Unknown error:** Preserve non-sensitive text and offer retry or alternative support.

### Recovery rules

* Draft feedback may be retained only as long as necessary and must not become an unintended repository of sensitive financial data.
* An outcome-unknown submission must not be sent repeatedly without warning or reconciliation.
* Support confirmation must not promise a response time unless operations documentation approves one.
* Failed diagnostics must never block the learner from reporting the issue.
* The learner resumes at the prior safe state after confirmation or cancellation.

### Postconditions

```text
User-visible postcondition:
The learner receives submission confirmation, a recoverable error, or an approved alternative support channel.

Authoritative product-state postcondition:
One feedback or support request exists when accepted. Learning progress and account state are unchanged.

No-change postcondition after cancellation:
No support request is created and protected account state remains unchanged.
```

### Required downstream states

* support entry;
* feedback category;
* technical issue;
* learning-content concern;
* minimum-information guidance;
* sensitive-information warning;
* draft;
* unsaved-draft warning;
* submitting;
* duplicate action suppressed;
* confirmed;
* network unavailable;
* submission failed;
* outcome unknown;
* external channel;
* external channel unavailable;
* diagnostics optional;
* diagnostics failed; and
* cancellation.

### Privacy and accessibility notes

* The flow must explicitly discourage sensitive financial and identity information.
* Feedback controls, warnings, and confirmation must work in Spanish and English.
* The channel must be accessible to screen readers and increased text.
* This flow does not create direct messaging, community discussion, or social support.

### Open decisions

* Final support destinations, ownership, response expectations, and feedback categories belong in later support and operations documents.
* Exact validation analytics are not part of this flow while DQ-CAP-041 remains unresolved.

---

# 7. Flow relationship map

## 7.1 Core entry and learning loop

```text
First launch and session resolution
→ Language selection
→ Product onboarding
→ Registration or sign-in
→ Session restoration
→ Learning path
→ Start lesson
→ Select and submit answer
→ Receive feedback
→ Continue or exit
→ Complete lesson under the approved completion threshold
→ Reconcile uncertain completion when necessary
→ Refresh and reconcile progress
→ Return to learning path
```

## 7.2 Returning learner loop

```text
Application launch
→ Session resolution
→ Restore correct account
→ Reconcile progress
→ Learning path
→ Recommended next lesson
```

## 7.3 Account-access recovery

```text
Sign-in
→ Password recovery
→ Valid recovery authorization
→ Reset password
→ Return to sign-in
→ Restore correct account
```

## 7.4 Account-control paths

```text
Profile
→ Edit display name
→ Change language
→ View privacy, terms, support, or deletion information
→ Sign out
```

```text
Profile
→ Privacy and account settings
→ Delete account
→ Reauthenticate
→ Confirm deletion
→ Resolve completed, failed, or unknown status
→ Return to unauthenticated entry when completed
```

## 7.5 Beta feedback and support

```text
Support entry or recoverable error
→ Choose feedback or technical issue
→ Provide minimum necessary information
→ Submit through approved channel
→ Receive confirmation or use approved alternative
→ Return to prior safe state
```

These maps summarize relationships and do not replace the individual flow contracts.

---

# 8. Flows constrained by pending scope decisions

No detailed user flow may be created for a capability classified `DEFERRED`. A capability that is approved in principle but whose mechanism is undecided may appear in a flow, but the flow must state the learner-visible obligation without inventing the mechanism.

## 8.1 Deferred capabilities — no flow content permitted

| Capability ID | Classification | Flows that would be affected | What must not appear in any flow |
| ------------- | -------------- | ---------------------------- | -------------------------------- |
| DQ-CAP-025 — Level progression | DEFERRED | DQ-FLOW-008, DQ-FLOW-013, DQ-FLOW-016 | No level value, level-up event, level display, or level-derived behavior. |
| DQ-CAP-029 — Badges | DEFERRED | DQ-FLOW-008, DQ-FLOW-013, DQ-FLOW-016 | No badge award, badge screen, badge notification, or badge-derived behavior. |
| DQ-CAP-031 — Leaderboard | DEFERRED | DQ-FLOW-001, DQ-FLOW-008, DQ-FLOW-016 | No ranking, opt-in prompt, public projection, or comparison to another learner. |

## 8.2 Capabilities approved in principle with an undecided mechanism

These capabilities are in scope. The flows describe what the learner must be told and what must be true, and stop short of the undecided mechanism. Nothing in this table authorises implementation.

| Capability ID | State | Flows affected | What the flows may state | What remains undecided, and what must not be implemented |
| ------------- | ----- | -------------- | ------------------------ | -------------------------------------------------------- |
| DQ-CAP-026 — Mistake allowance and gating | **Decided** — energy, `DQ-DEC-015` (section 2.1) | DQ-FLOW-009 through DQ-FLOW-013 | Everything in section 2.1 | Nothing pending. |
| DQ-CAP-027 — Refill | **Decided** — time-based refill, `DQ-DEC-015` (section 2.1) | DQ-FLOW-009, DQ-FLOW-012 | Refill by time only, and the time until the next unit | No payment, advertisement, gem, or subscription refill may be implemented (`02_MVP_SCOPE.md` section 7). |
| DQ-CAP-028 — Streaks | Approved; day boundary undecided under `02_MVP_SCOPE.md` 14.4 | DQ-FLOW-008, DQ-FLOW-013, DQ-FLOW-015, DQ-FLOW-016 | That a streak may be shown as an encouraging signal, and that its absence is neutral | When a day changes. No streak calculation may be implemented. No streak-loss message, urgency prompt, countdown, reminder, or notification is approved in any resolution. |
| DQ-CAP-041 — Validation analytics | Approved; event set undecided under `02_MVP_SCOPE.md` 14.5 | Potentially all flows | Nothing; no flow describes analytics behavior | The event set, properties, retention, and consent treatment. No product-event collection may be implemented. Privacy-minimised operational diagnostics under DQ-CAP-040 remain separate and are permitted. |
| DQ-CAP-045 — Time-zone preference | Approved; precondition not met under `02_MVP_SCOPE.md` 14.4 | DQ-FLOW-003, DQ-FLOW-016, only if a local-day rule is adopted | Nothing; no flow collects a time zone | Whether any rule requires local-day behavior. No time-zone field, collection surface, or location inference may be implemented. |

## 8.3 Resolved since version 0.1

| Capability ID | Previous state | Current state | Effect on the flows |
| ------------- | -------------- | ------------- | ------------------- |
| DQ-CAP-030 — Perfect-score completion | UNRESOLVED — NOT APPROVED | **DECIDED** — `02_MVP_SCOPE.md` 14.3 | DQ-FLOW-013 is unblocked and now states the perfect-score rule, the threshold-met path, and the threshold-not-met path. The rule remains a beta hypothesis to be measured. |

No placeholder flow IDs are created for any capability in this section.

A future approved scope change must update this document and assign stable flow IDs only when a user goal and authoritative outcome are approved.

# 9. Source correction: excluded non-DineroQuest flows

The following requested flow concepts were intentionally excluded because they belong to a different product domain or conflict with DineroQuest’s approved scope:

* Daily check-in
* Invite
* Redeem
* View partner
* Log depletion
* Log recovery
* Edit, delete, or undo depletion or recovery events
* Adjust check-in
* Change sharing
* Remove connection

DineroQuest does not currently have:

* partner connections;
* trusted connections;
* capacity sharing;
* daily capacity check-ins;
* depletion events;
* recovery events;
* shared household status;
* reward redemption; or
* friend-removal behavior.

Friend connections and linked household accounts are deferred in `02_MVP_SCOPE.md`.

Redeemable XP is prohibited in the MVP.

No placeholder flows have been created for these concepts.

Their exclusion prevents cross-project contamination and preserves DineroQuest’s approved identity as a Spanish-first, bilingual U.S. financial-education product.

`Delete account` remains a valid DineroQuest account-lifecycle flow and is fully documented as DQ-FLOW-018.

---

# 10. Material assumptions and unresolved behavior

## 10.1 Explicit assumptions used in this draft

1. Spanish is the initial default language selection because the product is Spanish-first and the temporary-canonical Foundation identifies default Spanish onboarding behavior.
2. Informational onboarding may be skipped after required purpose and privacy information is available, but language selection and separately required policy acknowledgement may not be bypassed.
3. Incomplete lesson position is not guaranteed across voluntary exit or full application termination.
4. Accepted answer results remain authoritative only when confirmed by the protected system.
5. Offline lesson start and completion remain prohibited.
6. XP is nonredeemable and may be awarded only through an approved authoritative reward rule.
7. Viewing policies does not itself constitute policy acceptance.
8. Local sign-out must remove private device access even when remote revocation cannot be confirmed.
9. A learner may view or replay a completed lesson only if later path rules permit it; no duplicate reward behavior is inferred.
10. External support, policy, and deletion destinations remain unspecified until later documents approve them.

## 10.2 Material unresolved behavior

The following decisions remain unresolved outside this flow document:

* approved lesson-completion threshold;
* XP treatment when the completion threshold is not met;
* detailed incomplete-attempt retention;
* exact policy-consent requirements;
* password requirements;
* display-name validation rules;
* support destinations and ownership;
* deletion and retention policy;
* public-launch curriculum floor;
* validation analytics;
* time-zone collection; and
* every deferred or unresolved gamification mechanic listed in Section 8.

Only the completion-threshold decision prevents a required active flow, DQ-FLOW-013, from becoming final for approval.

---

# 11. Downstream document requirements

## 11.1 `04_SCREEN_STATE_MATRIX.md`

The Screen State Matrix must:

* include every downstream state listed by the 19 active flows;
* preserve the distinctions among definite failure, unknown outcome, and recovered success;
* include Spanish and English behavior;
* cover accessible focus, announcements, text scaling, reduced motion, and non-color meaning;
* define account-transition states that prevent cross-account exposure;
* define offline read-only versus blocked-write states; and
* avoid introducing deferred or unresolved capabilities.

## 11.2 `05_FEATURE_LEDGER.md`

The Feature Ledger must:

* map each approved capability to the applicable flow IDs;
* preserve DQ-CAP classifications;
* mark DQ-FLOW-013 as blocked until DQ-CAP-030 is resolved;
* include acceptance criteria derived from success, cancellation, failure, and recovery behavior;
* distinguish implementation from verification;
* prohibit evidence claims while the implementation gate remains closed; and
* retain excluded capability IDs without renumbering.

## 11.3 Design and implementation handoffs

Later design and implementation documents must:

* reference stable flow IDs;
* preserve authoritative outcomes and failure distinctions;
* avoid implementing historical prototype mechanics that are deferred or unresolved;
* define bilingual and accessible states;
* avoid treating cached or pending state as authoritative;
* preserve user control over cancellation and destructive actions; and
* include no application implementation until the Project Index gate is explicitly opened.

---

# 12. Final validation record

This draft has been checked against the following conditions:

* The document is exclusively about DineroQuest.
* Every active flow maps to approved capability IDs.
* No flow approves a deferred or unresolved capability.
* The core learning loop is covered from first launch through return to the learning path.
* Registration, sign-in, password recovery, sign-out, and account deletion are covered.
* Lesson start, answer submission, feedback, exit, completion, uncertain completion, and progress reconciliation are covered.
* Applicable flows include cancellation behavior.
* Applicable flows include failure and recovery behavior.
* Unknown outcomes are distinguished from confirmed failures.
* Duplicate submissions cannot produce duplicate authoritative outcomes.
* Privacy and accessibility are addressed at the flow level.
* Non-DineroQuest capacity-sharing flows are explicitly excluded.
* No architecture, repository route, database query, component specification, or detailed visual design is defined.
* No implemented or verified behavior is claimed.
* The implementation gate remains closed.
* The document remains `DRAFT — NOT YET AUTHORITATIVE`.
* No application code is authorized by this document.

---

# 13. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL`.
2. Its flow IDs become permanent.
3. `00_PROJECT_INDEX.md` must be updated to register its authority.
4. Applicable flow IDs must be copied into the Screen State Matrix, Feature Ledger, Design Handoff, and Test Strategy.
5. DQ-FLOW-013 is unblocked. DQ-CAP-030 is decided in `02_MVP_SCOPE.md` section 14.3, and DQ-FLOW-013 describes the perfect-score completion rule. The flows involving the mistake allowance remain incomplete until `02_MVP_SCOPE.md` section 14.2 names the allowance size and reset rule.
6. Approval does not open the implementation gate.
7. Application implementation remains prohibited until the Project Index is explicitly updated by a human to state that the implementation gate is open.
