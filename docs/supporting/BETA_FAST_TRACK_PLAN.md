# Beta Fast-Track Plan

**Status:** PLAN — targets and authorization APPROVED (`DQ-DEC-022`, 2026-11-09); every section marked
**RECOMMENDATION** is a proposal awaiting the owner's decision. This document opens no gate beyond `DQ-DEC-022`,
approves no beta, and changes no capability status.
**Prepared by:** Claude Code (`DQ-AI-025`), from the repository at `b6a09a6` and the canonical documents.

## 0. Status — 2026-11-09, end of `DQ-AI-027`

| WP | State | Evidence (newly run this session unless marked) |
| --- | --- | --- |
| WP0 governance | Done: `DQ-DEC-022`, `023`, `024` | — |
| WP1 Pass 03 closure | **Waiting on the owner** (Part 11, gate C) | Historical: emulator matrix at `1a7faa9` (`DQ-AI-024`) |
| WP3a/b lesson drafts | Done: all six, 27 questions, **unreviewed**; answer positions balanced (`DQ-AI-027`); reviewer briefs drafted (`BETA_REVIEWER_BRIEFS.md`, not sent) | — |
| WP3c/d reviews | **Waiting on the owner and a reviewer** | — |
| WP4 account surfaces | **Built** with approved working copy: tabs, Profile, Edit profile, Settings (language, Privacy and terms, sign-out), Privacy and terms. Needs: policy URLs and support address (configuration), legal review of consent wording, device evidence | `npm run check` 623/623; E2E flow 12 and tour 19–22 (see the `DQ-AI-027` report) |
| WP5 path + content | Path model verified for six units (unit tests). Content migrations wait on reviews | Unit tests |
| WP6 XP | Built: server, completion, Profile, **Learn** (`DQ-DEC-024`) | pgTAP 243/243 (`DQ-AI-026`, beta stack); component tests; E2E flow 12 database check (total 10 = sum of awards) |
| WP7 account deletion | **Blocked on a decision**: how consent records survive deletion (`07` section 10.3, legal review) | — |
| WP10 analytics/diagnostics | Diagnostics direction accepted (`DQ-DEC-024`); nothing built or enabled | — |
| WP13 beta test plan | Draft 0.2 | — |
| Dev environment | Isolated stack verified separate; CLI pinned to 2.119.0 on the beta branch; E2E runner refuses a mixed stack | Container, volume, port, and data checks; QA stack unchanged (8 accounts, head `202610010002`) |

**Next concrete milestones.**

| Date | Milestone | Owner | Depends on |
| --- | --- | --- | --- |
| Fri Nov 13 | Part 11 and gate C recorded; Pass 03 closed or residuals accepted | Hector; Claude records | iPhone session |
| Fri Nov 13 | Decision on consent records at deletion (or an interim rule for beta) | Hector, ideally with the reviewer | OA-003 contact |
| Mon Nov 16 | Reviewer briefs sent (`BETA_REVIEWER_BRIEFS.md`) | Hector | Reviewers chosen; fees approved |
| Wed Nov 18 | QA checkout reconciled to the beta branch and pinned CLI (after Part 11) | Claude, with Hector's go-ahead | Part 11 recorded |
| Fri Nov 20 | WP7 deletion built (if decided); WP8 password-recovery decision | Claude; Hector decides `06` open item 5 | Deletion decision |
| Fri Nov 20 | Bilingual review of Budgeting, Banking, Credit | Hector | — |
| Fri Nov 27 | Financial review of the first three lessons | Reviewer | Brief sent Nov 16 |
| Tue Dec 1 | Feature freeze | Claude | WP4–WP10 |

## 1. Targets

| Milestone | Target | Meaning |
| --- | --- | --- |
| Polish Pass 03 closed | Fri 2026-11-13 | Part 11 recorded with no unresolved fail (or a recorded owner acceptance); gate C judged by the owner |
| Feature freeze | Tue 2026-12-01 | Every beta-critical capability implemented; only defect, accessibility, content-accuracy, and privacy fixes after it |
| **Beta-candidate build** | **Fri 2026-12-11** | An installable iOS and Android build on a hosted preview backend, all automated checks passing, ready for the owner's full device QA; **not** shown to external testers |
| Release-candidate go/no-go | Fri 2027-01-08 | Every `02` section 9 condition met with evidence, or the owner records why not |
| **Controlled external beta** | **Week of 2027-01-11** | Invitations only after the go/no-go, through TestFlight and Google Play closed testing |
| Public store launch | Not scheduled | Needs the nine-lesson floor (`DQ-DEC-005`), `DQ-CAP-043`/`044`, production, and its own approval |

