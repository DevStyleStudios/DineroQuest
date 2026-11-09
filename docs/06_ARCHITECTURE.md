```text
Document: 06_ARCHITECTURE.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.3
Last updated: 2026-10-01
Governing index: 00_PROJECT_INDEX.md
Governed by:
- 01_PRODUCT_CHARTER.md
- 02_MVP_SCOPE.md
- 03_USER_FLOWS.md
- 04_SCREEN_STATE_MATRIX.md
- 05_FEATURE_LEDGER.md
Implementation gate: OPEN (controlled Slice 01 only)
```

## Controlled Slice 01 interpretation — 2026-09-10

`DQ-DEC-006` supersedes stale references in this document to XP, streaks, an account-level mistake allowance, refill, profile/sign-out surfaces, and a multi-unit fixture. Slice 01 uses one terminal-on-first-wrong attempt with immediate retry, one bilingual Budgeting lesson, hidden single-tab navigation, and the approved offline/session/root-error carriers. No XP field or logic is permitted in this slice.

## Energy — `DQ-DEC-015`, 2026-10-01

`DQ-DEC-015` supersedes the terminal-on-first-wrong attempt above. Slice 01 has account-level energy (maximum 25; 1 per answer and 1 more for a wrong answer; +1 per 30 minutes of server time), and a wrong answer no longer ends the attempt: the server returns a missed question after the first pass until it is answered correctly. For this document:

- **Server authority (principle 1).** The server owns the balance, the refill clock, and the question queue. Every attempt reply names the `next` item — a question and its round — and the client asks exactly that. No client function computes a balance, a refill, or what comes next.
- **Operations (section 9.2).** `getEnergy` (read) is added. `submitAnswer` takes the round and returns `next` and the energy after the answer instead of a remaining allowance. `startLessonAttempt`, `getAttemptStatus` return `next` and energy. `restoreMistakeAllowance` is not created: no client action refills energy.
- **State ownership (section 8).** Energy lives in the query cache under `['energy', userId]`, read by the path and the lesson through a shared hook and seeded from write replies. It is never persisted locally and never mutated optimistically. The lesson reducer holds the current question and round from the server's `next`.
- **Errors (section 10.2).** A start or answer refused at 0 energy is `ALLOWANCE_EXHAUSTED` → `DQ-STATE-196` (not `158`): the selection is kept and energy is re-read for the time to the next unit. A submission for anything other than the server's `next` item reconciles through `getAttemptStatus`.
- **Routes (section 5).** `attempt-ended` (`DQ-SCR-015`) is removed. An attempt ended under the superseded rule returns the learner to the lesson start.

# 1. Purpose and authority

This document defines DineroQuest's application architecture: the client structure, navigation, session lifecycle, state ownership, service boundaries, error handling, environment separation, and build architecture.

It governs *how* the approved capabilities are constructed. It does not decide *which* capabilities exist, which belongs to `02_MVP_SCOPE.md`, nor what the learner experiences, which belongs to `03_USER_FLOWS.md` and `04_SCREEN_STATE_MATRIX.md`.

Boundaries with adjacent documents:

| Subject | Governing document |
| --- | --- |
| Schema, RLS policies, controlled operations, retention, deletion behavior | `07_DATABASE_AND_PRIVACY.md` |
| Cache keys, invalidation rules, acceptable staleness, refetch triggers | `08_DATA_FRESHNESS_CONTRACT.md` |
| Tokens, components, visual and accessibility rules | `09_DESIGN_SYSTEM.md` |
| Test levels, evidence, definition of verified | `11_TEST_STRATEGY.md` |
| EAS profiles, store accounts, credentials, CI operation, release process | `12_RELEASE_AND_OPERATIONS.md` |

Where this document names a cache key, a query, or a table, it does so to establish the boundary between layers. The authoritative definition remains with the document listed above.

**No DineroQuest repository, Expo project, Supabase project, environment, or build was verified when this version was written.** Every path, identifier, and configuration below is an intended structure, not an observed one.

---

# 2. Architectural principles

These principles are derived from the Charter and the MVP Scope. A design that violates one of them is wrong even if it works.

