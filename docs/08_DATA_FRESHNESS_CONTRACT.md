```text
Document: 08_DATA_FRESHNESS_CONTRACT.md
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
- 06_ARCHITECTURE.md
- 07_DATABASE_AND_PRIVACY.md
Implementation gate: OPEN (controlled Slice 01 only)
```

## Controlled Slice 01 interpretation — 2026-09-10

For Slice 01, `DQ-DEC-006` supersedes stale XP, streak, profile-allowance, and refill cache references. Protected cache keys remain account-bound. Pending reconciliation persists only an attempt/idempotency reference; there is no automatic support escalation.

## Energy — `DQ-DEC-015`, 2026-10-01

Energy is server-authoritative and never optimistically updated. Its cache key is `['energy', userId]`, account-bound like every protected key. It is read on entry to `DQ-SCR-009`, `010`, and `011`, on foreground return, and when the next unit is due; every attempt write that returns energy (`start_lesson_attempt`, `submit_answer`, and `get_attempt_status`) replaces the cached value directly, and a write refused at 0 invalidates it so the time to the next unit is re-read. The time to the next unit is computed from the server's `next_refill_at` and `server_now`, correcting for the device's clock offset; the device clock never decides when energy refills. If energy cannot be read and nothing is cached, it is unknown (`DQ-STATE-199`): no block is claimed and the server's answer to a write decides. The rows below that name the `profile` allowance read, for Slice 01, as `energy`.

# 1. Purpose and authority

This document answers one question for every surface in DineroQuest: **when is what the learner is looking at still true?**

It governs:

- what data each surface depends on;
- which mutations invalidate which reads;
- when the product refetches, and what triggers it;
- how long content may be displayed before it must be disclosed as stale;
- what may be shown offline, and what must not;
- how an uncertain write is reconciled; and
- what the client is permitted to assume when it has not heard from the authoritative system.

It does not define the schema, which belongs to `07_DATABASE_AND_PRIVACY.md`, nor the client layering, which belongs to `06_ARCHITECTURE.md`, nor what a state looks like, which belongs to `04_SCREEN_STATE_MATRIX.md`.

## 1.1 Why this document exists

`Day One File Package.txt` describes this as *"the important file we did not know we needed until later."* That is worth taking seriously. Freshness bugs are not cosmetic. In a product whose entire validation signal is "did the learner complete the lesson and does their progress persist," a surface that quietly shows yesterday's progress is not a rendering defect — it is a corrupted experiment. And a surface that shows *another account's* progress for even one frame is a privacy breach.

The failure mode this document prevents is specific: a screen that looks correct, is internally consistent, and is wrong.

---

# 2. Principles

1. **The server is the only source of truth for protected state.** The cache is a display convenience with a defined lifetime.
2. **Last-known is not the same as current.** Anything displayed that has not been confirmed within its acceptable staleness window must say so.
3. **A mutation invalidates by fact, not by screen.** When a completion is accepted, every read that depends on completion becomes stale, whether or not that surface is mounted.
4. **Never optimistically mutate an authoritative total.** XP, the mistake allowance, the streak, and completion are displayed only after the server confirms them. `03_USER_FLOWS.md` section 5.9 requires this and the Charter's validation posture depends on it.
5. **Refetching is not reconciliation.** A refetch replaces displayed values. Reconciliation resolves an uncertain write. They are different operations with different triggers and different failure handling.
6. **Absence of confirmation is not evidence of failure.** A timeout means the outcome is unknown, and unknown is a state the product must be able to represent — `DQ-STATE-072`.
7. **Every cache entry is bound to an account.** A cache key without a user identifier is a cross-account exposure waiting to happen.
8. **Every cache entry holding localized content is bound to a language and a content version.** Changing either produces a different key rather than mutating an existing entry.
9. **Offline is a read-only mode, not a queue.** No protected write is stored locally pending connectivity.
10. **Staleness is disclosed, not hidden.** The product would rather tell a learner "this may be out of date" than show them a confident wrong number.

