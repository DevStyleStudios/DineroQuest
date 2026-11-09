# **DineroQuest MVP Scope**

Document: 02\_MVP\_SCOPE.md

Product: DineroQuest

Status: ACTIVE — CANONICAL

Version: 0.4

Last updated: 2026-10-01

Governing index: 00\_PROJECT\_INDEX.md

Governed by: 01\_PRODUCT\_CHARTER.md

Canonical status source after creation: 05\_FEATURE\_LEDGER.md

Implementation gate: OPEN (controlled Slice 01 only)

Intended authority after approval: ACTIVE — CANONICAL

> **2026-10-01 amendment (v0.4):** `DQ-DEC-015` (energy) approved through the section 12 procedure (`docs/supporting/SCOPE_CHANGE_DQ-DEC-015_ENERGY.md`). `DQ-CAP-026`, `DQ-CAP-027`, and `DQ-CAP-030` are restated in section 5, and sections 14.2, 14.3, and 14.6 record the decision. `DQ-DEC-001` and `DQ-DEC-002` are superseded. Advertising, paid subscriptions, and any paid or ad-based refill remain PROHIBITED IN MVP (section 7).

## **1\. Purpose and authority**

This document defines the binding capability boundary for the first validated DineroQuest product. It converts the Product Charter into a finite product contract, determines whether proposed capabilities belong in the MVP, establishes permanent capability IDs and high-level dependencies, and defines the conditions for external beta and public launch.

This document prevents prototypes, roadmaps, designs, implementation convenience, competitor behavior, or AI recommendations from becoming accidental product commitments. The structure and classifications used here follow the approved document-creation brief.

Authority is divided as follows:

* `01_PRODUCT_CHARTER.md` governs DineroQuest’s product identity, primary user, value proposition, principles, core learning loop, and validation definition.  
* `02_MVP_SCOPE.md` governs which capabilities belong within the MVP program.  
* `03_USER_FLOWS.md` and `04_SCREEN_STATE_MATRIX.md` will govern behavior, navigation, recovery paths, and application states.  
* `05_FEATURE_LEDGER.md` will govern implementation, verification, evidence, and readiness status.  
* Architecture, database, privacy, freshness, design, testing, and release documents govern their assigned implementation and operational subjects.

Scope approval does not authorize coding. The implementation gate remains closed under the Project Index until the full canonical documentation package is approved and the gate is explicitly opened by a human.

## **2\. MVP definition**

The DineroQuest MVP is a Spanish-first, bilingual mobile learning product that allows an adult learner to create a private account, enter a structured U.S. financial-learning path, complete short interactive lessons, receive respectful bilingual feedback and explanations, retain authoritative progress across sessions, and understand what to learn next.

The MVP must provide enough complete, safe, accessible, and accurate functionality to evaluate:

* whether users understand the learning experience;  
* whether they trust DineroQuest and its privacy posture;  
* whether they can independently complete the learning loop;  
* whether they voluntarily return;  
* whether the lessons create practical understanding or confidence; and  
* whether the product avoids materially misleading financial education.

The MVP is not defined by the presence of particular screens. It is defined by the learner’s ability to complete and repeat the Charter’s learning loop.

## **3\. Scope-selection rules**

A capability belongs in the MVP only when it is necessary to:

* complete the Charter’s core learning loop;  
* preserve the learner’s account and progress;  
* protect privacy and prevent unauthorized access;  
* provide a complete Spanish-first and English experience;  
* prevent materially inaccurate or misleading financial education;  
* provide required accessibility;  
* meet essential account, store, or platform obligations;  
* conduct meaningful external beta validation;  
* diagnose critical failures without excessive data collection; or  
* support safe public release.

A capability must normally be deferred when it primarily:

* increases engagement without demonstrating learning value;  
* introduces social comparison or social coordination;  
* adds institutional or administrative complexity;  
* requires sensitive financial information;  
* introduces monetization before validation;  
* expands curriculum breadth without improving the core learning test;  
* creates operational obligations disproportionate to its validation value;  
* solves a future institution’s problem rather than the primary learner’s problem; or  
* exists only because it appeared in the historical prototype.

The Product Charter establishes that learning, comprehension, practical usefulness, respect, and privacy are primary. Specific game mechanics remain subordinate to those outcomes.

## **4\. Capability classifications**

### **CORE MVP**

Required to deliver and validate the primary learning experience. Removing a Core MVP capability would prevent DineroQuest from testing the Charter’s central learning promise.

### **BETA REQUIRED**

Not necessarily part of the central learning interaction, but required before external users may safely test the product. These capabilities address account operation, privacy, accessibility, data integrity, support, localization, diagnostics, or validation readiness.

### **LAUNCH REQUIRED**

Required before public store release but not necessarily before a controlled external beta. These capabilities generally address public policy surfaces, store disclosures, production support, and public operational readiness.

### **DEFERRED**

Potentially valuable but intentionally excluded from active MVP implementation. Deferred status is not a promise that the capability will later be built.

### **PROHIBITED IN MVP**

Incompatible with the Charter, privacy promise, validation strategy, regulatory risk posture, or current product identity. These capabilities may not enter the MVP through ordinary prioritization.

### **UNRESOLVED — NOT APPROVED**

A material scope decision remains open. No implementation may begin for the capability until the decision is formally resolved and this document is updated.

### **APPROVED**

The capability is within the MVP boundary and its boundary is sufficiently defined for implementation planning.

### **APPROVED — MECHANISM DECISION REQUIRED**

The capability is within the MVP boundary, but a material detail of how it works — a value, a rule, a permitted mechanism, or an event set — remains undecided. The capability may appear in flows and screen states as a learner-visible obligation. **No implementation may begin** until the outstanding detail is decided and recorded in section 14. This classification exists so that "in scope" and "ready to build" are not confused with one another.

### **APPROVED — PRECONDITION NOT MET**

The capability is within the MVP boundary, but the condition that would make it applicable does not currently exist. Nothing may be implemented, and nothing may be collected, until the precondition is established.