1. **The server is authoritative for protected state.** Answer correctness, lesson completion, XP, the mistake allowance, and the streak are determined server-side. The client displays them; it never decides them.
2. **The interface never talks to the database.** Every read and write passes through a typed service layer. No screen, component, or hook contains a query builder call or an HTTP call.
3. **Privacy is enforced where it cannot be bypassed.** Account isolation lives in row-level security, not in client filtering or service-layer discipline. The service layer is a convenience; RLS is the guarantee.
4. **Truthfulness over optimism.** The client never presents an unconfirmed write as confirmed. `03_USER_FLOWS.md` section 5.2 requires distinguishing definite failure from uncertain outcome, and the architecture must make that distinction representable rather than collapsing it into a boolean.
5. **Curriculum is data, not code.** Lessons, questions, options, and explanations live in the database. Shipping a lesson does not require shipping a build.
6. **One source of truth per fact.** Remote state lives in the query cache. Session lives in the auth provider. Active-attempt working state lives in a reducer. No fact is duplicated across two of these.
7. **Idempotency is a design property, not a retry policy.** Every protected write carries an idempotency key so that a repeat produces the original result rather than a second one.
8. **Bilingual is structural.** Language is a parameter of content resolution and of every cache key that holds localized content, not a formatting step applied at render time.
9. **Accessibility is not a layer.** Font scaling, focus order, announcements, and non-color meaning are properties of the components, not a pass applied afterwards.
10. **Nothing deferred ships.** Levels, badges, and the leaderboard are deferred capabilities. No route, table access, service function, cache key, or feature flag for them may exist in a build.

---

# 3. Platform and technology decisions

| Layer | Decision | Rationale | Alternative rejected |
| --- | --- | --- | --- |
| Client framework | React Native via Expo | Single codebase for the two required MVP platforms; managed native tooling; EAS build and distribution | Native iOS and Android separately — doubles the surface for a validation MVP |
| Routing | Expo Router | File-based routing with typed routes and deep-link handling that matches the flow structure in `03_USER_FLOWS.md` | React Navigation configured manually — more wiring, no benefit at this scale |
| Language | TypeScript, strict mode | Typed service boundary is load-bearing for principle 2 | JavaScript — the service contract would be unenforceable |
| Backend | Supabase — Postgres, Auth, RLS, RPC | Provides authentication, relational data, and enforced row-level isolation without a bespoke backend service | A custom API service — operational burden disproportionate to a validation MVP |
| Remote state | TanStack Query | Explicit cache keys, invalidation, and refetch semantics, which `08_DATA_FRESHNESS_CONTRACT.md` requires | Hand-rolled fetching in effects — makes freshness rules unstateable |
| Session | Supabase Auth listener wrapped in a provider | Session lifecycle must be observed, not polled | Reading a stored token at render time — produces the private-data flash prohibited by `DQ-STATE-128` |
| Attempt state | `useReducer`, scoped to the active lesson | Working state within an attempt is transient and must not enter the remote cache | Global store — would blur which values are authoritative |
| Preferences | React Context | Language and lightweight preferences are read by many surfaces and change rarely | Global store — disproportionate |
| Validation | A schema-validation library at both the form boundary and the service boundary | Client validation is a courtesy; the service boundary must still reject malformed input | Ad hoc checks — inconsistent messages, untestable |

## 3.1 Historical architecture that is not adopted

The Original Emergent Handoff describes a FastAPI service, a MongoDB data model, custom JWT handling, Emergent filesystem paths, and supervisor commands. `00_PROJECT_INDEX.md` section 14.1 classifies all of it as historical. None of it is active architecture. Prototype test identifiers, route names, and design tokens may be reused only after the appropriate canonical document adopts them explicitly.

---

# 4. System structure

```text
┌──────────────────────────────────────────────────────────────┐
│  DineroQuest client (Expo / React Native)                     │
│                                                              │
│  Presentation ──── screens, components, copy resolution      │
│        │                                                     │
│  State  ├── AuthSessionProvider   (session lifecycle)        │
│         ├── LanguageProvider      (preference)               │
│         ├── Query cache           (remote state)             │
│         └── Lesson reducer        (active attempt only)      │
│        │                                                     │
│  Service layer ──── typed functions; the only outbound edge  │
└────────────────────────────┬─────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   Supabase Auth      PostgREST (reads)      Postgres RPC (writes)
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
                     ┌───────┴────────┐
                     │   Postgres     │
                     │  + row-level   │
                     │    security    │
                     └────────────────┘
```

Layer rules:

1. Presentation may call hooks. It may not call the service layer directly, and it may never call Supabase.
2. Hooks may call the service layer. A hook owns a cache key; it does not own business rules.
3. The service layer is the only code that imports the Supabase client.
4. Reads that expose no protected decision may use PostgREST through the service layer.
5. Every write that affects protected state goes through a Postgres function, never a direct table write from the client.
6. No layer may be bypassed "temporarily." A bypass is a defect, not a shortcut.

---

# 5. Repository structure

Intended structure. Not verified as existing.