---

# 3. Authoritative-state inventory

The authoritative system controls the following. Nothing else in the product may claim authority over them.

| Fact | Authoritative source | Client may cache | Client may compute |
| --- | --- | --- | --- |
| Session validity and account identity | Supabase Auth | No — held in the session provider, not the cache | No |
| Email address | `auth.users` | No | No |
| Display name, language preference | `profiles` | Yes | No |
| Published unit and lesson availability | `units`, `lessons` | Yes | No |
| Question prompts and options | `questions` via `get_lesson_content` | Yes | No |
| Correct answer | `questions` | **Never** | **Never** |
| Answer correctness | `submit_answer` | Yes, as a returned result | **Never** |
| Attempt existence and position | `lesson_attempts`, `attempt_answers` | Yes | No |
| Lesson completion | `lesson_progress` | Yes | **Never** |
| XP total and award | `profiles`, `lesson_attempts` | Yes | **Never** |
| Mistake allowance remaining | `profiles` | Yes | **Never** |
| Energy balance and next refill time (`DQ-DEC-015`) | `learner_energy` via the attempt operations and `get_energy` | Yes, as returned | **Never** |
| Streak value | `profiles` | Yes | **Never** |
| Policy acceptance | `policy_acceptances` | Yes | No |
| Account deletion status | `auth.users` | No | No |

The "may compute" column is the important one. A client that computes any value in that column has replaced an experiment with a simulation.

---

# 4. Cache-key structure

Every key follows the same shape: the fact, then everything that changes its meaning.

```text
['session']                                            // not cached; provider-held
['profile', userId]
['units', userId, language, contentVersion]
['lessons', userId, language, contentVersion]
['learning-path', userId, language, contentVersion]    // units + lessons + progress
['lesson-content', lessonId, language, contentVersion]
['attempt', userId, attemptId]
['attempt-status', userId, attemptId]
['progress', userId]
```

Rules:

1. `userId` appears in every key holding account-bound data. A cache entry from a previous account can therefore never be served to a new one, independently of whether cache clearing on sign-out succeeded.
2. `language` appears in every key holding localized content. A language change produces new keys; it does not mutate existing entries.
3. `contentVersion` appears in every key holding curriculum content. A content revision produces new keys, so a stale lesson can never be served against a new version.
4. `['lesson-content', ...]` deliberately has **no** `userId`. It holds published curriculum, identical for every learner, and contains no correct answers. Keeping it account-independent avoids refetching the whole curriculum on every account switch.
5. No key contains a display name, an email address, or any value from the `PROHIBITED` class in `07_DATABASE_AND_PRIVACY.md` section 3.
6. Key shape is part of this contract. Changing a key shape is a change to this document, not an implementation detail.

---

# 5. Screen data dependencies

