# Claude Code Controlled Vertical-Slice Handoff — Slice 01

**Gate status:** `OPEN` — approved 2026-09-01  
**Authority:** `00_PROJECT_INDEX.md` v0.6 and the active canonical documents listed below.  
**Instruction:** Implement only this slice. Do not begin a second slice, add a convenience feature, add a refill, persist a time zone, or alter scope without a documented human-approved change.

## 1. Slice goal

Deliver one signed-in learner’s complete, bilingual, server-authoritative first-lesson loop: register, enter the learning path, start exactly one published lesson, deliberately submit answers, receive respectful feedback, end the attempt on the first incorrect answer or record a perfect-score completion, and see reconciled progress on the path.

This is intentionally the smallest meaningful end-to-end slice. It proves private identity, data isolation, server authority, lesson behavior, completion integrity, and recovery—not a release, beta, or complete curriculum.

## 2. Exact scope

| Type | Included IDs |
| --- | --- |
| Capability IDs | `DQ-CAP-001`, `002`, `003`, `004`, `005`, `011`, `012`, `013`, `014`, `015`, `016`, `017`, `018`, `020`, `021`, `022`, `026`, `030`, `032`, `033`, `034`, `035`, `036`, `037`, `039` |
| Flow IDs | `DQ-FLOW-001`, `002`, `003`, `004`, `005`, `008`, `009`, `010`, `011`, `013` |
| Screen IDs | `DQ-SCR-001` through `DQ-SCR-006`, `DQ-SCR-009` through `DQ-SCR-016` only where needed for the path/lesson loop |
| Required state IDs | `DQ-STATE-001`–`007`, `020`–`027`, `040`, `042`, `043`, `055`–`060`, `070`–`074`, `090`, `092`–`096`, `105`–`109`, `115`–`119`, `125`–`128`, `140`–`143`, `155`, `156`, `158`, `160`, `161`, `166`, `176`, `185`–`190` |

## 3. Explicit exclusions

Do not implement password recovery, profile/settings, deletion, support, launch policy surfaces, all analytics emission, XP/levels/badges/leaderboards, streak display, refill, time-zone preference, offline completion, multi-lesson curriculum, external beta tooling, store metadata, production release configuration, or any deferred/prohibited capability.

`DQ-CAP-027` is deferred: no refill endpoint, timer, ad, payment, or review mechanic. `DQ-CAP-045` is deferred: no stored time-zone preference. A transient current IANA zone may be accepted only if required by a server activity-write implementation; it must not be persisted and streak UI is excluded from this slice.

## 4. Architecture and privacy requirements

- Use the architecture in `06_ARCHITECTURE.md` and privacy/RLS boundary in `07_DATABASE_AND_PRIVACY.md`; client code never decides answer correctness, completion, XP, account ownership, or final progress.
- Establish only the minimum schema/migrations required for account-linked published lesson content, attempts, answers, and accepted completion/progress. Record every migration in `MIGRATION_LEDGER.md`; do not fabricate a prior migration.
- Enable and test RLS before testing the app. Two accounts must never read or mutate each other’s protected rows.
- Use idempotent server-authoritative writes. A retry after uncertain outcome must reconcile instead of duplicating an attempt, completion, or progress result.
- Collect no bank credentials, balances, transactions, SSNs, contacts, precise location, or prohibited analytics fields. Analytics emission is excluded pending later legal/privacy review.
- Treat offline as read-only: registration, sign-in, lesson start, answer submission, and completion are blocked while offline.

## 5. Product and design rules

- Spanish first; English is complete and natural, not a machine-translation fallback. Use `COPY_DECK.md` and `09_DESIGN_SYSTEM.md`.
- A learner selects an answer, then deliberately submits it. Correctness comes only from the server.
- One allowance per attempt. The first incorrect answer shows respectful feedback and explanation, ends the attempt, and offers immediate retry. A retry is a new attempt.
- Perfect score is required for completion. Completion is recorded once, returned to the path, and survives session restoration/refresh.
- Meet the registered accessibility treatment: scalable text, 48pt minimum targets, VoiceOver/TalkBack labels and announcements, non-color-only feedback, reduced motion, dark mode, safe areas, keyboard-aware forms, and no exposed private content during session resolution.

## 6. Required implementation sequence

1. Create/validate the repository and environment record; do not claim a configured service that does not exist.
2. Create the minimum migration(s), RLS policies, and server-authoritative lesson/attempt contract; update `MIGRATION_LEDGER.md`.
3. Implement language, onboarding/account registration, sign-in/session resolution, and privacy-safe protected-route clearing.
4. Seed only one reviewed bilingual published lesson through the approved content path; record the source/review limitation truthfully.
5. Implement path → lesson → select → submit → server feedback → terminal wrong/retry or perfect completion → reconciled path.
6. Implement loading, definite failure, uncertain outcome/reconciliation, offline write-blocked, unavailable content, accessible, large-text, dark-mode, and reduced-motion treatments for this slice.
7. Execute the required tests and capture evidence before moving any ledger row beyond its proven status.

## 7. Tests and evidence required

- Unit and integration tests for answer validation, first-wrong terminal outcome, perfect completion, duplicate protection, session isolation, and RLS denial.
- Two-account QA checklist evidence for attempted cross-account read/write denial.
- Device/simulator evidence for Spanish and English, VoiceOver/TalkBack equivalent path, largest supported text, dark mode, keyboard handling, offline write block, error/retry, and uncertain-outcome reconciliation.
- Update `05_FEATURE_LEDGER.md` only with evidence links/locations actually produced; do not mark `VERIFIED COMPLETE` merely because a specification or test was written.
- Update `CHANGELOG.md`, `MIGRATION_LEDGER.md`, and any completed relevant checklist truthfully.

## 8. Definition of done

Slice 01 is done only when a newly registered learner can complete the single reviewed bilingual lesson with a perfect score, see authoritative path progress after refresh/sign-in restoration, receive a respectful terminal first-wrong attempt and immediate retry, and all required test/evidence records above exist. Any discrepancy, uncertain write, cross-account access, or client-declared completion fails the slice.