`BETA REQUIRED` and `LAUNCH REQUIRED` remain part of the broader MVP program. They must not be represented as core learning-loop functionality.

## **5\. Canonical capability registry**

| Capability ID | Capability | User or system outcome | Classification | MVP boundary | Depends on | Validation purpose |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| DQ-CAP-001 | Language selection and persistence | The learner selects Spanish or English and the preference remains effective across sessions. | CORE MVP | Includes initial selection and later preference changes. Excludes automatic language inference based on sensitive data. | — | Establishes Spanish-first entry and bilingual usability. |
| DQ-CAP-002 | Complete bilingual experience | Every in-scope learner-facing function is usable in Spanish and English. | CORE MVP | Includes interface, lesson, feedback, account, error, accessibility, and policy-link copy. Excludes partial English or partial Spanish releases. | DQ-CAP-001 | Tests both language experiences without creating a translated-afterward product. |
| DQ-CAP-003 | Natural bilingual financial terminology | Financial concepts are expressed naturally in Spanish, with useful English terminology where context requires it. | CORE MVP | Includes human-reviewed adaptation and terminology consistency. Excludes mechanical word-for-word translation. | DQ-CAP-002 | Tests comprehension of U.S. financial concepts, not only vocabulary recognition. |
| DQ-CAP-004 | Account registration | A learner can create a private account using the minimum approved identity information. | CORE MVP | Includes validation, policy access, and clear errors. Excludes social login unless separately approved. | DQ-CAP-001, DQ-CAP-002 | Enables persistent private progress and longitudinal validation. |
| DQ-CAP-005 | Sign-in and session restoration | A returning learner can authenticate and safely resume the correct account. | CORE MVP | Includes session resolution and expiration handling. Excludes anonymous access to private progress. | DQ-CAP-004 | Tests voluntary return and cross-session continuity. |
| DQ-CAP-006 | Sign-out | A learner can end the current authenticated session and remove access from the active device. | CORE MVP | Includes navigation reset and removal of locally exposed private state. | DQ-CAP-005 | Supports account control and shared-device safety. |
| DQ-CAP-007 | Password recovery | A learner can recover account access through an approved secure process. | BETA REQUIRED | Includes request, confirmation, safe error handling, and return to sign-in. | DQ-CAP-004, DQ-CAP-005 | Prevents avoidable beta account loss. |
| DQ-CAP-008 | Basic profile management | A learner can correct the display name and language preference. | BETA REQUIRED | Excludes profile biographies, avatars requiring uploads, social identity, or public profile pages. | DQ-CAP-001, DQ-CAP-005 | Supports account accuracy without expanding into social identity. |
| DQ-CAP-009 | In-app account deletion | A learner can initiate permanent deletion and understand the consequences. | BETA REQUIRED | Includes explicit confirmation, required reauthentication, success/failure clarity, and removal of account-linked progress. | DQ-CAP-005 | Protects account ownership and privacy. |
| DQ-CAP-010 | Policy, privacy, terms, and support access | Learners can reach applicable privacy, terms, deletion, and support information. | BETA REQUIRED | Includes discoverable in-app links. Excludes legal conclusions not supported by approved policy materials. | DQ-CAP-002 | Supports informed participation and trust. |
| DQ-CAP-011 | Policy-consent version record | Required policy acceptance is attributable to the applicable policy version. | BETA REQUIRED | Includes only consent records required by approved product and legal policy. | DQ-CAP-004, DQ-CAP-010 | Aligns account creation and data use with documented disclosures. |
| DQ-CAP-012 | Structured learning path | The learner can understand the organization and order of available financial-learning content. | CORE MVP | Includes the six proposed foundational subjects and support for multiple lessons per subject. Excludes advanced pathways and adaptive branching. | DQ-CAP-002, DQ-CAP-003 | Establishes a coherent progression rather than an unstructured content library. |
| DQ-CAP-013 | Published lesson availability | Only approved, published lessons are available to learners. | CORE MVP | Includes unavailable-content handling. Excludes authoring, moderation, or administrative publishing tools. | DQ-CAP-012 | Ensures learners receive intentional, reviewable curriculum. |
| DQ-CAP-014 | Recommended next lesson | The learner can identify the appropriate next available learning activity. | CORE MVP | Includes a visible current or recommended lesson. Excludes AI-generated recommendations and sensitive-data personalization. | DQ-CAP-012, DQ-CAP-013 | Tests whether users understand what to do next without assistance. |
| DQ-CAP-015 | Progress visibility | The learner can see completed work and current path position. | CORE MVP | Includes completion and path progress. Excludes advanced analytics, comparative ranking, and coach reporting. | DQ-CAP-012, DQ-CAP-022 | Supports motivation and comprehension of the next step. |
| DQ-CAP-016 | Short interactive lesson delivery | The learner can enter and complete a concise active-learning activity. | CORE MVP | Includes practical lesson content and a short sequence of interactions. Excludes passive article-only lessons as the sole activity type. | DQ-CAP-013 | Delivers the Charter’s active-learning promise. |
| DQ-CAP-017 | Answer selection and submission | The learner deliberately selects and submits an answer or equivalent response. | CORE MVP | Selection must not submit automatically. Initial scope may use multiple choice. Excludes timed questions. | DQ-CAP-016 | Tests active participation and learner understanding. |
| DQ-CAP-018 | Immediate feedback and explanation | Each submitted response produces respectful correct/incorrect feedback and a useful bilingual explanation. | CORE MVP | Includes text and non-color indicators. Excludes humiliating, fear-based, or unexplained punishment. | DQ-CAP-003, DQ-CAP-017 | Directly tests comprehension, tone, and educational value. |
| DQ-CAP-019 | Lesson exit and recovery | A learner can exit, recover from interruption, and understand whether attempted work was preserved. | BETA REQUIRED | Includes accidental-exit protection after meaningful interaction and clear recovery after failure. Excludes indefinite offline completion. | DQ-CAP-016, DQ-CAP-017 | Prevents confusion and avoidable loss during beta. |
| DQ-CAP-020 | Lesson completion and celebration | A valid completed lesson is recorded and acknowledged with a restrained positive completion state. | CORE MVP | Includes a completion record, result summary, and return to the learning path. The exact completion threshold is governed separately by DQ-CAP-030. | DQ-CAP-016, DQ-CAP-018 | Closes the learning loop and reinforces achievable progress. |
| DQ-CAP-021 | Safe retry and duplicate protection | Network retries cannot create duplicate completion records or duplicate rewards. | BETA REQUIRED | Includes recovery of an already-accepted submission. Excludes client authority over final results. | DQ-CAP-020, DQ-CAP-034 | Protects progress integrity. |
| DQ-CAP-022 | Authoritative persistent progress | Completed lessons and approved learning state persist across sessions and refresh correctly. | CORE MVP | Includes relaunch, sign-out/sign-in, foreground refresh, and progress reconciliation. Excludes device-only authoritative progress. | DQ-CAP-005, DQ-CAP-020 | Tests return behavior and prevents visible progress loss. |
| DQ-CAP-023 | Content-version compatibility | Progress and attempts remain interpretable when published lesson content changes. | BETA REQUIRED | Includes detection and safe handling of incompatible lesson versions. Excludes a full content-management system. | DQ-CAP-013, DQ-CAP-020, DQ-CAP-022 | Prevents invalid progress and misleading results during curriculum revisions. |
| DQ-CAP-024 | XP reward | Valid learning activity may produce a simple server-authoritative XP reward. | CORE MVP | Includes a transparent, nonredeemable progress signal. Excludes cash value, purchasing power, or user-controlled awards. | DQ-CAP-020, DQ-CAP-021, DQ-CAP-034 | Provides a minimal game-based reinforcement mechanism. |
| DQ-CAP-025 | Level progression | Accumulated XP produces a visible derived level. | DEFERRED | Excluded from initial implementation unless later evidence shows it improves comprehension or return without distraction. | DQ-CAP-024 | Not necessary to test the core learning promise. |
| DQ-CAP-026 | Hearts and lesson gating | Wrong answers reduce a mistake allowance that may restrict lesson access. Resolved as account-level **energy** (`DQ-DEC-015`). | APPROVED | Energy is per account, server-authoritative, maximum 25; a new account starts full. Each answer recorded uses 1, and a wrong answer uses 1 more; the balance never goes below 0 (a wrong answer with 1 left takes it to 0 and is not refused). With 0 energy no lesson attempt can be started or resumed and no answer submitted; an attempt with nothing left to answer can still be completed, and completing costs nothing. A wrong answer does not end the attempt. Energy never shames, warns of loss, sends a reminder, or withdraws earned progress (Charter v0.4). See section 14.2. | DQ-CAP-017, DQ-CAP-018 | Tests whether learners keep learning when mistakes do not end a lesson and whether a time-paced pool is accepted. |
| DQ-CAP-027 | No-hearts refill | A learner with no remaining hearts can restore access through an approved refill mechanism. Resolved as **time-based energy refill** (`DQ-DEC-015`). | APPROVED | The only permitted mechanism is time: +1 energy per 30 minutes of server time, up to 25, the remainder carried over; the time until the next unit is shown while energy is 0. No client action refills energy, and the client clock cannot speed it. Payment, advertisement-viewing, gems, and subscriptions are excluded (section 7) and require a separate commercial and legal decision. See section 14.2. | DQ-CAP-026 | Gives energy a non-commercial recovery path. |
| DQ-CAP-028 | Streaks | Consecutive-day activity may be represented as a motivational streak. | DEFERRED | **Deferred beyond the first external beta (`DQ-DEC-023`, 2026-11-09).** Not designed, built, or collected; no `activity_days` write and no time-zone input. If streaks return, `DQ-DEC-004` is the recorded mechanism, and no streak loss, urgency messaging, or reminders are approved. | DQ-CAP-022, DQ-CAP-045 | Requires evaluation against voluntary-return and noncoercion principles. |
| DQ-CAP-029 | Badges | Learners may receive collectible milestone acknowledgements. | DEFERRED | Excludes badge rules, badge inventory, badge screens, and badge-specific assets from initial MVP. | DQ-CAP-020 | Adds reward breadth without being necessary for core validation. |
| DQ-CAP-030 | Perfect-score completion rule | A lesson is marked complete only when every answer is correct. Restated by `DQ-DEC-015`: complete when every question has been answered correctly once. | APPROVED | A missed question returns after the first pass, and again, until it is answered correctly; the lesson completes when every question has been answered correctly once, re-asked answers included. Completion still requires every question correct; it no longer requires them correct on the first try. Evaluated server-side. The rule remains a beta hypothesis and its frustration and learning consequences must be measured during beta against `01_PRODUCT_CHARTER.md` section 8. See sections 14.2 and 14.3. | DQ-CAP-018, DQ-CAP-020 | Materially affects completion, trust, and validation data. |
| DQ-CAP-031 | Leaderboard | Learners may opt into comparison based on approved public progress fields. | DEFERRED | No leaderboard, podium, public ranking, or profile exposure belongs in initial MVP. | DQ-CAP-024 | Adds privacy and social-comparison complexity without proving learning value. |
| DQ-CAP-032 | Private-by-default progress and account isolation | Each learner can access only their own private account and progress. | BETA REQUIRED | Excludes linked-account access and public progress by default. | DQ-CAP-004, DQ-CAP-005 | Tests and protects the Charter’s privacy promise. |
| DQ-CAP-033 | Minimal data collection | Core learning operates without bank credentials, balances, transactions, credit reports, SSNs, contacts, or precise location. | BETA REQUIRED | Collection is limited to approved account, learning, consent, and minimal diagnostic data. | DQ-CAP-004, DQ-CAP-032 | Protects trust and keeps education independent of sensitive financial data. |
| DQ-CAP-034 | Server-authoritative protected state | Final progress, completion, and rewards are determined by a trusted system and protected from unauthorized modification. | BETA REQUIRED | Excludes client-declared correctness, client-awarded XP, and cross-account access. | DQ-CAP-017, DQ-CAP-020, DQ-CAP-032 | Protects data integrity, privacy, and meaningful validation. |
| DQ-CAP-035 | Screen-reader support | The core learning loop and account controls are usable with VoiceOver and TalkBack. | BETA REQUIRED | Includes labels, order, announcements, and localized descriptions. | DQ-CAP-002, DQ-CAP-016 | Prevents exclusion from external testing. |
| DQ-CAP-036 | Scalable text and accessible interaction | Core content supports increased text sizes, wrapping, and adequate touch targets. | BETA REQUIRED | Excludes globally disabled font scaling or clipped critical text. | DQ-CAP-002 | Ensures comprehension across accessibility settings. |
| DQ-CAP-037 | Non-color feedback and reduced-motion respect | Meaning is available through text or iconography, and motion respects system preferences. | BETA REQUIRED | Includes answer results and completion feedback. Motion cannot block navigation. | DQ-CAP-018, DQ-CAP-020 | Keeps game-based feedback perceivable and nonexclusive. |
| DQ-CAP-038 | Copy completeness and financial-content accuracy | All beta content and copy are complete, bilingual, reviewable, appropriately qualified, and not materially misleading. | BETA REQUIRED | Includes disclosure of material state, institutional, tax, or user-specific variation. Excludes individualized advice. | DQ-CAP-002, DQ-CAP-003, DQ-CAP-013 | Tests learning value with trustworthy content. |
| DQ-CAP-039 | Loading, error, and offline recovery | Core surfaces communicate loading and failure states and recover safely from connectivity loss. | BETA REQUIRED | Includes read-only access to appropriate last-known state where safe. Offline lesson start and completion remain excluded. | DQ-CAP-005, DQ-CAP-016, DQ-CAP-022 | Prevents network conditions from corrupting validation or progress. |
| DQ-CAP-040 | Privacy-minimized diagnostics | Critical failures can be diagnosed without collecting unnecessary personal or financial data. | BETA REQUIRED | Includes sanitized technical context and correlation where needed. Excludes lesson-answer content or sensitive financial records from routine logs. | DQ-CAP-033 | Supports safe defect resolution during beta. |
| DQ-CAP-041 | Validation analytics | DineroQuest collects the minimum product events required to assess comprehension, trust, completion, return, and critical failures. | APPROVED — EVENT SET DECISION REQUIRED | Exact events, properties, retention, and consent treatment must be approved before implementation, and external beta may not begin without an approved measurement plan. No analytics may be implemented until the event set is approved. See section 14.5 and `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 3. | DQ-CAP-033, DQ-CAP-040 | Required for validation but material to privacy and measurement integrity. |
| DQ-CAP-042 | Beta feedback and support channel | External testers can report problems, confusion, and learning feedback through an accessible channel. | BETA REQUIRED | Includes an identified support path and beta feedback mechanism. Excludes in-app social messaging. | DQ-CAP-010 | Enables qualitative validation and defect reporting. |
| DQ-CAP-043 | External policy, support, and deletion surfaces | Public web resources provide privacy, terms, support, and account-deletion information. | LAUNCH REQUIRED | Includes required external account-deletion access. Excludes full web-app parity. | DQ-CAP-009, DQ-CAP-010 | Supports public account ownership and store compliance. |
| DQ-CAP-044 | Store disclosure alignment | Public store privacy and data-safety disclosures accurately match product behavior. | LAUNCH REQUIRED | Includes production disclosures and support metadata. Excludes unverified claims. | DQ-CAP-033, DQ-CAP-041, DQ-CAP-043 | Prevents misleading public release disclosures. |
| DQ-CAP-045 | Time-zone preference | The learner provides or confirms a time zone when a validated product rule requires local-day behavior. | APPROVED — PRECONDITION NOT MET | Must not be collected merely because the historical design included streaks. No approved product rule currently requires local-day behavior, and DQ-CAP-028's boundary excludes time-zone dependency, so no time-zone field may be collected or stored. Resolution is bound to DQ-CAP-028. See section 14.4 and `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 4. | DQ-CAP-028 | Avoids unnecessary data collection unless a retained mechanic requires it. |