Assumptions: the owner is unavailable 2026-11-26/27 (Thanksgiving) and has low availability 2026-12-21 to
2027-01-01; outside reviewers are slower in that period. Moving faster is possible only if the long-lead items in
section 3 (reviewers, store accounts, an Android phone) land early; engineering is not the critical path.

## 2. Why external testers cannot start on 2026-12-11

`02_MVP_SCOPE.md` section 9 and `05` section 11 require, before any external tester: six reviewed bilingual lessons;
sign-out, password recovery, profile, account deletion, policies/support, consent versions, diagnostics, and a
feedback channel; a legal/privacy review (`DQ-DEC-003`, OA-003); physical iOS **and** Android device,
two-account, VoiceOver **and** TalkBack evidence; and every Core MVP and Beta Required capability `VERIFIED
COMPLETE`. Engineering is about 20–28 working days; the outside reviews and store-account lead times run in
parallel but cannot be compressed by us, and the December holidays fall between candidate and beta.

## 3. Dependency-ordered work packages

Owners: **H** = Hector (owner), **C** = Claude Code, **R** = external reviewer. Estimates are working days of the
named owner; ranges carry the uncertainty.

| # | Work package | Owner | Depends on | Estimate | Done when |
| --- | --- | --- | --- | --- | --- |
| WP0 | Governance: `DQ-DEC-022`, index, `CLAUDE.md`, this plan | C | — | done 2026-11-09 | Committed |
| WP1 | Close Polish Pass 03: Part 11 and gate C on the iPhone | H; C records and fixes | — | H 1–2 h; C 0–2 d | Part 11 record complete; fails fixed or accepted |
| WP2 | **Long-lead owner actions** (section 9): store-account status, Android phone, reviewers, support mailbox, policy hosting | H | — | lead time 1–21 days | Each has its evidence in `OWNER_ACTIONS.md` |
| WP3a | Lesson drafts: Budgeting (5 questions), Credit, Banking | C | — | done 2026-11-09 (`BETA_LESSON_DRAFTS.md`) | Drafts ready for review |
| WP3b | Lesson drafts: Taxes, Investing, Remittances | C | section 4 decision | 1–2 d | Drafts ready for review |
| WP3c | Bilingual review of each lesson | H | WP3a/b | about 2 h per lesson | Reviewer record per lesson |
| WP3d | Financial-accuracy review of each lesson | R | WP3c; reviewer engaged (WP2) | 1–3 weeks lead time | Dated sign-off per lesson (OA-004) |
| WP4 | **Account surfaces, client side**: Profile tab, settings, sign-out, display-name and language edit, policies/support resource list (`DQ-FLOW-007`, `016`, `017`; `DQ-SCR-017`–`020`, `022`) | C | copy checkpoint for new strings | 3–4 d | Unit, component, and E2E coverage; copy approved |
| WP5 | Multi-unit path and content as versioned migrations (published lessons only) | C | WP1 done (local database in use for QA) | 2–3 d | Path shows only published units; content reproducible from migrations |
| WP6 | XP (section 5) | C | WP1; XP decision | 2–3 d | `DQ-CAP-024` criteria 1–5 covered by tests |
| WP7 | Account deletion with reauthentication (`DQ-FLOW-018`, `DQ-SCR-021`) | C | WP4 | 2–3 d | Database and E2E tests: own data removed, other accounts untouched |
| WP8 | Password recovery (`DQ-FLOW-006`, `DQ-SCR-007`/`008`) | C | WP11 (email sending); decision on in-app vs web reset (`06` open item 5) | 1.5–3 d | Request, link, reset, expired link; non-enumerating copy |
| WP9 | Support and beta feedback (`DQ-FLOW-019`, `DQ-SCR-023`) | C | support mailbox (WP2); channel decision | 1 d | Reachable from settings in both languages |
| WP10 | Diagnostics and analytics (sections 6–7), **switched off** | C | owner decisions | 2–4 d | Built and tested with collection disabled |
| WP11 | Hosted preview backend and EAS internal builds | C; H approves | store accounts (WP2); owner approval of each outward step | 2–4 d | Internal iOS and Android builds install and run against preview |
| WP12 | Policies for review: privacy policy and terms drafts, consent versions | C drafts; R reviews; H publishes | WP10 decisions (disclosure must match collection) | C 1 d; R 1–3 weeks | Dated legal/privacy approval (OA-003); URLs live (OA-005) |
| WP13 | `BETA_TEST_PLAN.md` complete: cohorts, recruitment, consent, scenarios, feedback, triage, exit criteria | C drafts; H approves | — | 1 d | Owner-approved |
| WP14 | QA cycles on the candidate: device (iOS + Android), two-account, VoiceOver + TalkBack, localization, beta smoke | H | WP4–WP11; Android phone | 3–5 d per cycle; plan for 2 | Evidence records complete; no P0/P1 |
| WP15 | Ledger promotion with evidence; go/no-go | H | WP14 | 1–2 d | `05` statuses supported by evidence; decision recorded |