```text
dineroquest-app/
├── app/                          # Expo Router routes only — no business logic
│   ├── _layout.tsx
│   ├── index.tsx                 # DQ-SCR-001 session resolution
│   ├── language.tsx              # DQ-SCR-002
│   ├── onboarding.tsx            # DQ-SCR-003
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx           # DQ-SCR-004
│   │   ├── register.tsx          # DQ-SCR-005
│   │   ├── sign-in.tsx           # DQ-SCR-006
│   │   ├── forgot-password.tsx   # DQ-SCR-007
│   │   └── reset-password.tsx    # DQ-SCR-008
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── learn.tsx             # DQ-SCR-009
│   │   └── profile.tsx           # DQ-SCR-017
│   ├── lesson/
│   │   ├── [id]/index.tsx        # DQ-SCR-010
│   │   ├── [id]/question.tsx     # DQ-SCR-011, DQ-SCR-012
│   │   └── [id]/complete.tsx     # DQ-SCR-014
│   ├── profile-edit.tsx          # DQ-SCR-018
│   ├── settings.tsx              # DQ-SCR-019
│   ├── resource/[key].tsx        # DQ-SCR-020
│   ├── delete-account.tsx        # DQ-SCR-021
│   └── support.tsx               # DQ-SCR-023
├── src/
│   ├── components/               # presentational, reusable, no service calls
│   ├── features/                 # feature modules: hooks + view models
│   │   ├── auth/
│   │   ├── learning/
│   │   ├── attempt/
│   │   ├── profile/
│   │   └── support/
│   ├── hooks/                    # cross-feature hooks
│   ├── i18n/                     # locale resources and resolution
│   ├── lib/                      # supabase client, error taxonomy, logging
│   ├── services/                 # THE ONLY LAYER THAT IMPORTS THE CLIENT
│   ├── theme/                    # tokens from 09_DESIGN_SYSTEM.md
│   ├── types/                    # generated database types + domain types
│   └── validation/               # shared schemas
├── assets/
│   ├── development/
│   └── production/
├── supabase/
│   ├── functions/
│   ├── migrations/
│   ├── seed.sql
│   └── tests/
├── tests/
│   ├── unit/
│   ├── component/
│   ├── integration/
│   └── e2e/
├── docs/                         # the canonical document package
├── .github/workflows/
├── app.config.ts
├── eas.json
└── package.json
```

Structure rules:

1. `app/` contains routing and layout only. A route file that contains a business rule is a defect.
2. `src/services/` is the only directory permitted to import the Supabase client. This is enforced by a lint rule, not by convention.
3. `src/features/` modules may not import one another's internals. Shared behavior moves to `src/hooks/` or `src/lib/`.
4. Generated database types are committed and regenerated as part of any migration pull request.
5. One package manager and one lockfile.
6. No `.env` file, keystore, provisioning profile, service-role key, or store credential is ever committed.

---

# 6. Navigation architecture

## 6.1 Route groups

| Group | Routes | Guard |
| --- | --- | --- |
| Resolution | `index` | None; this route decides where the learner goes |
| Preference | `language`, `onboarding` | Reachable before authentication |
| Authentication | `(auth)/*` | Unauthenticated only; an authenticated learner is redirected out |
| Protected tabs | `(tabs)/*` | Authenticated only |
| Protected modal and stack | `lesson/*`, `profile-edit`, `settings`, `delete-account`, `support` | Authenticated only |
| Resource | `resource/[key]` | Reachable authenticated or unauthenticated |

The MVP has **two tabs**: Learn and Profile. The Foundation's screen map shows a third Leaderboard tab. That tab is not built; `DQ-CAP-031` is deferred.

## 6.2 Navigation rules

1. An unauthenticated learner cannot reach a protected route by deep link, back navigation, or state restoration. The redirect happens before the protected surface mounts, not after.
2. An authenticated learner is never returned to onboarding.
3. Lesson completion navigates by replacement so that back navigation cannot resubmit.
4. Sign-out resets the navigation tree to the unauthenticated root.
5. Confirmed account deletion clears local storage and resets to the unauthenticated root.
6. An expired session preserves the intended destination when restoration is safe, and discards it when restoration would replay a destructive action.
7. A destructive destination is never auto-restored after reauthentication; it requires a fresh confirmation.
8. Exiting a lesson after meaningful interaction routes through the confirmation surface `DQ-SCR-013`.
9. The Android hardware back control follows the same logic as the visible back control on every surface.
10. No business logic lives inside a redirect component. A redirect reads resolved state and routes; it does not compute anything.

## 6.3 Deep links

The application scheme is reserved for password reset and for store and support links. A deep link to a protected route redirects through authentication and then restores the destination under rule 6. A deep link never carries a token, an account identifier, or any protected value in a query parameter that would be logged.

---

# 7. Session lifecycle

## 7.1 The provider