The historical prototype contained levels, hearts, streaks, badges, a leaderboard, a perfect-score rule, and fixed reward behavior. Prototype presence is evidence of prior implementation intent, not authority to retain those mechanics.

## **6\. Initial curriculum boundary**

The proposed initial curriculum contains six foundational subjects:

1. Budgeting  
2. Credit  
3. Banking  
4. Taxes  
5. Investing  
6. Remittances

These subjects establish initial breadth, not a permanent assumption that each subject contains only one lesson.

### **Beta curriculum floor**

The current temporary-canonical Foundation permits the initial technical beta to begin with **one complete, fully tested lesson in each of the six units**, producing a minimum beta floor of six lessons.

Each beta lesson must:

* be available in complete Spanish and English versions;  
* include active learner participation;  
* provide immediate feedback and useful explanations;  
* contain enough substance to evaluate comprehension and tone;  
* be reviewed for financial accuracy;  
* identify material state, institution, tax-status, or user-specific variation;  
* avoid individualized financial, legal, credit, tax, or investment advice; and  
* support meaningful post-lesson feedback or learning evaluation.

The beta floor is not satisfied by creating six decorative categories with superficial content.

### **Launch curriculum floor**

CURRICULUM DECISION REQUIRED BEFORE APPROVAL

The authoritative sources do not establish the minimum number of lessons, depth per unit, or required learning coverage for public launch. The launch floor must be approved before launch-entry evaluation. It may not be invented during implementation.

