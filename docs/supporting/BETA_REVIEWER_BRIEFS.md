# Reviewer Briefs — Financial Content and Legal/Privacy

**Status:** DRAFT for the owner to adapt and send (`OWNER_ACTIONS.md` OA-003, OA-004, OA-010). Prepared by Claude
Code (`DQ-AI-027`). Sending a brief, engaging a reviewer, and agreeing a fee are the owner's decisions
(`DQ-DEC-022` item 9: no spending without approval). Nothing here has been sent.

Each brief is written to be pasted into an email with the named attachments. Dates follow
`BETA_FAST_TRACK_PLAN.md` sections 1 and 8.

---

## Brief 1 — Financial-content review (OA-004)

**About DineroQuest.** A bilingual (Spanish and English) mobile app that teaches everyday U.S. personal finance in
short lessons of five multiple-choice questions, each with an explanation. It is preparing a small, invitation-only
beta of 15–25 people in January 2027. It is **education, not individualized advice**: it explains terms, processes,
tradeoffs, risks, and options, and must never read as personalized financial, tax, legal, credit, or investment
advice.

**Audience.** Spanish-dominant or Spanish-preferring adults navigating U.S. financial life: often immigrants or
first-generation households, any level of prior knowledge. Some learners may not have a Social Security number.

**What we ask you to review.** Six lessons, 27 questions in total, each in Spanish and English:

| Lesson | Questions | Wanted by |
| --- | --- | --- |
| Budgeting (two new questions; three already in the app) | 5 | **Fri 2026-11-27** |
| Credit | 5 | **Fri 2026-11-27** |
| Banking | 5 | **Fri 2026-11-27** |
| Taxes | 5 | Fri 2026-12-18 |
| Investing | 5 | Fri 2026-12-18 |
| Remittances | 5 | Fri 2026-12-18 |

**Please check, for every question:**

1. **Accuracy** for a U.S. learner as of the review date: figures, limits, deadlines, form names, agency names, and
   legal protections (for example FDIC limits, the remittance-transfer rule's disclosure and 30-minute cancellation,
   ITIN eligibility, 1099-NEC treatment).
2. **One clearly correct answer**, and distractors that are clearly wrong rather than "wrong in some cases".
3. **Variation stated** where an answer depends on state, institution, tax status, or individual circumstances.
4. **No advice**: nothing that tells a learner what *they* should do with their money as though it fit their case.
5. **Giveaways**: the correct option is often the longest or most qualified; flag any question where length or
   hedging reveals the answer.
6. **Spanish and English say the same thing.** (Language quality is reviewed separately by the owner; flag anything
   you notice.)
7. The **"For the reviewer"** note under each lesson lists the points the author was least sure of.

**How to respond.** For each lesson: approve, approve with listed changes, or reject with reasons; your name,
credential, and the date. Edits can be tracked changes in the document or a list by question number. The result is
recorded in the review record (`BETA_LESSON_DRAFTS.md` section 7); **no lesson is shown to beta testers until it
has your dated sign-off and the owner's bilingual review.**

**Attachments.** `BETA_LESSON_DRAFTS.md` (all six lessons, with notes); this brief.

**Ideal reviewer.** U.S. consumer-finance knowledge (for example a CFP, an accredited financial counselor, or an
experienced nonprofit financial educator); fluent Spanish is a strong advantage. Tax questions may warrant someone
with tax-preparation experience (for example a VITA-certified volunteer or an enrolled agent).

---

## Brief 2 — Legal and privacy review (OA-003)

**About DineroQuest.** As above. The beta runs on TestFlight (iOS) and Google Play closed testing, with 15–25
invited adults in the United States, starting the week of 2027-01-11 if the go/no-go on 2027-01-08 passes.

**What we ask you to review.**

1. **Privacy policy and Terms of Use** (drafts to follow; `PRIVACY_POLICY_DRAFT.md` is the starting point). Both
   documents' names are fixed: "Política de privacidad" / "Privacy Policy" and "Términos de uso" / "Terms of Use".
2. **Consent at registration.** The current wording: "Al crear una cuenta, aceptas la Política de privacidad y los
   Términos de uso." / "By creating an account, you agree to the Privacy Policy and Terms of Use." The checkbox
   starts unchecked; acceptance is recorded with the policy version and time. Is this sufficient for the beta?
3. **What is collected** (`07_DATABASE_AND_PRIVACY.md` section 13): account email and password (handled by the
   authentication provider), display name, language, learning progress, answers, XP, and energy. No bank data, no
   Social Security number, no contacts, no location, no advertising identifiers.
4. **Analytics and diagnostics** (`BETA_ANALYTICS_DIAGNOSTICS.md`): nine first-party events (four derived from
   learning records, five emitted), 13-month retention, no separate consent screen (`DQ-DEC-003`), and platform
   crash reports plus an `error_shown` event for diagnostics. All are switched off until your review. Please
   answer the questions in section A5 of that document.
5. **Account deletion and consent records** (`07` section 10.3): when an account is deleted, should the consent
   records be kept with a non-reversible reference (and in what form), or deleted with the account? This decision
   blocks building account deletion.
6. **Store disclosures**: App Store privacy labels and the Google Play data-safety form, worded to match exactly
   what is enabled.
7. **Beta terms**: anything testers must agree to beyond the Terms of Use (for example confidentiality, feedback
   use), and the consent section of `BETA_TEST_PLAN.md`.

**Deliverable.** Written approval or required changes for each item, dated, with your name; the policy texts in
final form for publication. Wanted by **Fri 2026-12-18**, so policies can be published (owner's approval) before the
go/no-go.

**Attachments.** `PRIVACY_POLICY_DRAFT.md`, `BETA_ANALYTICS_DIAGNOSTICS.md`, `07_DATABASE_AND_PRIVACY.md` sections
3, 9, 10, and 13, `BETA_TEST_PLAN.md`, this brief.

**Ideal reviewer.** U.S. consumer privacy and mobile-app store disclosure experience; familiarity with financial
education (not a regulated financial service) is helpful.