`AuthSessionProvider` wraps the application and owns session state. It exposes a discriminated status rather than a nullable session, because `04_SCREEN_STATE_MATRIX.md` requires distinguishing states that a nullable value collapses:

```ts
type SessionStatus =
  | { kind: "resolving" }                       // DQ-STATE-002
  | { kind: "authenticated"; userId: string }   // DQ-STATE-021
  | { kind: "unauthenticated" }                 // DQ-STATE-125
  | { kind: "expired" }                         // DQ-STATE-126
  | { kind: "corrupted" }                       // DQ-STATE-127
  | { kind: "unavailable" };                    // DQ-STATE-090 — cannot validate
```

`unauthenticated` and `unavailable` are different facts and must never be merged. Merging them produces the failure `03_USER_FLOWS.md` section 5.2 prohibits: telling a learner they are signed out when the product simply could not reach the service.

## 7.2 Startup sequence

1. Render the neutral startup surface. It contains no account-bound content.
2. Read the stored language preference and the onboarding-completion marker.
3. Subscribe to the Supabase auth state listener and resolve the current session.
4. If no language preference exists, route to `language`.
5. If onboarding is incomplete, route to `onboarding`.
6. If the session is `unauthenticated`, `expired`, or `corrupted`, clear exposed private state and route to account access.
7. If the session is `authenticated`, compare the resolved user identifier against the owner recorded for any account-bound local state. On mismatch, clear or isolate the prior account's state **before** any protected surface mounts.
8. Route to the learning path, or to the protected destination that triggered resolution.

Step 7 exists to satisfy `DQ-STATE-128`. Rendering a protected surface and then correcting it is a privacy defect, not a visual one.

## 7.3 Session events

| Event | Required behavior |
| --- | --- |
| Token refreshed | Silent; no surface change |
| Sign-in | Populate the cache for the new account; never reuse a prior account's cached entries |
| Sign-out | Clear the entire query cache, clear account-bound storage, reset navigation |
| Expiry detected mid-flow | Remove private content from view first, then present `DQ-SCR-025` |
| Account deleted remotely | Present `DQ-STATE-131`; do not restore retained data |
| Foreground return | Re-resolve the session before re-enabling protected writes |

The query cache is keyed by user identifier so that a stale entry from a previous account can never be served. Cache clearing on sign-out is belt and braces; the key structure is the guarantee.

---

# 8. State ownership

Every fact has exactly one owner. This table is the contract.

| Fact | Owner | Notes |
| --- | --- | --- |
| Session validity and user identifier | `AuthSessionProvider` | Never copied into the query cache |
| Language preference | `LanguageProvider`, persisted locally and on the profile | The profile record is authoritative; local storage is a startup convenience |
| Onboarding completion | Local storage | Informational; does not gate anything protected |
| Profile: display name, XP, streak, mistake allowance | Query cache, from the server | Never mutated optimistically |
| Units, lessons, questions | Query cache, keyed by content version and language | Cached until the content version changes |
| Progress and completions | Query cache, from the server | Never mutated optimistically |
| Active attempt identifier | Lesson reducer, mirrored from the server response | The server creates it; the reducer holds the reference |
| Current question index, selected option, submitting flag | Lesson reducer | Transient; never persisted; never in the cache |
| Answer result and explanation | Lesson reducer, from the server response | The reducer stores what the server said; it does not evaluate |
| Correct-answer count within an attempt | Server | The reducer may display a server-supplied count; it never computes the completion decision |
| Form field values and validation errors | Component state | Discarded on unmount, subject to the unsaved-changes rule |
| Connectivity and reconciliation status | A connectivity hook feeding `DQ-SCR-024` | Reflects observed state, never an assumption |

Prohibited:

1. Copying the session into a context that also holds remote data.
2. Storing XP, the mistake allowance, the streak, or completion in local storage as an authoritative value.
3. Computing a level, a badge award, or a completion decision on the client — the first two are deferred capabilities and the third is server-owned.
4. A global store holding everything.
5. Deriving connectivity from a failed request. A failed request is an error; it is not proof of being offline.

## 8.1 The lesson reducer

```ts
type LessonState = {
  attemptId: string | null;
  contentVersion: number | null;
  currentQuestionIndex: number;
  selectedOptionIndex: number | null;
  submission: "idle" | "submitting" | "submitted" | "failed" | "unknown";
  lastResult: { correct: boolean; explanationKey: string } | null;
  serverCorrectCount: number;
  serverRemainingAllowance: number | null;
};
```

The reducer must not contain a function that decides correctness, computes an XP amount, decides completion, or derives the mistake allowance. It holds what the server returned. `submission: "unknown"` is a first-class state, not an error case, because `DQ-STATE-072` requires it.