| Screen | Depends on | Must be fresh at | Notes |
| --- | --- | --- | --- |
| `DQ-SCR-001` Session resolution | Session, language preference, onboarding marker, account ownership of local state | Every launch and every foreground return | Must resolve before any protected surface mounts |
| `DQ-SCR-002` Language selection | Local preference only | Immediate | No remote dependency before authentication |
| `DQ-SCR-003` Onboarding | Local onboarding marker; external policy resources | On entry | Policy resources may be stale; disclose it |
| `DQ-SCR-004`–`008` Account access | Session only | On entry | No account-bound content |
| `DQ-SCR-009` Learning path | `learning-path`, `profile` | Entry, foreground return, manual refresh, after any accepted completion | The most freshness-sensitive surface in the product |
| `DQ-SCR-010` Lesson start | `lesson-content` metadata, `profile` allowance, published availability | Entry — **always re-resolved**, never reused from the path | See section 5.1 |
| `DQ-SCR-011` Lesson question | `attempt`, `lesson-content` | Entry and after each submitted answer | Attempt state is authoritative, never reconstructed |
| `DQ-SCR-012` Answer feedback | Result returned by `submit_answer` | Immediate | Never refetched; the returned result is the record |
| `DQ-SCR-013` Exit confirmation | `attempt` | On open | Must reflect what was actually accepted |
| `DQ-SCR-014` Lesson completion | Result of `complete_lesson_attempt`, `profile` | Immediate, then `profile` and `progress` refetch | See section 7.3 |
| `DQ-SCR-015` Allowance exhausted | — | — | Retired for Slice 01 (`DQ-DEC-015`); the out-of-energy state is shown on `DQ-SCR-009`–`011` from `energy` |
| `DQ-SCR-016` Completion reconciliation | `attempt-status`, `progress`, `profile` | On entry — always a fresh authoritative read | Never served from cache; see section 8 |
| `DQ-SCR-017` Profile | `profile`, `progress` | Entry, foreground return | |
| `DQ-SCR-018` Profile edit | `profile` | On open | Unsaved local edits are never cached |
| `DQ-SCR-019` Settings | `profile` | On entry | |
| `DQ-SCR-020` Policy resource | External resource | On open | May be stale; disclose it |
| `DQ-SCR-021` Delete account | Session, reauthentication result | Immediate | Never cached |
| `DQ-SCR-022` Sign-out | Session | Immediate | Clears the entire cache |
| `DQ-SCR-023` Support | None remote | Immediate | Draft is local until submitted |
| `DQ-SCR-024` Offline surface | Observed connectivity, reconciliation status | Continuous | Reflects observation, never assumption |
| `DQ-SCR-025` Session expired | Session | Immediate | |
| `DQ-SCR-026` Error boundary | None | Immediate | |

## 5.1 Why lesson start always re-resolves

`DQ-SCR-009` may legitimately be showing data up to five minutes old. Starting a lesson from a stale path could mean starting a lesson that was unpublished four minutes ago, or starting at a content version that has since changed, or starting with an allowance the learner no longer has.

Therefore `DQ-SCR-010` performs a fresh authoritative read on entry regardless of cache state. It is the boundary between browsing and committing, and the cost of one extra request is trivial against the cost of an attempt that has to be discarded mid-lesson.

---

# 6. Acceptable staleness

"Acceptable staleness" is how long a value may be displayed without a refetch before the product must either refetch or disclose staleness.

| Data | Fresh window | After the window | Rationale |
| --- | --- | --- | --- |
| Session validity | 0 — always re-resolved on launch and foreground return | Re-resolve | Privacy; a stale session decision exposes protected content |
| `profile` (display name, language) | 5 minutes | Background refetch, no visual disruption | Changes rarely and only by the learner's own action |
| `profile` (XP, allowance, streak) | 60 seconds when a lesson is in progress; 5 minutes otherwise | Background refetch | These change as a direct result of learner action |
| `energy` (`DQ-DEC-015`) | Until the server's next refill time, or the next write | Refetch when the next unit is due; on entry and foreground return | Changes by the learner's answers and by server time |
| `learning-path` | 5 minutes | Background refetch; disclose `DQ-STATE-115` if the refetch fails | The learner's primary surface |
| `progress` | 5 minutes | Background refetch | Bound to the path |
| `units`, `lessons`, `lesson-content` | Until `contentVersion` changes | New key | Curriculum is static between publications |
| `attempt` | 0 — the authoritative response is the record | n/a | Never refetched speculatively |
| `attempt-status` | 0 — always a fresh read | n/a | It exists to resolve uncertainty |
| External policy resources | 24 hours | Disclose staleness; offer retry | Published documents change rarely |

Rules:

1. A background refetch never blanks content that is already valid. It updates in place, per `DQ-STATE-004`.
2. Exceeding the window is not an error. It triggers a refetch, and only a *failed* refetch produces `DQ-STATE-115`.
3. The windows above are a starting position, not a measured one. They must be reviewed after beta against observed usage.

---

# 7. Invalidation map