## **7\. Explicitly out-of-scope capabilities**

| Capability or category | Scope classification | Reason excluded | Future reconsideration condition |
| ----- | ----- | ----- | ----- |
| Bank-account connections | PROHIBITED IN MVP | Conflicts with the privacy promise and is unnecessary for education. | Requires a later charter-compatible product case and separate privacy approval. |
| Plaid or open-banking integrations | PROHIBITED IN MVP | Introduces sensitive financial access and substantial operational risk. | Requires formal scope and privacy amendment outside the MVP. |
| Bank-balance or transaction imports | PROHIBITED IN MVP | Core education must not depend on private financial records. | Only after a separate approved product strategy. |
| Credit-report access | PROHIBITED IN MVP | Requires sensitive regulated data not needed for learning validation. | Separate future product and compliance review. |
| Credit-score monitoring | PROHIBITED IN MVP | Moves the product toward monitoring and individualized financial services. | Separate future product approval. |
| Social Security number collection | PROHIBITED IN MVP | Unnecessary sensitive identity collection. | No reconsideration without an approved use case and substantial privacy review. |
| Tax preparation or filing | PROHIBITED IN MVP | DineroQuest is educational, not a tax-preparation service. | Requires separate regulated-service strategy. |
| Money transfers or remittance execution | PROHIBITED IN MVP | Conflicts with the educational product identity. | Requires separate payment-product approval. |
| Investment execution | PROHIBITED IN MVP | DineroQuest is not a broker or transaction platform. | Requires separate legal and product structure. |
| Cryptocurrency trading or execution | PROHIBITED IN MVP | Unnecessary transactional and regulatory risk. | Requires separate product strategy outside the MVP. |
| Personalized investment recommendations | PROHIBITED IN MVP | Conflicts with the education-not-advice boundary. | Requires separate regulated-advice analysis. |
| Personalized credit decisions | PROHIBITED IN MVP | Conflicts with the Charter and introduces lending or eligibility risk. | Requires separate product and compliance approval. |
| Lending applications | PROHIBITED IN MVP | DineroQuest is not a lender or application channel. | Requires a separate approved product. |
| Insurance sales | PROHIBITED IN MVP | Unrelated to core validation and introduces regulated commerce. | Requires separate product approval. |
| Financial-adviser matching | PROHIBITED IN MVP | Introduces marketplace, endorsement, and referral complexity. | Requires separate business and trust model. |
| AI financial adviser | PROHIBITED IN MVP | Risks presenting generalized education as individualized advice. | Requires a future charter amendment and risk framework. |
| Unrestricted chatbot | PROHIBITED IN MVP | Cannot be safely bounded to approved educational content in current scope. | Reconsider only with constrained, reviewed educational use cases. |
| User-generated public content | PROHIBITED IN MVP | Creates moderation, privacy, and misinformation risk. | Requires a separate social-product strategy. |
| Public social network | PROHIBITED IN MVP | Conflicts with the private learning product identity. | Requires a charter amendment. |
| Direct messaging | DEFERRED | Adds safety, moderation, and social complexity without validating learning. | Evidence of a primary learner need and approved safeguards. |
| Friend connections | DEFERRED | Not required for the primary learner’s loop. | Evidence that private peer support materially improves learning. |
| Family-linked accounts | DEFERRED | The supporter is not entitled to account access in MVP. | New privacy, consent, and user-flow approval. |
| Household dashboards | DEFERRED | Solves a secondary stakeholder problem. | Validated household-learning use case. |
| Coach dashboards | DEFERRED | Adds administrative and privacy complexity. | Validated coach-led program and consent model. |
| Institutional administration dashboards | DEFERRED | Not required to validate the direct learner product. | Validated institutional demand after consumer learning validation. |
| School or employer administration | DEFERRED | Serves future administrators rather than the primary learner. | Separate institutional product scope. |
| Bank integration | DEFERRED | Partnership integration is not necessary for learner validation. | Validated distribution or curriculum partnership with no scope conflict. |
| Employer integration | DEFERRED | Introduces institutional identity and privacy requirements. | Separate approved B2B strategy. |
| White-label deployment | DEFERRED | Creates branding, tenancy, support, and content-governance complexity. | Proven institutional demand and approved platform architecture. |
| Cash prizes | PROHIBITED IN MVP | Risks distorting voluntary learning behavior. | Requires a separate incentive and compliance review. |
| Redeemable XP | PROHIBITED IN MVP | Converts educational progress into a financial or commercial instrument. | Requires explicit future economic and legal approval. |
| Advertising | PROHIBITED IN MVP | Distracts from trust and learning validation. | Requires a later commercial-model decision. |
| Targeted advertising | PROHIBITED IN MVP | Conflicts with the privacy promise. | Requires a charter-level privacy amendment. |
| Paid subscriptions during beta | PROHIBITED IN MVP | Beta must validate learning before monetization. | Commercial scope may be evaluated after beta. |
| Offline lesson completion | DEFERRED | Adds synchronization and duplicate-completion complexity. | Proven user need after reliable online validation. |
| Full web-application parity | DEFERRED | Initial platforms are iOS and Android. | Validated demand and separate web scope. |
| Formal accreditation claims | PROHIBITED IN MVP | Unsupported accreditation claims would be misleading. | Only after actual accreditation and legal review. |
| Advanced certificates | DEFERRED | Not required to validate learning. | Approved credential strategy after curriculum maturity. |
| Advanced personalization using sensitive financial records | PROHIBITED IN MVP | Conflicts with privacy-by-design and education-only positioning. | Requires a charter and privacy amendment. |
| Anonymous trial before registration | DEFERRED | Current scope requires an account before private persistent learning begins. | Evidence that registration materially prevents valid testing. |