---

# 9. Service layer

## 9.1 Contract

Every service function:

1. Accepts typed parameters and returns a typed discriminated result — never a thrown exception as the primary failure channel for expected failures.
2. Returns `{ ok: true, data }` or `{ ok: false, error: AppError }`.
3. Maps every backend failure into the error taxonomy in section 10. A raw Supabase or Postgres error never escapes the service layer.
4. Accepts a language parameter for any function that resolves localized content.
5. Accepts an idempotency key for any function that performs a protected write.
6. Never returns a field the learner is not permitted to see, and never relies on that promise for security.

## 9.2 Inventory

Names are intended. Signatures are defined here; behavior and authorization are defined in `07_DATABASE_AND_PRIVACY.md`.

| Function | Kind | Purpose | Capability |
| --- | --- | --- | --- |
| `signUp` | Auth | Create an account with the minimum approved fields and record policy acceptance | `DQ-CAP-004`, `DQ-CAP-011` |
| `signIn` | Auth | Authenticate and establish a session | `DQ-CAP-005` |
| `signOut` | Auth | End the session and clear local account-bound state | `DQ-CAP-006` |
| `requestPasswordReset` | Auth | Begin recovery without disclosing account existence | `DQ-CAP-007` |
| `completePasswordReset` | Auth | Complete recovery from a valid link | `DQ-CAP-007` |
| `reauthenticate` | Auth | Prove identity before a destructive action | `DQ-CAP-009` |
| `getProfile` | Read | Own profile, including language, XP, streak, allowance | `DQ-CAP-008`, `DQ-CAP-015` |
| `getEnergy` | RPC (read) | The learner's energy settled at server time: balance, maximum, next refill time, server time (`DQ-DEC-015`) | `DQ-CAP-026`, `DQ-CAP-027` |
| `updateProfile` | Write | Update display name and language only | `DQ-CAP-008` |
| `getLearningPath` | Read | Published units and lessons with the learner's progress, for a language and content version | `DQ-CAP-012`–`DQ-CAP-015` |
| `startLessonAttempt` | RPC | Create an authoritative attempt, returning the attempt identifier and content version | `DQ-CAP-016`, `DQ-CAP-023` |
| `getLessonContent` | RPC | Return question prompts, options, and ordering **without correct answers** | `DQ-CAP-016`, `DQ-CAP-034` |
| `submitAnswer` | RPC | Evaluate a submitted option server-side for the server's `next` (question, round) and return result, explanation, the correct option after recording (`DQ-DEC-013`), the next item, and energy (`DQ-DEC-015`) | `DQ-CAP-017`, `DQ-CAP-018`, `DQ-CAP-026` |
| `completeLessonAttempt` | RPC | Apply the completion rule, record completion, award XP, all idempotently | `DQ-CAP-020`, `DQ-CAP-021`, `DQ-CAP-024`, `DQ-CAP-030` |
| `getAttemptStatus` | RPC | Resolve an uncertain outcome by authoritative read | `DQ-CAP-021`, `DQ-CAP-022` |
| `restoreMistakeAllowance` | RPC | Not created: under `DQ-DEC-015` energy refills by server time only | `DQ-CAP-027` |
| `deleteOwnAccount` | RPC | Delete the account after reauthentication | `DQ-CAP-009` |
| `submitSupportRequest` | Write | Submit beta feedback or a support request | `DQ-CAP-042` |

`getLessonContent` must not return `correct_option_index`. This is a database-level guarantee, not a service-layer filter; see `07_DATABASE_AND_PRIVACY.md`.

`restoreMistakeAllowance` must not be implemented while `DQ-CAP-027` is blocked. It is listed so that the boundary is visible, not so that it can be built.

## 9.3 Reads and writes

| Operation class | Mechanism | Reason |
| --- | --- | --- |
| Public curriculum metadata | PostgREST select through the service layer | No protected decision is involved; RLS permits published rows |
| Own profile and own progress | PostgREST select through the service layer | RLS restricts to the owning account |
| Answer evaluation, completion, XP, allowance, deletion | Postgres RPC | These involve a decision the client must not make or influence |
| Anything requiring the service-role key | Not performed from the client, ever | The service-role key never exists in a client bundle |

---

# 10. Error handling

## 10.1 Taxonomy