This is the core of the contract: which mutation makes which read untrue.

| Mutation | Invalidates | Refetch timing | Notes |
| --- | --- | --- | --- |
| Sign-in | Everything for the new `userId` | Immediate for `profile` and `learning-path` | The previous account's entries are unreachable by key and are also cleared |
| Sign-out | Entire cache | n/a | Belt and braces; the key structure is the guarantee |
| Language change | `units`, `lessons`, `learning-path`, `lesson-content` for the old language | Immediate for the visible surface | New keys; old entries expire naturally |
| Profile update | `profile` | Immediate | |
| `start_lesson_attempt` accepted | `attempt`, `energy` (from the reply) | Immediate | |
| A start or answer refused at 0 energy | `energy` | Immediate refetch | For the time to the next unit (`DQ-STATE-196`) |
| `submit_answer` accepted | `attempt`, `energy` | Immediate from the returned result — no extra request | The response carries the new values, including the server's `next` item |
| `complete_lesson_attempt` accepted | `progress`, `learning-path`, `profile` (XP, streak), `attempt` | Immediate | See section 7.3 |
| Completion **not** meeting the threshold | `progress` (attempt count, best score), `learning-path`, `attempt` | Immediate | XP and completion are unchanged |
| Account deletion confirmed | Entire cache; local storage | n/a | Navigation resets |
| Support request submitted | Nothing | n/a | No read depends on it |
| Content version change detected | `units`, `lessons`, `lesson-content`, `learning-path` | On next read | Detected from the version returned by any read |

## 7.1 Invalidate by fact, not by screen

When a completion is accepted, `progress` and `learning-path` are invalidated whether or not `DQ-SCR-009` is currently mounted. The learner may complete a lesson, background the app, and return to the path twenty minutes later. If invalidation were tied to the mounted screen, that path would render from a cache entry that predates their own completion — and they would see their just-completed lesson as incomplete.

That specific bug is the reason this section exists.

## 7.2 What is never optimistically updated

| Value | Why not |
| --- | --- |
| Lesson completion | A completion that appears and then vanishes is worse than a completion that appears one second later |
| XP total | The award is server-computed; a guessed value that differs from the confirmed one is a visible correction |
| Mistake allowance, energy | A gate; a client-guessed gate is not a gate. The client never subtracts or refills energy, even for display |
| Streak | Server-computed against a day boundary the client does not own |
| Answer correctness | The client does not know the answer |

Permitted optimistic updates: purely local interface state — the selected option before submission, form field values, and a pending indicator. None of these is authoritative.

## 7.3 The completion sequence

This is the most freshness-sensitive path in the product, so it is specified step by step.

1. The learner submits the final answer. `submit_answer` returns its result. `DQ-SCR-012` renders from that result.
2. The learner continues. `complete_lesson_attempt` is called with an idempotency key.
3. The submission enters `DQ-STATE-005`. Duplicate activation is suppressed by `DQ-STATE-006`.
4. **On acceptance:** the response carries threshold outcome, XP awarded, and updated totals. `DQ-SCR-014` renders directly from that response — it does not refetch first, because the response *is* the authoritative record.
5. `progress`, `learning-path`, and `profile` are invalidated and refetched in the background while the learner reads the completion surface.
6. The learner returns to `DQ-SCR-009`, which renders the refetched path. The completed lesson is shown complete.
7. **If the background refetch fails,** the completion is still confirmed. The path shows `DQ-STATE-115` and offers refresh. The completion is not un-shown.
8. **On definite failure:** `DQ-STATE-071`. Nothing is invalidated because nothing changed.
9. **On uncertain outcome:** `DQ-STATE-072`. Nothing is invalidated and nothing is retried. Reconciliation follows section 8.

Step 4 matters: refetching before rendering the completion surface would introduce a window in which the learner has completed a lesson and the product is not yet willing to say so.

---

# 8. Reconciliation of uncertain outcomes