No deferred capability is promised for a future release.

## **8\. Dependency order**

### **Dependency Group 0 — Governance prerequisites**

Required documentation prerequisites:

* approved `00_PROJECT_INDEX.md`;  
* approved `01_PRODUCT_CHARTER.md`;  
* approved `02_MVP_SCOPE.md`;  
* stable capability IDs;  
* resolved privacy, gamification, curriculum, and analytics decisions required for the first build tranche;  
* required user-flow, state, architecture, database, design, test, and release documents.

These are not application capabilities. They determine whether implementation is permitted.

### **Dependency Group 1 — Product foundation**

Applicable capabilities:

* DQ-CAP-001 through DQ-CAP-011  
* DQ-CAP-032  
* DQ-CAP-033

This group establishes language, identity, account access, account control, privacy, and policy foundations. Language and account work may proceed in parallel only after their governing flows and privacy rules are approved.

### **Dependency Group 2 — Core learning loop**

Applicable capabilities:

* DQ-CAP-012 through DQ-CAP-018  
* DQ-CAP-020

This group depends on a usable language foundation, approved curriculum access, and an authenticated private learner. Learning-path presentation and lesson delivery may proceed in parallel after their shared content and behavior contracts exist.

### **Dependency Group 3 — Persistent learning state**

Applicable capabilities:

* DQ-CAP-019  
* DQ-CAP-021 through DQ-CAP-023  
* DQ-CAP-034  
* DQ-CAP-039

This group depends on the core learning loop because persistence, retry, version compatibility, and recovery cannot be validated without defined lesson behavior. Duplicate protection and authoritative progress may be developed in parallel once the completion contract is approved.

### **Dependency Group 4 — Supporting motivation**

Applicable capabilities:

* DQ-CAP-024  
* DQ-CAP-025 through DQ-CAP-031 when formally approved

Only DQ-CAP-024 is currently included in active Core MVP scope. Deferred or unresolved mechanics must not block the core learning loop or enter implementation through historical prototype reuse.

### **Dependency Group 5 — Safety and beta readiness**

Applicable capabilities:

* DQ-CAP-007 through DQ-CAP-011  
* DQ-CAP-019  
* DQ-CAP-021  
* DQ-CAP-023  
* DQ-CAP-032 through DQ-CAP-042  
* DQ-CAP-045 if approved

These capabilities depend on a functioning end-to-end loop but may be developed alongside late learning-loop work after their governing requirements exist.

### **Dependency Group 6 — Public-launch readiness**

Applicable capabilities:

* DQ-CAP-043  
* DQ-CAP-044  
* the approved public curriculum floor  
* all launch obligations defined in release documentation

The high-level dependency chain is:

Governance

→ Language, account, and privacy foundation

→ Core learning loop

→ Persistent authoritative state

→ Approved supporting motivation

→ Beta safety and validation readiness

→ Public-launch readiness

## **9\. Beta-entry requirements**

External beta may begin only when all applicable conditions are met.

### **Scope readiness**

* Every Core MVP and Beta Required capability has an approved capability ID.  
* All unresolved capabilities affecting the beta build have been resolved or excluded.  
* Required user flows and screen states are approved.  
* No unapproved feature is present in the beta build.  
* The implementation gate has been explicitly opened before coding and remains compliant.

### **Product readiness**

* A new learner can register, enter the learning path, complete a lesson, receive feedback, see completion, and understand the next step.  
* Spanish and English core experiences are complete.  
* The beta curriculum floor of one complete lesson per foundational unit is met.  
* Progress persists across relaunch and sign-in.  
* Explanations are understandable, respectful, and reviewable.  
* No unresolved gamification mechanic blocks basic learning.

### **Privacy and account readiness**

* Accounts are isolated from one another.  
* No bank access or sensitive financial data is required.  
* In-app account deletion works as specified.  
* Privacy, policy, and support information are accessible.  
* Data collection matches documented disclosures.  
* No known cross-account exposure exists.

### **Technical readiness**

* No unresolved P0 or P1 defects exist.  
* No known progress-loss defect exists.  
* No known duplicate-reward or duplicate-completion defect exists.  
* Clean environment setup is reproducible.  
* Required migrations reproduce the intended schema.  
* No secrets are committed.  
* Critical errors are diagnosable.  
* Physical-device builds operate on iOS and Android.

### **Accessibility and localization readiness**

* The core loop passes VoiceOver and TalkBack testing.  
* Increased text sizes remain usable.  
* Meaning is not communicated by color alone.  
* Reduced-motion behavior is acceptable.  
* Spanish and English copy are complete for beta scope.

### **QA readiness**

* Required unit, database, privacy, integration, and device checks defined by `11_TEST_STRATEGY.md` pass.  
* Two-account isolation testing passes.  
* Evidence identifies the build, commit, environment, device, account state, verification type, and date.  
* The beta smoke test passes.  
* No capability is represented as complete without evidence.

### **Operational readiness**

* Testers can receive and install the beta build.  
* A beta feedback channel and support contact exist.  
* `BETA_TEST_PLAN.md` exists.  
* Required owner actions are complete.  
* Approved validation metrics can be collected without violating the privacy promise.

Public-launch polish is not required for beta unless it affects safety, comprehension, privacy, accessibility, data integrity, or accurate validation.

## **10\. Launch-entry requirements**

Public release requires every beta-entry requirement plus the following.

### **Product**

* Every Launch Required capability is `VERIFIED COMPLETE`.  
* The approved public curriculum floor is met.  
* No placeholder production content or unapproved production asset remains.  
* Financial concepts are not materially misrepresented.  
* Beta evidence supports continued investment and public availability.

### **Privacy, legal, and account lifecycle**

* The final privacy policy matches actual behavior.  
* Terms and support paths are published.  
* Account deletion is available in-app and externally where required.  
* Store privacy and data-safety disclosures match implementation.  
* Data-retention and deletion behavior are verified.

### **Reliability and QA**

* Release-candidate regression passes.  
* No unresolved P0 or P1 defects exist.  
* Accepted lower-priority defects are documented.  
* Reliability standards defined in `12_RELEASE_AND_OPERATIONS.md` are met.  
* Upgrade and clean-install testing pass.  
* Required accessibility and device-size testing pass.

### **Release operations**