```ts
type AppErrorCode =
  | "NETWORK_UNAVAILABLE"
  | "OFFLINE"
  | "TIMEOUT_OUTCOME_UNKNOWN"
  | "SESSION_EXPIRED"
  | "SESSION_CORRUPTED"
  | "PERMISSION_DENIED"
  | "VALIDATION_FAILED"
  | "INVALID_CREDENTIALS"
  | "DUPLICATE_EMAIL"
  | "RATE_LIMITED"
  | "LESSON_NOT_FOUND"
  | "LESSON_UNAVAILABLE"
  | "CONTENT_VERSION_MISMATCH"
  | "TRANSLATION_MISSING"
  | "ALLOWANCE_EXHAUSTED"
  | "ATTEMPT_ALREADY_COMPLETED"
  | "ATTEMPT_NOT_FOUND"
  | "SERVER_UNAVAILABLE"
  | "UNKNOWN";

type AppError = {
  code: AppErrorCode;
  correlationId: string;
  retryable: boolean;
  outcomeKnown: boolean;   // false ⇒ the write may have been accepted
  detail?: string;         // sanitized, never surfaced verbatim to a learner
};
```

`outcomeKnown` is the field that makes principle 4 enforceable. A failure with `outcomeKnown: false` must map to `DQ-STATE-072` and must never present a retry that would create a second authoritative action.

## 10.2 Error-to-state mapping

| Error code | Screen state | Retry offered |
| --- | --- | --- |
| `OFFLINE`, `NETWORK_UNAVAILABLE` | `DQ-STATE-105`, `DQ-STATE-106`, `DQ-STATE-107`, `DQ-STATE-108` | On reconnection |
| `TIMEOUT_OUTCOME_UNKNOWN` | `DQ-STATE-072` | Only after an authoritative read |
| `SESSION_EXPIRED` | `DQ-STATE-126` | After reauthentication |
| `SESSION_CORRUPTED` | `DQ-STATE-127` | After a local reset |
| `PERMISSION_DENIED` | `DQ-STATE-092` | No |
| `VALIDATION_FAILED` | `DQ-STATE-056` | After correction |
| `INVALID_CREDENTIALS` | `DQ-STATE-071` | Yes |
| `DUPLICATE_EMAIL` | `DQ-STATE-056` | After correction |
| `RATE_LIMITED` | `DQ-STATE-091` | After the limit clears |
| `LESSON_NOT_FOUND`, `ATTEMPT_NOT_FOUND` | `DQ-STATE-093` | No |
| `LESSON_UNAVAILABLE` | `DQ-STATE-140` | No |
| `CONTENT_VERSION_MISMATCH` | `DQ-STATE-141` | Restart under the current version |
| `TRANSLATION_MISSING` | `DQ-STATE-142` | No |
| `ALLOWANCE_EXHAUSTED` | `DQ-STATE-196` (`DQ-DEC-015`) | When energy refills; the selection and place are kept |
| `ATTEMPT_ALREADY_COMPLETED` | `DQ-STATE-073` | Not a failure; reconcile and continue |
| `SERVER_UNAVAILABLE` | `DQ-STATE-090` | Yes |
| `UNKNOWN` | `DQ-STATE-094` | Yes, when no write was attempted |

## 10.3 Rules

1. A raw database, authentication, or network message never reaches a learner.
2. Every learner-visible error has approved Spanish and English copy in the Copy Deck.
3. Authentication errors do not disclose whether an email belongs to an account.
4. A retry control appears only for retryable operations with a known outcome.
5. `ATTEMPT_ALREADY_COMPLETED` is a successful recovery, presented as `DQ-STATE-073`, never as an error.
6. A correlation identifier accompanies every logged error and is displayable to the learner only if `12_RELEASE_AND_OPERATIONS.md` requires it for support.
7. Logs never contain answer content, explanation content, display names, email addresses, or any sensitive financial or identity value.
8. The application has a root error boundary mapping to `DQ-SCR-026`.
9. A destructive failure states unambiguously whether the action occurred.
10. A failed diagnostic or telemetry operation never blocks a learner flow.

---

# 11. Localization architecture

1. Language is resolved once per render tree from `LanguageProvider` and passed as a parameter to content resolution. It is not read from a global at call sites.
2. Interface copy lives in locale resource files under `src/i18n/`. Curriculum copy lives in the database in per-language columns.
3. Every cache key holding localized content includes the language and the content version. Changing either produces a different key rather than mutating an existing entry.
4. A missing interface string in a production build is a build failure, not a runtime fallback. A missing curriculum translation is `TRANSLATION_MISSING`.
5. There is no automatic machine translation anywhere in the product, at build time or at runtime.
6. Learner-entered text — display names, support messages — is never translated.
7. Accessibility labels, hints, and announcements are localized through the same mechanism as visible copy, not appended afterwards.
8. Date, number, and currency formatting use locale-aware formatting. No currency amount is hard-coded into a translated string.

---

# 12. Day-boundary handling