An uncertain outcome arises when a protected write is sent and no response is received — timeout, connection loss, or process termination.

## 8.1 Rules

1. The client never retries the write. It performs an authoritative read.
2. The read is `get_attempt_status`, and it is never served from cache.
3. The read resolves to one of: accepted, not accepted, or still unresolvable.
4. **Accepted** → `DQ-STATE-074`. The learner is shown the confirmed result and is not asked to repeat anything.
5. **Not accepted** → the write may be offered again as a fresh action with a new idempotency key.
6. **Still unresolvable** → `DQ-STATE-072` persists. The learner is told plainly, and the reconciliation is attempted again on the next launch or foreground return.
7. A pending uncertain outcome is recorded locally as *a reference to reconcile*, never as a result. It holds an attempt identifier and an idempotency key — never a completion, an XP figure, or a correctness value.

## 8.2 Triggers

| Trigger | Action |
| --- | --- |
| Immediately after the uncertain response | Attempt one reconciliation read |
| Next application launch | Reconcile any outstanding reference before rendering the learning path |
| Foreground return | Reconcile before re-enabling protected writes |
| Connectivity restored | Reconcile before re-enabling protected writes |
| Learner opens the affected lesson | Reconcile before creating a new attempt |

## 8.3 Termination

Reconciliation is not attempted indefinitely. After a bounded number of failed attempts across separate sessions, the surface presents `DQ-STATE-072` with a support path rather than a retry, and the reference is retained. The exact bound is an open decision in section 12.

---

# 9. Refresh triggers

| Trigger | Scope | Learner-visible |
| --- | --- | --- |
| Application launch | Session, then `profile` and `learning-path` | Yes — `DQ-STATE-001`, `DQ-STATE-002` |
| Foreground return | Session, then any stale entry for the mounted surface | Subtle — `DQ-STATE-194` |
| Screen focus | Any entry past its fresh window for that surface | Subtle — `DQ-STATE-004` |
| Pull-to-refresh | The mounted surface's entries | Yes — explicit |
| After an accepted mutation | Per the section 7 map | Subtle |
| Connectivity restored | Reconciliation first, then the mounted surface | Yes — `DQ-STATE-109` |
| Content version change detected | Curriculum entries | Yes if it affects an active attempt — `DQ-STATE-141` |

Pull-to-refresh is available on `DQ-SCR-009` and `DQ-SCR-017`. It is not available inside a lesson attempt, because a mid-attempt refresh could replace the question the learner is answering.

## 9.1 What does not trigger a refresh

1. Every render. Rendering is not a data event.
2. A timer while the application is backgrounded. No polling loop runs in the background.
3. A failed request. A failure triggers error handling, not a refetch loop.
4. Navigation between tabs within the fresh window.

---

# 10. Offline behavior

`DQ-CAP-039` permits read-only access to appropriate last-known state and excludes offline lesson start and completion.

| Condition | Permitted | Prohibited |
| --- | --- | --- |
| Offline, no validated account-bound cache | Unauthenticated entry, policy resources if locally available | Any protected content — `DQ-STATE-105` |
| Offline, validated account-bound cache | Read-only learning path, profile, and progress, disclosed as last-known — `DQ-STATE-106` | Any protected write — `DQ-STATE-107` |
| Offline, attempting to start or complete a lesson | Nothing | Both — `DQ-STATE-108` |
| Offline, account ownership cannot be confirmed | Nothing | Displaying any cached protected content |
| Reconnecting | Reconciliation — `DQ-STATE-109` | Protected writes until reconciliation completes |

Rules:

1. Offline read-only content is always labelled. An offline surface that looks identical to an online one is a defect.
2. No protected write is queued. `03_USER_FLOWS.md` section 5.8 prohibits local state that appears authoritative without acceptance.
3. Connectivity is determined by observation, never inferred from a failed request.
4. An offline cache is served only when the cached `userId` matches the resolved session. If ownership cannot be confirmed, nothing is shown.
5. Reconnection reconciles before re-enabling writes. A write sent into a half-reconciled state can duplicate an outcome the learner already has.