* Production is separated from development and preview environments.  
* Store accounts and identifiers are verified.  
* Build profiles are correct.  
* A rollback or forward-fix process exists.  
* Support ownership is assigned.  
* Store metadata and screenshots are approved.  
* A changelog and release record exist.  
* Monitoring and incident-response expectations are defined.

### **Validation**

* Beta evidence demonstrates comprehension, trust, usability, practical value, and voluntary return behavior.  
* Engagement alone is not treated as sufficient validation.  
* A failed validation criterion either stops launch or has an explicit, documented, human-approved rationale.

Exact numeric gates belong in `12_RELEASE_AND_OPERATIONS.md`, `BETA_TEST_PLAN.md`, and approved metrics documentation.

## **11\. THE MVP STOP-BUILDING LINE**

Once every approved Core MVP capability and Beta Required capability is sufficiently specified for implementation, no additional product capability may enter the active build merely because it appears useful, polished, competitive, engaging, or technically convenient.

After the implementation gate opens:

* work must remain limited to approved capability IDs;  
* once beta-entry requirements are met, feature development stops and validation begins;  
* deferred engagement, social, personalization, monetization, and institutional features must not delay beta or launch;  
* technical convenience does not justify adding user-facing scope;  
* prototype presence does not justify retention;  
* competitor presence does not justify retention;  
* an AI recommendation does not justify retention; and  
* an aesthetically appealing capability that is unnecessary for validation remains out of scope.

During beta, permitted work is limited to:

* defect correction;  
* privacy and security correction;  
* accessibility correction;  
* financial-content accuracy correction;  
* reliability correction;  
* required compliance work; and  
* changes directly supported by documented beta evidence.

A new feature may enter beta scope only through the formal scope-change procedure.

If removing a proposed capability would still allow DineroQuest to safely test the Charter’s core learning promise, the capability should normally remain outside the MVP.

## **12\. Scope-change procedure**

After approval, scope may change only through a written proposal containing:

1. The affected capability ID or proposed new ID  
2. A clear description of the change  
3. The reason for the change  
4. Charter alignment  
5. Expected user-validation value  
6. Privacy, security, financial-content, and operational implications  
7. Dependency impact  
8. Beta and launch impact  
9. Documents requiring updates  
10. Explicit human approval

An approved change must update:

* `02_MVP_SCOPE.md`;  
* `05_FEATURE_LEDGER.md`;  
* affected user flows;  
* affected screen states;  
* affected architecture, privacy, freshness, design, test, and release documents;  
* `00_PROJECT_INDEX.md` when authority, routing, or gate status changes; and  
* `docs/supporting/DECISION_LOG.md`.

Scope cannot be changed solely through:

* chat;  
* a design frame;  
* a code commit;  
* a pull-request description;  
* an AI prompt;  
* an AI-generated implementation;  
* a roadmap edit; or  
* a QA note.

Removed or deferred capability IDs must not be reused or renumbered.

## **13\. Relationship to the Feature Ledger**

This document defines:

* which capabilities exist;  
* their permanent IDs;  
* their scope classifications;  
* their minimum boundaries;  
* their validation purposes; and  
* their high-level dependencies.

`05_FEATURE_LEDGER.md` will define:

* detailed acceptance criteria;  
* priority;  
* owner;  
* implementation status;  
* verification status;  
* evidence;  
* last verified date;  
* beta readiness; and  
* launch readiness.

This document does not assign owners, claim implementation, record evidence, or represent any capability as complete.

## **14\. Scope decision record**

This section previously listed five open decisions. Four of the five capabilities it covered were subsequently classified `APPROVED` in the section 5 capability registry, which left this section contradicting the registry. This section now records the state of each decision honestly: what has been decided, what remains undecided, and what may not be implemented in the meantime.

A decision recorded here is not final project truth until it also appears as an approved entry in `docs/supporting/DECISION_LOG.md`, linked from this document.

### **14.1 Public-launch curriculum floor — UNRESOLVED**

**Affected capabilities:** DQ-CAP-012, DQ-CAP-013, DQ-CAP-038

**Options**

1. One lesson per unit remains sufficient for launch.
2. Multiple lessons are required in selected priority units.
3. Multiple lessons are required in all six units.
4. A smaller but deeper launch pathway replaces equal breadth.

**Status:** No decision. The Foundation establishes only that a technical beta may begin with one lesson per unit. It does not establish a public-launch content floor, and the Charter requires practical learning value rather than decorative breadth.

**Consequence while unresolved:** Public-launch readiness cannot be evaluated. The beta floor of one complete lesson per unit is unaffected and remains in force.

### **14.2 Mistake allowance, gating, and refill — DECIDED (`DQ-DEC-015`, 2026-10-01)**

**Affected capabilities:** DQ-CAP-026, DQ-CAP-027, and by interaction DQ-CAP-030

**Decided:** The capabilities are in scope. A mistake allowance may reduce on incorrect answers and may restrict progress within a lesson, and a non-coercive recovery path must exist.

**Not decided:** The allowance size, its scope (per attempt, per lesson, or per account), its reset rule, and the permitted refill mechanism. Every conventional refill mechanism — waiting, payment, advertisement-viewing — is explicitly prohibited by DQ-CAP-027's boundary, and no permitted alternative has been named.

**Material interaction with DQ-CAP-030.** The perfect-score completion rule is approved: a lesson completes only when every answer is correct. Consequently, once a learner answers one question incorrectly the attempt can no longer complete, and any allowance greater than one has no functional effect other than to prolong an attempt that has already failed. The allowance decision and the completion rule must therefore be decided together. `docs/supporting/DECISION_MEMO_2026-08-01.md` decisions 1 and 2 set out the coherent combinations.

**Consequence while unresolved:** No heart deduction, no gating, and no refill may be implemented. `DQ-SCR-015` may not be designed. `restore_mistake_allowance` may not be written. `profiles.mistake_allowance_remaining` has no approved default and cannot be initialized.