`DQ-CAP-028` approves a streak. Its boundary excludes time-zone dependency. `DQ-CAP-045` is blocked in `05_FEATURE_LEDGER.md` because no approved rule currently requires local-day behavior.

Until that is resolved:

1. No client-side local-day calculation determines any authoritative value.
2. If a local-day rule is later approved, the day boundary is evaluated **server-side** against a stored preference. A client-supplied local date is never trusted.
3. A device clock change must not be able to extend, reset, or fabricate a streak.
4. No time-zone field is collected or stored while `DQ-CAP-045` is blocked.

This section is deliberately incomplete. Completing it requires the decision recorded as conflict 6 in `05_FEATURE_LEDGER.md` section 15.

---

# 13. Environment separation

| Environment | Supabase project | EAS profile | EAS channel | Purpose |
| --- | --- | --- | --- | --- |
| Development | `dineroquest-dev` | `development` | `development` | Local and development-client work |
| Preview | `dineroquest-staging` | `preview` | `beta` | Internal and external beta builds |
| Production | `dineroquest-prod` | `production` | `production` | Store releases |

Rules:

1. A development build never points at the production database.
2. Each environment has its own Supabase URL and anonymous key.
3. `EXPO_PUBLIC_*` values are embedded in the client bundle and must never contain a secret.
4. The service-role key exists only in protected server or CI environments and never in any client bundle, repository file, or prompt.
5. `.env.example` is committed. A populated `.env` never is.
6. Environment identity is visible in non-production builds so that a tester can tell which environment they are in.
7. Only `dineroquest-dev` is required before implementation begins. Staging must exist before the first external beta and production before store submission.

Intended public variables: `EXPO_PUBLIC_APP_ENV`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPPORT_EMAIL`, `EXPO_PUBLIC_PRIVACY_POLICY_URL`, `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_ACCOUNT_DELETION_URL`.

Server-only variables: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`, and the store and monitoring credentials enumerated in `12_RELEASE_AND_OPERATIONS.md`.

None of these projects, keys, or accounts was verified to exist.

---

# 14. Development-build architecture

1. Development uses an EAS development client rather than a generic sandbox application, because the product requires native capabilities and a stable scheme for deep-link testing.
2. A development client is rebuilt when native dependencies change, not on every JavaScript change.
3. Two physical devices — one iOS, one Android — are required for the two-account and accessibility verification that `05_FEATURE_LEDGER.md` demands. Simulator evidence never satisfies a `Device`, `Two-account`, or `Accessibility` verification type.
4. Local Supabase runs from the same migrations as every other environment. A local schema that diverges from `supabase/migrations/` is a defect.
5. Seed data for development is committed in `supabase/seed.sql` and contains no real personal data.
6. The two QA accounts described in the Foundation, one Spanish and one English, are created per environment and are never reused across environments.

---

# 15. Build and continuous integration

Required checks before merge:

1. TypeScript type check with no errors and no suppression added to pass.
2. Lint, including the rule that forbids importing the Supabase client outside `src/services/`.
3. Unit tests.
4. Database migration validation from a clean state.
5. RLS negative tests.
6. A build that compiles.

Rules:

1. `main` is protected. Every change arrives through a short-lived branch and a pull request.
2. A schema change and its migration and its documentation arrive in the same pull request.
3. A pull request that changes a capability's behavior cites the capability identifier.
4. CI failure blocks merge. A red check is never overridden to ship.
5. No secret is ever printed in CI output.

---

# 16. Performance and resource constraints

1. The learning path renders through a single virtualized list. Rendering the full path in a non-virtualized scroll container is prohibited.
2. Vertical scroll containers are never nested. Each surface has exactly one primary scroll owner, listed in `04_SCREEN_STATE_MATRIX.md` section 8.2.
3. Curriculum content is cached until the content version changes; it is not refetched per surface visit.
4. Images are sized for the target density. No unbounded remote image is loaded into a list row.
5. No polling loop runs while the application is backgrounded.
6. Motion respects the reduced-motion preference and never gates navigation.
7. A cold start renders the neutral startup surface promptly; session resolution never blocks the first frame.

---

# 17. Security architecture

1. Authorization is enforced by row-level security in Postgres. The service layer and the client are conveniences on top of it.
2. Every protected write occurs through a Postgres function that validates ownership and current state before mutating.
3. Correct answers are never delivered to the client before evaluation.
4. The client cannot set XP, completion, the mistake allowance, or the streak by any request available to it.
5. Idempotency keys prevent replay from producing duplicate authoritative effects.
6. The service-role key never exists in a client bundle.
7. Deep links carry no protected value.
8. Local storage holds only the language preference, the onboarding marker, and the Supabase session material managed by the auth client. It never holds progress, XP, the allowance, answers, or any value presented as authoritative.
9. Account-bound local state is bound to the owning user identifier and cleared or isolated on account transition.
10. Negative tests proving points 1 through 5 are required evidence for `DQ-CAP-032` and `DQ-CAP-034`.

