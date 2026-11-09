# Beta Test Plan

**Status:** DRAFT — no beta is approved. Recruit only after release gates are met. Validate comprehension, trust, usability, practical value, and voluntary return; engagement alone is insufficient. Use Spanish and English cohorts, scripted core-loop scenarios, feedback route, defect triage, DQ-DEC-003 metrics, and explicit exit/stop criteria. No external beta begins without legal/privacy review and documented release approval.

**Draft 0.2** — expanded by Claude Code (`DQ-AI-025`, `BETA_FAST_TRACK_PLAN.md` WP13) under `DQ-DEC-022`. Every number
and choice below marked **PROPOSED** is the owner's to approve; none is a gate until approved. The paragraph above
still governs. Target window: the week of 2027-01-11, only after the go/no-go (`BETA_FAST_TRACK_PLAN.md` section 1).

## 1. Purpose

Evidence for the Charter's validation criteria (`01_PRODUCT_CHARTER.md` section 8): problem, solution, behavioural,
learning, and trust. High engagement alone does not count as validation (`01` section 8). The beta also measures
the two beta hypotheses: completion when every question must be answered correctly (`DQ-CAP-030`), and time-paced
energy (`DQ-CAP-026`/`027`): repeated re-asks and time spent blocked at 0.

## 2. Entry conditions

All of `02_MVP_SCOPE.md` section 9 and `12_RELEASE_AND_OPERATIONS.md` section 4, with evidence, and the owner's
recorded go decision. In particular: dated legal/privacy approval (OA-003); dated financial-content sign-off for
every lesson (OA-004); published privacy, terms, support, and deletion URLs (OA-005); device, two-account,
VoiceOver, and TalkBack evidence on the candidate; the beta smoke test (`11` section 9) passed on the exact build.

## 3. Cohort — PROPOSED

| Item | Proposal |
| --- | --- |
| Size | 15–25 adults; enough for patterns, small enough for the owner to support personally |
| Language | About two thirds choosing Spanish, one third English (`DQ-DEC-007`: both are peer experiences and both are tested) |
| Platform | At least 5 iPhone and 5 Android testers |
| Who | The Charter's primary user: Spanish-dominant or Spanish-preferring adults managing everyday U.S. finances; a mix of prior knowledge |
| Excluded | Minors; employees of financial institutions reviewing for their employer; anyone who cannot consent |
| Recruitment | The owner's network and community organizations; no paid advertising (prohibited, `02` section 7) |
| Incentive | Owner decision; any payment is spending and needs approval |
| Distribution | TestFlight (external testing, after Beta App Review) and Google Play closed testing; invitations sent by the owner only |

## 4. Consent and privacy

Each tester receives, in their language, before installing: what DineroQuest is and is not (education, not
advice); what is collected (exactly the approved field set and, if enabled, the approved events and diagnostics);
that bank access is never requested; how to delete the account in the app; and how to leave the beta. The text is
part of the OA-003 review. No session recording, screen capture, or interview recording without separate written
consent. Feedback must not include financial account numbers or other sensitive data; the feedback form says so
before input (`DQ-SCR-023`).

## 5. Scenarios

Testers get a short task list, not a script of where to tap. Scenarios S1–S5 are asked of everyone; S6–S8 are
optional.

| # | Scenario | Validates |
| --- | --- | --- |
| S1 | Install, choose a language, create an account | Unaided entry; trust in what is asked |
| S2 | Complete the first recommended lesson | The core loop without help |
| S3 | Get something wrong on purpose, read why, and finish the lesson | Respectful feedback; Review; completion rule |
| S4 | Come back on another day, without a reminder, and continue | Voluntary return (no notifications exist, by design) |
| S5 | Complete at least three lessons over the beta | Progress; path comprehension; energy pacing |
| S6 | Change the app's language and continue | Bilingual coherence |
| S7 | Sign out and sign back in | Persistence and account control |
| S8 | Send feedback or a support request | The support route |

## 6. Measures — PROPOSED

| Criterion (`01` section 8) | Measure | Source |
| --- | --- | --- |
| Solution | Share of testers who complete a lesson unaided | Completion records |
| Behavioural | Share who return on a later day without a reminder; lessons completed per tester | Completion and attempt records; `DQ-DEC-003` events if enabled |
| Learning | Before/after self-rated understanding per topic; one recall question per completed topic, asked a few days later | End-of-beta questionnaire |
| Trust | "I trust DineroQuest with my information" and "I understood it doesn't need my bank account", 1–5 | Questionnaire |
| Comprehension of the product | Could the tester say what to do next and what energy does? | Questionnaire and owner interviews |
| Hypotheses | Re-asks per completed lesson; attempts abandoned; time at 0 energy before returning | Attempt and energy records |

The questionnaire tool must be approved under OA-003 (a third-party form is a data processor). The metric
definitions go into `METRICS_QUERIES.sql` before the beta, and only use data the privacy policy discloses.

## 7. Success thresholds — PROPOSED, decided before the beta starts

Set before data arrives, so the result is not read to fit: at least 70 percent of testers complete a lesson
unaided; at least 40 percent return on a later day voluntarily; median trust ratings at least 4 of 5; no tester
reports a misunderstanding a reviewer judges material; and no P0 at exit. Missing a threshold is a finding for the
owner, not an automatic verdict.

## 8. Feedback and triage

| Item | Proposal |
| --- | --- |
| Channels | In-app Help and feedback (`DQ-CAP-042`, WP9) and the support mailbox (OA-005) |
| Response | The owner acknowledges within 2 working days |
| Triage | Each report gets a severity under `11_TEST_STRATEGY.md` section 10 within 1 working day; P0 handled the same day |
| Fixes during beta | Only the kinds `02` section 11 permits; every build to testers passes the beta smoke test first |
| Content reports | Any accuracy concern goes to the financial reviewer before a content change |

## 9. Stop and exit

**Stop at once** (pause invitations and builds, notify testers): any P0 — cross-account exposure, progress loss,
duplicate completion, deletion failing or deleting the wrong data, materially misleading financial content, a crash
on a core path — or a privacy incident (`12` section 3). Resume only on the owner's decision after the fix is
verified.

**Exit** after the planned window (PROPOSED: three weeks) or earlier on a stop. The exit report records the
measures against the thresholds, open defects, content findings, and the owner's decision on what follows. Tester
accounts and their data are handled as the privacy policy states.

## 10. Owner decisions in this draft

Cohort size and mix; incentive; questionnaire tool; thresholds; beta length.