**Decided 2026-10-01 (`DQ-DEC-015`; supersedes `DQ-DEC-001` and `DQ-DEC-002`).** The text above is kept as history. The allowance is account-level energy: maximum 25, a new account starts full, 1 per answer and 1 more for a wrong answer, never below 0. The only refill is time: +1 per 30 minutes of server time up to 25, the remainder carried. At 0 no attempt can be started or resumed and no answer submitted; the time until the next unit is shown. A wrong answer no longer ends the attempt, which resolves the interaction with `DQ-CAP-030` described above: the question returns until it is answered correctly. Energy lives in `learner_energy`, not `profiles`; there is no `restore_mistake_allowance` operation, because no client action refills energy. `DQ-SCR-015` is retired for Slice 01. Advertising, gems, and paid refills remain prohibited (section 7). Full record: `docs/supporting/SCOPE_CHANGE_DQ-DEC-015_ENERGY.md`.

### **14.3 Perfect-score completion — DECIDED**

**Affected capability:** DQ-CAP-030

**Decided:** Option 1. A lesson is marked complete only when every answer in the attempt is correct. The rule is evaluated server-side.

**Recorded as a beta hypothesis.** The Foundation identified this rule as a potential source of unnecessary frustration, and the Charter prioritises explanation, confidence, and achievable progress. The rule's frustration and learning consequences must be measured during beta and reported against the validation criteria in `01_PRODUCT_CHARTER.md` section 8. If beta evidence shows repeated restarts on the same lesson, a change to a threshold rule may be proposed through the scope-change procedure in section 12.

**Consequence:** DQ-FLOW-013 is no longer blocked by this decision. `03_USER_FLOWS.md` must describe the threshold-met and threshold-not-met paths, and `04_SCREEN_STATE_MATRIX.md` specifies them as `DQ-STATE-160` and `DQ-STATE-161`.

**Restated 2026-10-01 (`DQ-DEC-015`).** A lesson is complete when every question has been answered correctly once, re-asked answers included. Missed questions return in the same attempt, so an attempt no longer ends with the threshold unmet; `DQ-STATE-161` is reached only by an attempt ended under the superseded `DQ-DEC-001` rule. The beta-hypothesis measurement above still applies, now to repeated re-asks and to time spent blocked at 0 energy.

### **14.4 Streaks and the day boundary — APPROVED IN PRINCIPLE; DAY BOUNDARY UNRESOLVED**

**Affected capabilities:** DQ-CAP-028, DQ-CAP-045

**Decided:** A consecutive-day activity representation is in scope. No streak loss messaging, no urgency messaging, no countdown, and no reminder or notification is approved.

**Not decided:** How a day is defined. DQ-CAP-028's boundary excludes time-zone dependency, while DQ-CAP-045 exists specifically to supply a time zone for local-day behavior. These cannot both hold, because a streak requires a definition of a day. `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 4 sets out four options, including one that computes the local day server-side without storing a time-zone preference.

**Consequence while unresolved:** No streak calculation may be implemented. No time-zone field may be collected or stored. The `activity_days` table may exist but must not be written to.

**Deferred 2026-11-09 (`DQ-DEC-023`).** `DQ-CAP-028` is deferred beyond the first external beta through the section 12 procedure, which removes it from the beta build and from the beta-entry condition "all unresolved capabilities affecting the beta build have been resolved or excluded". `DQ-DEC-004` remains the approved mechanism should streaks return; `DQ-CAP-045` stays bound to it.

### **14.5 Minimum validation analytics — APPROVED IN PRINCIPLE; EVENT SET UNRESOLVED**

**Affected capability:** DQ-CAP-041

**Decided:** Validation analytics are in scope and are required to evaluate the Charter's comprehension, trust, learning, and voluntary-return criteria.

**Not decided:** The exact event set, event properties, retention period, and consent treatment. `docs/supporting/DECISION_MEMO_2026-08-01.md` decision 3 proposes a nine-event set with a 13-month retention period and a stated consent position requiring legal confirmation.

**Consequence while unresolved:** No analytics event may be implemented. External beta may not begin without an approved measurement plan. Store disclosures under DQ-CAP-044 cannot be finalised, because they must match what is actually collected.

### **14.6 Summary**

| Subsection | Subject | State | Blocks |
| ----- | ----- | ----- | ----- |
| 14.1 | Public-launch curriculum floor | UNRESOLVED | Launch-entry evaluation |
| 14.2 | Mistake allowance, gating, refill | **DECIDED** — energy (`DQ-DEC-015`) | Nothing; `DQ-SCR-015` retired |
| 14.3 | Perfect-score completion | **DECIDED**; restated by `DQ-DEC-015` | Nothing; DQ-FLOW-013 is unblocked |
| 14.4 | Streaks and day boundary | **Deferred beyond the first external beta** (`DQ-DEC-023`); mechanism recorded in `DQ-DEC-004` | DQ-CAP-028, DQ-CAP-045 |
| 14.5 | Validation analytics | Approved in principle; event set unresolved | DQ-CAP-041, DQ-CAP-044, external beta |

Nothing in this section authorises implementation. The implementation gate in `00_PROJECT_INDEX.md` remains closed.

## **15\. Approval and supersession rule**

This document remains `DRAFT — NOT YET AUTHORITATIVE` until explicit manual approval.

After approval:

* it becomes the canonical DineroQuest MVP boundary;  
* relevant MVP scope material in the Product and Engineering Foundation is superseded by this document;  
* the Foundation may remain temporarily authoritative for subjects not governed here;  
* prototype scope statements become historical evidence only;  
* approval does not open the implementation gate;  
* the Project Index must be updated to register this document’s status and narrow the Foundation’s temporary scope authority;  
* all capability IDs must be copied into `05_FEATURE_LEDGER.md` without renumbering; and  
* unresolved capabilities remain unavailable for implementation until separately approved.

The current Project Index and Product Charter are themselves marked `DRAFT — NOT YET AUTHORITATIVE`. Their manual approval and reconciliation in the Project Index remain prerequisites to this document becoming authoritative.