---

# 18. Architectural decisions requiring resolution

| # | Decision | Why it is open | Blocked capability | Document that must resolve it |
| --- | --- | --- | --- | --- |
| 1 | The mistake-allowance model — per attempt, per lesson, or per account — and its reset rule | The `02_MVP_SCOPE.md` registry row for `DQ-CAP-026` is missing its boundary column | `DQ-CAP-026` | `02_MVP_SCOPE.md` |
| 2 | The permitted refill mechanism, and therefore whether `restoreMistakeAllowance` exists at all | The boundary names only prohibited mechanisms | `DQ-CAP-027` | `02_MVP_SCOPE.md` |
| 3 | Whether the streak uses a local-day rule, and therefore whether a time zone is stored and where the day boundary is evaluated | `DQ-CAP-028`'s boundary excludes time-zone dependency while `DQ-CAP-045` exists to supply one | `DQ-CAP-028`, `DQ-CAP-045` | `02_MVP_SCOPE.md` |
| 4 | The analytics transport, event set, and whether any consent surface is required | The minimum event set is undefined | `DQ-CAP-041` | `02_MVP_SCOPE.md` |
| 5 | Whether password reset completes in the application or on the web, which decides whether `DQ-SCR-008` is a route or an external surface | Recorded as assumption 4 in `04_SCREEN_STATE_MATRIX.md` | `DQ-CAP-007`, `DQ-CAP-043` | `02_MVP_SCOPE.md`, `12_RELEASE_AND_OPERATIONS.md` |
| 6 | Cache keys, invalidation triggers, and acceptable staleness | Named here only as a layer boundary | `DQ-CAP-022`, `DQ-CAP-039` | `08_DATA_FRESHNESS_CONTRACT.md` |
| 7 | Whether crash and error reporting is used, and if so which service and what it may transmit | Affects `DQ-CAP-040` and the disclosures in `DQ-CAP-044` | `DQ-CAP-040` | `12_RELEASE_AND_OPERATIONS.md`, `07_DATABASE_AND_PRIVACY.md` |
| 8 | Whether over-the-air updates are used, and under what policy | Affects content versioning, rollback, and store compliance | — | `12_RELEASE_AND_OPERATIONS.md` |

Implementation must not invent an answer to any of these.

---

# 19. Prohibited architecture

The following are prohibited regardless of convenience:

1. A Supabase call in a component, a screen, or a route file.
2. A direct client table write to any protected column.
3. Client-side evaluation of answer correctness, completion, XP, the mistake allowance, or the streak.
4. Optimistic mutation of an authoritative total before server confirmation.
5. Local storage of progress presented as authoritative.
6. A single global store holding session, remote data, and interface state together.
7. Business logic inside a route redirect component.
8. Any route, table access, service function, cache key, or feature flag for levels, badges, or the leaderboard.
9. Automatic machine translation at build time or runtime.
10. A service-role key in a client bundle.
11. Reading `correct_option_index` on the client under any circumstances.
12. Silent fallback to English when Spanish content is missing.
13. Deriving connectivity from a failed request.
14. Retrying a write whose outcome is unknown without an authoritative read first.
15. Suppressing a type or lint error to make CI pass.

---

# 20. Assumptions

1. Expo and Supabase remain the platform decision. Version pinning belongs to `12_RELEASE_AND_OPERATIONS.md`.
2. Email and password is the only authentication method in the MVP; `DQ-CAP-004` excludes social login unless separately approved.
3. Curriculum content is delivered from the database rather than bundled, so that a lesson correction does not require a store release.
4. Two tabs, Learn and Profile, are sufficient for the MVP surface set.
5. Password reset opens the application through the reserved scheme; see open decision 5.
6. The client uses a single Supabase project per environment, with no cross-project reads.
7. Content versioning is an integer per unit and per lesson, as the Foundation schema indicates, and is carried on every attempt.

Each assumption must be confirmed or corrected before approval.

---

# 21. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL`.
2. `00_PROJECT_INDEX.md` must be updated to register its authority and to narrow the Product and Engineering Foundation's temporary authority over architecture.
3. The open decisions in section 18 must be resolved in their governing documents before the capabilities they block may be implemented.
4. The assumptions in section 20 must be confirmed or corrected.
5. Approval does not open the implementation gate.
6. Application implementation remains prohibited until a human explicitly updates `00_PROJECT_INDEX.md` to state that the implementation gate is open.