Critical path: **WP2 reviewers → WP3d → WP12 → WP14 → WP15.** Engineering (WP4–WP11) fits inside it if it starts
now.

## 4. Curriculum: six lessons or a smaller beta — DECIDED: six is the working target; B is the contingency (`DQ-DEC-023`)

| | A. Six lessons, one per unit (current floor) | B. Three lessons: Budgeting, Banking, Credit | C. Budgeting only, three lessons |
| --- | --- | --- | --- |
| Governance | Meets `02` section 6 and `DQ-DEC-005` | Scope change under `02` section 12; amends the floor | Scope change; contradicts the six-subject foundation |
| What it can show | Path comprehension across subjects; which topics testers value; return across about 30 minutes of content | The core loop and trust; little about the path or topic breadth | Loop only; nothing about breadth |
| Accuracy risk | Highest: Taxes, Investing, Remittances are the riskiest to get wrong | Lowest; the three most practical subjects | Low |
| Reviewer effort | About 30 questions | About 15 questions | About 15 questions |
| Schedule effect | Reviewer lead time is the risk; drafts for three lessons already exist | Removes about a week of review risk | Same as B |
| Validation weakness | Still thin for "voluntary return" | Very thin: a tester finishes in 15 minutes | Same as B |

**Recommendation: keep A.** Option B saves review time but weakens the one thing a beta must measure — whether
learners return and progress — and needs a scope change. Sequence the review so Budgeting, Banking, and Credit go
first; **fallback trigger:** if Taxes, Investing, or Remittances lacks a reviewer sign-off by 2026-12-18, the owner
decides between slipping the beta and a section 12 change to ship the reviewed subset.
Each lesson: five multiple-choice questions, both languages written together, an explanation for every answer,
and the variation notes `02` section 6 requires.

## 5. XP — APPROVED (`DQ-DEC-023`); built as `BETA_XP_SPEC.md` describes

- **Rule:** a fixed **10 XP** for the first accepted completion of each lesson; **0** for any later completion of
  the same lesson. No XP per answer, no bonus for first-try accuracy, no levels (`DQ-CAP-025` deferred).
- **Server:** `complete_lesson_attempt` decides and records `lesson_attempts.xp_awarded` and increments
  `profiles.xp` in the same transaction; the idempotency key returns the original figure (criteria 1–3). The
  `profiles.xp` column is not updatable by the client (`07` section on column grants).
- **Learner:** "+10 XP" on the completion screen and a total on the Profile tab, with one line that XP shows progress
  and has no money value (criterion 4); an unconfirmed total shows as reconciling (`DQ-STATE-163`, criterion 5).
- **Why this one:** it rewards finishing a lesson, which is the validated behaviour, without rewarding speed or
  punishing review, and keeps the energy rules untouched.

## 6. Minimal analytics — detail in `BETA_ANALYTICS_DIAGNOSTICS.md` (nothing collected until approved and reviewed)

`DQ-DEC-003` already approves nine first-party events, 13-month retention, and no separate consent screen, subject
to legal review before beta. Recommended implementation, **derive first**:

1. **Derive, don't duplicate.** `registration_completed`, `lesson_started`, `question_answered`, and
   `lesson_attempt_ended` are already recorded as authoritative learning records (profiles, attempts, answers).
   Compute them with `METRICS_QUERIES.sql` instead of emitting copies. The legal review must confirm this use of
   learning records is disclosed.
2. **Emit only the other five** (`app_opened`, `onboarding_completed`, `explanation_viewed`, `error_shown`,
   `support_submitted`) through one `record_event` function with a server-side allowlist of names and properties:
   no content text, no answer text, no display name or email, no IP-derived location, no advertising identifier.
3. **Off by default.** A server-side switch rejects every event until the owner turns it on after the review;
   the client sends best-effort and never retries or stores events offline.
4. **Retention and deletion:** a scheduled purge at 13 months; account deletion removes the account's events.

## 7. Crash and error diagnostics — revised in `BETA_ANALYTICS_DIAGNOSTICS.md` Part B (nothing collected)

| Option | What it gives | Privacy and cost |
| --- | --- | --- |
| **A. Platform reports + first-party error record** (recommended) | Native crashes from TestFlight and Google Play vitals; JavaScript errors as a small first-party record from the existing error boundary: error class or code, route name, app version, platform, correlation identifier | No new third party; no message text, user input, or content; 90-day retention; off until reviewed; free |
| B. Sentry or similar SDK | Stack traces, breadcrumbs, release health | A new processor to disclose and contract; scrubbing must be configured and tested; replays and screenshots off; may cost money |
| C. Tester reports and server logs only | Nothing on device | Fails `DQ-CAP-040` ("critical failures can be diagnosed") |