---

# 11. Cross-device and cross-session expectations

DineroQuest has no inter-account data flow, so cross-user propagation is not a concern. Same-account, multi-device is.

| Scenario | Expectation |
| --- | --- |
| The learner completes a lesson on device A, then opens device B | Device B shows the completion after its next launch, foreground return, or manual refresh — not instantly |
| The learner has the app open on both devices | Neither device pushes to the other. There is no realtime subscription in the MVP |
| The learner signs in on device B while device A holds a session | Both sessions remain valid. Progress is account-level, so both converge on refresh |
| Device A holds a stale allowance while device B consumes it | The server is authoritative. Device A's next protected write is rejected or reconciled against the true value |
| The learner deletes the account on device A | Device B resolves `DQ-STATE-131` on its next session resolution |

**No Supabase Realtime subscription is used in the MVP.** The Foundation contemplated realtime for a leaderboard, which is deferred. Nothing in the approved capability set requires sub-refresh-cycle propagation, and a subscription would add a connection lifecycle, a reconnection path, and a set of states to specify — for a product where the learner is the only writer of their own data. Refresh-on-focus is sufficient and is far cheaper to verify. This is recorded as an explicit decision, not an omission.

---

# 12. Open decisions

| # | Decision | Effect until resolved | Governing document |
| --- | --- | --- | --- |
| 1 | Whether the fresh windows in section 6 are correct | The windows are unmeasured estimates and must be reviewed against beta data | This document, after beta |
| 2 | The bound on reconciliation attempts before escalating to support | Section 8.3 has no number | This document, on approval |
| 3 | Whether the mistake allowance refreshes on a schedule, and against which clock | **Resolved by `DQ-DEC-015`**: +1 per 30 minutes against the server's clock | `02_MVP_SCOPE.md` 14.2 — `DQ-CAP-026` |
| 4 | The streak day boundary | No `activity_days` write rule; no streak invalidation trigger | `02_MVP_SCOPE.md` 14.4 — `DQ-CAP-028` |
| 5 | How long an offline read-only cache remains displayable before it must be withheld entirely | Section 10 permits it indefinitely while labelled | This document, on approval |
| 6 | Whether analytics events are queued offline, and if so with what bound | No analytics exist yet | `02_MVP_SCOPE.md` 14.5 — `DQ-CAP-041` |
| 7 | Whether curriculum content is prefetched at launch or lazily on lesson entry | Section 5 assumes lazy fetch with version-keyed caching | This document, on approval |

Implementation must not invent an answer to any of these.

---

# 13. Assumptions

1. TanStack Query provides the cache, per `06_ARCHITECTURE.md`. The key structure in section 4 is expressed in its terms but the contract is library-independent.
2. Foreground return is detectable on both platforms and fires reliably enough to be the primary refresh trigger.
3. Curriculum content is small enough that version-keyed caching does not create a storage problem.
4. A learner uses at most a small number of devices, so convergence-on-refresh is acceptable in place of realtime.
5. The five-minute default window is short enough that a learner will rarely notice staleness and long enough to avoid refetching on every navigation.

Each assumption must be confirmed or corrected before approval.

---

# 14. Approval rule

This document remains:

```text
DRAFT — NOT YET AUTHORITATIVE
```

until it receives explicit manual approval.

After approval:

1. Its status may be changed to `ACTIVE — CANONICAL`.
2. `00_PROJECT_INDEX.md` must be updated to register its authority and to narrow the Foundation's temporary authority over data freshness.
3. The open decisions in section 12 must be resolved before the behavior they govern is implemented.
4. The fresh windows in section 6 must be reviewed against beta evidence.
5. Approval does not open the implementation gate.
6. Application implementation remains prohibited until a human explicitly updates `00_PROJECT_INDEX.md` to state that the implementation gate is open.