Recommend A for beta and revisit B before public launch if A proves too thin.

## 8. Schedule

| Week | Hector | Claude Code | Reviewer | Pass/fail |
| --- | --- | --- | --- | --- |
| Nov 9–13 | Part 11 and gate C; section 9 actions; the batched decisions | Records; WP3a; WP4; fixes from Part 11 | — | Pass 03 closed by Nov 13 |
| Nov 16–20 | Bilingual review of Budgeting, Banking, Credit; copy checkpoint for WP4 | WP5, WP6, WP3b, WP7 | Engaged; starts WP3d | Path, XP, and deletion pass automated checks |
| Nov 23–25 | (Thanksgiving Nov 26–27 assumed off) | WP8, WP9, WP10 (off), WP12 drafts | WP3d continues | All checks and the emulator matrix pass |
| Nov 30–Dec 4 | Approves preview environment and builds; first device pass | **Freeze Dec 1**; WP11; WP13 | Legal/privacy review | Internal builds install on both platforms |
| Dec 7–11 | Device QA cycle 1 on the candidate | Fix P0/P1; evidence packet | Sign-offs due | **Candidate build Dec 11** |
| Dec 14–18 | Two-account, VoiceOver, TalkBack | Fixes; regression | Content fallback trigger Dec 18 | No open P0/P1 |
| Dec 21–Jan 1 | Low availability (assumed) | Low-risk fixes only | — | — |
| Jan 4–8 | Cycle 2, beta smoke, ledger promotion, **go/no-go Jan 8** | Release candidate; records | — | Every `02` section 9 condition evidenced |
| Jan 11–15 | Invite testers if go | Support and triage | — | Beta running |

## 9. Actions only the owner can take (superseded by section 10)

1. Confirm the **Apple Developer Program** membership is active (developer.apple.com › Account › Membership) and
   which team it belongs to; confirm the **Google Play Console** account is verified and can create an app.
   Expo login `devstylestudios` (accounts `devstylestudios`, `dev-style-studios`) and an EAS-cached Apple ID
   session (last used 2026-09-28) were found on this PC; neither proves membership status.
2. A **physical Android phone** for device, TalkBack, and two-account QA.
3. Engage a **financial-content reviewer** (OA-004) and a **legal/privacy reviewer** (OA-003); both cost money and
   need your approval.
4. A **support mailbox** and where the **policy pages** will be hosted (OA-005); publishing needs your approval.
5. Approve each outward step of WP11: un-pausing or creating a hosted Supabase project (`dineroquest-dev` exists
   and is paused), `eas init` on the Expo account, the first internal builds.

## 10. Owner actions, prioritized (2026-11-09, `DQ-AI-027`)

1. **iPhone Part 11 and gate C** (about 60 minutes). The QA stack is running; **do not stop it, and do not run a
   bare `npx supabase` command there** (it would now fetch CLI 3.x). If you find it stopped, tell Claude before
   starting it. In `B:\Projects\DineroQuest` (still at `b6a09a6`): `npx expo start --clear` (Metro on 8081; the
   beta work uses 8082, so they do not collide), scan the QR code in Expo Go, follow `DEVICE_QA_CHECKLIST.md`
   11.1–11.16 and the gate C tables, and record the commit as `b6a09a6`.
2. **Decide how consent records survive account deletion** (blocks WP7). Options: (a) delete them with the account
   (simplest; loses evidence of consent); (b) keep version and time with a one-way hashed account reference (what
   `07` section 10.3 intends; the form needs legal sign-off); (c) keep them unchanged until the reviewer decides,
   with deletion otherwise complete (an interim for beta). Recommendation: (b) as the target, with (c) only if the
   reviewer cannot answer before Nov 20.
3. **Engage the reviewers** with `BETA_REVIEWER_BRIEFS.md` (fees need your approval).
4. **Check the developer accounts** (Apple: developer.apple.com › Account › Membership details; Google:
   play.google.com/console home and Settings › Developer account) and send the status text or a screenshot.
5. **Android phone** (Android 13+; your call to buy) for device, TalkBack, and two-account QA.
6. **Support mailbox and policy hosting** (OA-005). When decided, the addresses go into `EXPO_PUBLIC_SUPPORT_EMAIL`,
   `EXPO_PUBLIC_PRIVACY_POLICY_URL`, and `EXPO_PUBLIC_TERMS_URL`; publishing waits for your approval.
7. **Password recovery** (`06` open item 5): reset in the app, or through a web page from the email link. Either
   needs email sending on the hosted project (WP11).
