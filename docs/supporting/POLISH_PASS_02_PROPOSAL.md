# Polish Pass 02 — QA reconciliation, prototype-feel analysis, and proposal

**Status:** APPROVED 2026-10-02 (`DQ-DEC-020`) as amended by the owner's decisions in section E; implementation
follows the copy checkpoint in `POLISH_PASS_02_CHECKPOINTS.md`. Prepared by Claude Code (`DQ-AI-021`), 2026-10-02.
**Implemented:** `09f18c8` (`DQ-AI-022`), with one recorded deviation from C4: the explanation opens in the shared
bottom sheet (C2) over the lesson instead of growing the feedback sheet. Growing the fixed footer would, at default
text on a large phone, take the chrome past the `DQ-DEC-010` half-screen rule and move the top bar, chip included,
into the scroll content; the bottom sheet keeps the footer's size and the top bar in place, and meets every
`DQ-DEC-020` requirement (label, hint, expanded state, reveal on activation, focus to the sheet's title, then the
explanation, then its close action, and focus back to the control). Recorded in `10` `DQ-SCR-012`.
**Basis:** owner iPhone QA of `80f8da4` (`DEVICE_QA_CHECKLIST.md` Part 9); owner directions `DQ-DEC-019`.
**Tested baseline:** `80f8da4` (Polish Pass 01 implementation `a350afe`…`9d0c2c0` plus documents).
**Direction carried forward:** `DQ-DEC-012`, `DQ-DEC-017`, `DQ-DEC-018`. Duolingo is a reference for interaction
principles only; no asset, character, illustration, composition, or branding is copied.

**Reference material.** The Google Drive connector worked in this session (`DQ-AI-018` could not authenticate).
Read: the `QA` folder in full (one 11 s screen recording, two screenshots); 12 of the ~90 `Inspiration`
screenshots as a sample. Not read: the 192 MB `Inspiration` screen recording. Everything was viewed in a local
scratch folder; nothing was copied into the repository.

---

## 0. Repository state found at the start of this session

The directive expected `HEAD` = `80f8da4` and a clean tree. The repository differs:

| Item | Found |
| --- | --- |
| Branch | `slice-01/step-1-environment` (as expected); `main` = `origin/main` = `d06058f`, untouched |
| `HEAD` | `58c2707`, three commits after `80f8da4`: `cb15a3e` (an in-flight energy read never replaces a newer reply), `badf9f8` (retire the unused `AnswerResult`, moving its four accessibility assertions onto `FeedbackSheet`), `58c2707` ("energy back" ends when the learner continues). Each carries `Assisted-by: Claude Code`. |
| Pushed | `cb15a3e` and `badf9f8` are on `origin`; `58c2707` is local only (branch ahead by 1) |
| Recorded | None of the three is in `AI_EXECUTION_LOG.md`; the last record is `DQ-AI-020` at `80f8da4` |
| Working tree | Uncommitted, timestamped 2026-10-02 01:15 local: `src/hooks/useEnergy.ts` returned to its `80f8da4` content; `tests/unit/energy-cache.test.ts` and `tests/unit/energy-refilled.test.tsx` deleted; the two `AnswerResult` cases removed from `tests/component/polish-feedback.test.tsx`. `AnswerResult.tsx` stays deleted, so those four accessibility assertions now exist nowhere. Untracked: `DINEROQUEST_MASCOT_BRIEF.md`. |

Who made the working-tree changes is not recorded. Its app code equals `80f8da4` except for the dead `AnswerResult.tsx`,
which is consistent with the owner's statement that QA ran on `80f8da4`. **This session did not change, commit,
stash, or restore any of it** (decision E2).

One QA screenshot (dark, largest text, 5:57 PM) shows "Energy's back! You can continue your lesson." on the path
above a lesson already **Completed**. That is the symptom `58c2707` fixes, which was not in the tested code. This is
consistent with the fix but does not prove it.

---

## A. QA reconciliation

### A.1 Where the Part 9 results are recorded

| Record | What was written (this session) |
| --- | --- |
| `DEVICE_QA_CHECKLIST.md` Part 9 | iPhone column for 9.1–9.14 in the owner's terms; a Part 9 evidence record (section 3.1 fields); the gate C ratings; the status line |
| `DEVICE_QA_CHECKLIST.md`, informal observations | The `Hectortest@test.test` registration message, with what the local state does and does not show |
| `DECISION_LOG.md` `DQ-DEC-019` | The owner's directions from the QA (energy cost, disclosure, review counter, HUD, copy style), as direction only |
| `AI_EXECUTION_LOG.md` `DQ-AI-021` | This session, including the three unrecorded commits |
| `05_FEATURE_LEDGER.md` | **Nothing.** No status changes. A Part 9 pass does not promote any capability: each still needs the full evidence set of `11` section 11. |

### A.2 Gate status after this QA (proposed wording; the gates are the owner's)

| Gate | Status | Basis and scope |
| --- | --- | --- |
| A. Functional correctness | **PASS at `80f8da4`** | `80f8da4` changes documents only over `9d0c2c0`. E2E at `894216e` and `9d0c2c0` (emulator, not device), `jest` 470/470, pgTAP 212/212, `bundle:check` (`DQ-AI-020`). Not rerun. `HEAD` `58c2707` has `jest` 478/478 by its commit message; no E2E has run on it. |
| B. Real-device QA | **PASS for Polish Pass 01, within the recorded scope** | iPhone 13 Pro Max, iOS 26.6.1, local development stack, account `qa-ios-polish@example.test`, Spanish; English, VoiceOver (step 9.12 surfaces only), Reduce Motion, dark + largest text each run separately. The pass carries findings: 9.2 scrim and chip position, 9.4/9.5 change requests, 9.6 counter, 9.14 observation. It covers no Android hardware, no two-account check, and does not certify VoiceOver across the app. |
| C. Experiential QA | **NOT PASSED** | 7, 7, 6, 6, 8 against ≥ 8 on all five; "Still prototype-y, but materially more polished than before." Polish Pass 01 is not experientially complete. |

### A.3 Conflicts with existing language

1. **Evidence-record completeness.** `11` section 3.1 says a record missing a field is not evidence. The owner did not
   state the build identifier. The record says "Not stated by the owner" until confirmed (decision E3).
2. **Commit field.** The owner states `80f8da4`; `git rev-parse HEAD` at that time would have printed `58c2707`. The
   record states both, with the working-tree explanation in section 0.
3. **Who records.** `11` section 3.2 rule 6 forbids an AI recording a verification result; checklist section 6 allows
   "send them to Claude Code to record verbatim". The entries name the owner as recorder and Claude Code as
   transcriber. If the owner wants Claude Code not to transcribe at all, the Part 9 column can be reverted.
4. **Owner directions vs approved records.** `DQ-DEC-019` changes `DQ-DEC-018` D6 (explanation in the body) and the
   D8 energy-cost string. Progressive disclosure also touches canonical text that requires the explanation to be
   seen (section E, E1):

```text
CONFLICT
Documents: 03_USER_FLOWS.md DQ-FLOW-011 "Normal success path" step 7 and "Privacy and accessibility notes";
           05_FEATURE_LEDGER.md DQ-CAP-018 criteria 2 and 5; 10_DESIGN_HANDOFF.md DQ-SCR-012
A says: "The learner reviews the explanation." "Screen-reader focus must move to the result and explanation before
        the continue action." "Every result is accompanied by a useful explanation." "The result and its explanation
        are announced to screen readers." The explanation "follows the options in the scrolling body, which scrolls to
        reveal it."
B says (DQ-DEC-019 (2)): the explanation is not shown by default; it is behind a details control.
Affected: DQ-CAP-018, DQ-FLOW-011, DQ-SCR-012, DQ-STATE-155, DQ-STATE-156, DQ-STATE-186
Blocking: the disclosure change in Polish Pass 02 (everything else can proceed)
Resolution needed from: the owner approving amended wording for 03, 05 (criteria text, not status), and 10
```

`01_PRODUCT_CHARTER.md` ("Wrong answers must lead to explanation and encouragement") is not in conflict: the miss
still shows the correct answer, and the explanation is one tap away.

### A.4 Claims that need correcting

| Claim | Where | Correction |
| --- | --- | --- |
| "iPhone — NOT EXECUTED; no iPhone result is recorded." | `DEVICE_QA_CHECKLIST.md` status | Corrected this session |
| The baseline is `80f8da4` with nothing after it | The directive | Three later commits exist (section 0); `80f8da4` stays the tested baseline |
| The `Inspiration` folder cannot be read; `inspiration/` is empty | `DQ-AI-018`, `DQ-AI-020` | Drive now reads; `inspiration/` is still empty locally. Historical records are not rewritten; `DQ-AI-021` says so |
| "`Hectortest@test.test` appears likely to have already existed" | The directive | Not supported by local state: no such account exists and no auth audit entry names it (section G) |

---

## B. Why it still feels like a prototype, traced to the code

| # | Symptom | Cause in `80f8da4` |
| --- | --- | --- |
| B1 | **Text density** | Each state stacks every message the matching state carries. Question after an answer: header (✕, bar, "Pregunta n de N", chip), prompt, four options, a bordered explanation card under them (`question.tsx` 443–457) that the screen scrolls to (`scrollToEndKey`), then the sheet with heading, "Respuesta correcta: …", "−2 energía", and **Continuar**. Lesson start: title, description, meta line, chip, rule card, and up to two energy cards. The miss heading itself has two sentences ("No es la respuesta correcta. Veamos la idea clave.") and points at an explanation further down. |
| B2 | **Repeated cards** | `StatusMessage` draws every notice (info, offline, error, uncertain) the same way: a raised surface with a 2 pt border, a text marker, and body text (`StatusMessage.tsx`). It holds the lesson rule, all-complete, up to date, updated, resumed, and errors alike. `EnergyEmptyState`, `EnergyRefillBanner`, `ReviewCard`, the explanation card, and `PathLessonRow` are more bordered rectangles. The path at 0 energy shows four in a column (video frames). |
| B3 | **Weak focal hierarchy, left-aligned throughout** | Every surface except completion (`complete.tsx`, the only centred composition) is "heading + paragraph + card + button", left-aligned, in one column, at the same horizontal rhythm. Moments that should stand alone (review start, energy back, out of energy) are cards in the body flow under ordinary chrome, so nothing reads as the one thing to look at. |
| B4 | **Header instability** | The chip has three positions. Path: in a wrapping title row (`learn.tsx` `titleRow`, `flexWrap: 'wrap'`), so it drops under "Tu camino de aprendizaje" in Spanish and sits beside "Your learning path" in English. Lesson start: in the **body**, after the title, description, and meta line (`index.tsx`), so its height depends on content length (screenshot: about 40 % down the screen). Question: top right of the header, centred on the bar-plus-counter column. Moving path → start → question jumps it from the left under the title, to mid-body, to the top right. |
| B5 | **Scrim boundary in the explainer** | `EnergyInfoSheet` uses `<Modal transparent animationType="slide">` and draws the scrim inside the modal (`styles.scrim`). The slide moves the whole modal, scrim included, so the dimmed area starts at a hard edge that rises with the sheet. Confirmed frame by frame in the owner's recording (3.2–4.6 s: the dim begins at about one third and then one twentieth of the screen height before covering it). On dismissal it drops the same way. |
| B6 | **Result-sheet density** | `FeedbackSheet` holds up to five rows (disc + heading, correct answer, note, cost, button) and the explanation sits outside it. The energy cost appears twice: as "−2 energía" in the sheet and as the floating "−2" over the chip (`EnergyChip` `delta`). |
| B7 | **Review looks like a reset** | The header always shows `scr011.progress` from `currentQuestionIndex + 1` (`question.tsx` 200, 220–227), so "Pregunta 1 de 3" follows "Pregunta 3 de 3". The review card is a bordered card in the body under the same lesson header (`ReviewCard`), and the returning question carries a "Repaso" tag above the prompt as well as the counter. The review has no presentation of its own; it is the normal sequence with a tag. |
| B8 | **Development chrome in the evidence** | The blue gear in the screenshots and recording is Expo Go's developer-tools button, not app UI. It is excluded from this analysis but will appear in any Expo Go capture. |

What the reference sample shows about principles (not compositions to copy): feedback is one tinted band with a
mark, two or three words, and one button, with no explanation shown; the lesson header is one row (close, bar,
counter-free) that never changes shape; moments (streak, reward) are centred with one illustration, one number or
line, and one action; option tiles carry the state, not text beside them.

---

## C. Polish Pass 02 — proposed scope

The smallest coherent pass. It is all client-side, with no server, database, route, flow-order, or queue change.
Six reusable pieces, then the screens that use them.

| # | System piece | What changes | Replaces / touches |
| --- | --- | --- | --- |
| C1 | **`AppBar` / HUD slot** in `Screen` | One fixed-height top row on the path, lesson start, and question: leading slot (✕ or nothing), centre slot (progress or nothing), trailing slot always the chip, top-right anchored at the same position on each. It never wraps; at large text it grows in height but keeps the chip at the trailing edge. The title moves below the row. Under `DQ-DEC-010` the row joins the scroll content at the largest sizes, as now. | `learn.tsx` title row; `index.tsx` body chip; `question.tsx` header |
| C2 | **`BottomSheet`** primitive | Modal with no built-in animation; a full-screen scrim that fades in place; the sheet alone translates up. Reduce Motion: no translation, the scrim appears. Same dismissal paths (button, outside tap, Android back) and focus rules as now. | `EnergyInfoSheet` (fixes B5) |
| C3 | **`Disclosure`** ("details") control | A labelled control with an info icon and `accessibilityState.expanded`, 48 pt target, that reveals or hides a body in place. One pattern for every place where secondary prose is moved out of the default view. | New component |
| C4 | **`FeedbackSheet` v2** | Default: disc + short heading; on a miss, the correct answer as the emphasised line; the `Disclosure` ("why") revealing the explanation **inside the sheet**; **Continuar**. Removed: the cost line, the explanation card in the body, and the scroll to it. Expanded at large text, the sheet scrolls within the `DQ-DEC-010` inline chrome. Screen readers (`DQ-DEC-020`): the result, and after a miss the correct answer, are announced once; the explanation is not announced until the control is activated, then follows it in reading order before **Continuar**. | `FeedbackSheet`, `question.tsx` |
| C5 | **Energy change without a separate number** | The chip counts down and pulses as now; the floating "−n"/"+n" is removed. The mistake–cost link is carried by timing (the chip changes just after the error sheet appears, with the existing separate light haptic) and by the explainer sheet's rules. The screen-reader line "Usaste 2 de energía. Te quedan 23." stays: it is the non-visual equivalent of the chip change, not a visible element. | `EnergyChip`, `question.tsx` |
| C6 | **Two notice weights** | `StatusMessage` keeps its bordered form only for states that need attention (error, offline, uncertain, out of energy). Information-tone messages (rule, all complete, up to date, updated, resumed) become a quiet inline line: icon + text, no border, no raised surface. Announcements unchanged. | `StatusMessage` and its callers |

Screens recomposed with those pieces:

| Surface | Proposed composition |
| --- | --- |
| Question (`DQ-SCR-011`) | AppBar (✕, bar, chip); prompt; options; primary action. First pass: "Pregunta n de N" stays under the bar, as now. |
| Review (`DQ-STATE-198`) | **Introduction:** a centred moment that replaces the lesson body: review mark, "Hora de repasar", one short line, **Empezar repaso**. The AppBar keeps ✕ and chip; the progress bar switches to its review tint. **Returning questions:** the counter is replaced by a "Repaso" label in the header (the bar stays, in review tint), and the separate tag above the prompt is removed so review is marked once, consistently. The screen reader still reads "Repasemos esta pregunta" with the prompt (`DQ-CAP-030` criterion 3). No count of remaining reviews is shown, because the client must not compute the queue. |
| Feedback (`DQ-SCR-012`) | C4. |
| Lesson start (`DQ-SCR-010`) | AppBar with the chip; title; one-line description; meta line; the rule as one inline line (C6), still visible before starting (`DQ-CAP-030` criterion 5); **Comenzar lección**. |
| Zero energy and energy back (`DQ-STATE-196`, `197`) | On the lesson start and question: a centred moment (ring as the focal point, one title, one line, one action) instead of a card above the content. On the path, the compact form stays, at one weight. |
| Path (`DQ-SCR-009`) | AppBar with the chip; title; the next lesson row as the focal element; informational notices as quiet lines (C6). |
| Completion (`DQ-SCR-014`) | Already centred; copy tightened only. |

**Copy pass (checkpoint, like `DQ-DEC-018` D8).** Remove every em dash from learner-facing strings (one exists:
English `review.body`). Shorten `scr012.incorrect` (drop "Veamos la idea clave", which pointed at the body),
`review.body`, `energy.emptyBody`, `energy.refilledMessage` (it says "continue your lesson" on a path where the
lesson may be finished), and `scr010.rule`. New strings: the disclosure label (show / hide), the review header
label, and any accessibility hint they need. `energy.cost` is retired. Drafts in both languages go to the owner
before implementation; Spanish written as natural consumer-app Spanish, not translated.

**Also in this pass.**
- **9.14 observation:** try to reproduce the brief clipping by changing the text size while the app is open and
  returning to it (emulator `font_scale` change mid-run; iPhone by the owner). Change code only if it reproduces.
- **Tests change with the specification, never weaker.** Assertions that the explanation is visible in the body
  become "revealed by the details control, and announced"; cost-line assertions are replaced by "no cost element is
  drawn" plus the unchanged announcement test; a component test asserts the scrim's opacity animates while its
  position does not; an E2E assertion compares the chip's bounds on the path, lesson start, and question at default
  text.

**Out of scope.** Character or mascot work (`D9`; the untracked `DINEROQUEST_MASCOT_BRIEF.md` is not used), new
screens or routes, sound, Reanimated, analytics, account management (section F), and any change to what the
server returns.

**Order.** C2 → C1 → C6 → C3/C4/C5 → review → zero/energy-back moments → copy → tests and E2E matrix → device
checklist Part 10 for the owner.

---

## D. Acceptance criteria

**A. Functional correctness (Claude Code)**
1. `npm run check`, `bundle:check`, `supabase test db` (no reset), and the full E2E matrix pass; no assertion is
   weakened, and each changed assertion is listed with its specification reason.
2. The chip's bounds are identical, to the pixel, on the path, lesson start, and question at default text in both
   languages; at the largest text it is at the trailing edge of the top row on all three.
3. No learner-facing string contains an em dash (unit test over the copy tables, both languages).
4. On every feedback state, the explanation is not drawn or announced until the details control is used, is drawn
   in full after, and the control reports its expanded state; the result announcement carries no explanation.
5. No energy-cost element is drawn after an answer; the energy announcement still plays once, after the result.
6. During review, `scr011.progress` is not drawn; the review label is.
7. Contrast, 48 dp targets, no clipping, and no English in Spanish mode, as in Polish Pass 01.

**B. Real-device QA (owner, iPhone; checklist Part 10)**
8. The explainer sheet enters and leaves with no visible scrim edge; the dim fades over the whole screen.
9. The chip does not move when going path → lesson start → question → feedback → review.
10. VoiceOver: the result (and after a miss the correct answer) is announced once and the explanation is not; the
    details control is read with its label and state, and after activation the explanation is next in reading
    order; the review label is read; nothing is announced twice.
11. Reduce Motion, both languages, and dark + largest text on the new compositions.

**C. Experiential QA (owner).** The five ratings, each ≥ 8: energy visibility and readability; energy-loss
immediacy and clarity; wrong-answer feedback; re-queue transition; zero-energy experience (8 now; it must not fall).

**"Prototype-y" — a structured judgement, not a metric.** It stays the owner's judgement, but recorded the same way
each time so passes can be compared:
- An overall polish rating, 1–10, in the owner's words, alongside "prototype-y? yes / borderline / no".
- An eight-state walk (question, wrong feedback, right feedback, review start, returning question, zero energy,
  path, completion). For each: "what is the one thing this screen wants me to look at?" and "product,
  borderline, or prototype?", with one line of why. Target: no state called "prototype".
- Supporting, objective proxies, reported but never treated as the verdict: words visible by default in each of the
  eight states; bordered containers per screen other than options; chip position across states (criterion 2).
  Polish Pass 01 values are captured first as the baseline.

---

## E. Decisions needed from the owner

**Decided 2026-10-02 (`DQ-DEC-020`):** E1 approved with one change: the hidden explanation is **not** announced
automatically (criterion 5 amended accordingly; `03`, `05`, `10` amended). E2: keep the three commits; the unknown
state was preserved (branch `backup/pre-reconcile-wt-58c2707`, patch in `backups/`), the files restored, the lost
assertion restored, and the suites run. E3: "Expo Go development session via Metro; no EAS build". E4: authorized
after reconciliation, with the copy checkpoint first. The table below is the original request, kept for the record.

| # | Decision | Recommendation |
| --- | --- | --- |
| E1 | Approve the amended wording for the disclosure conflict (A.3): `03` `DQ-FLOW-011` step 7 → "The explanation is available from the result on request."; the accessibility note → "Screen-reader focus moves to the result; the result, the correct answer, and the explanation are announced once."; `05` `DQ-CAP-018` criterion 2 → "Every result offers a useful explanation in the learner's language, available from the result, not merely a verdict." (criterion 5 unchanged); `10` `DQ-SCR-012` to describe C4 | Approve. Announcing the explanation keeps criterion 5 and the VoiceOver behaviour that passed 9.12. |
| E2 | The working tree and the three post-baseline commits (section 0) | Restore the four files to `HEAD` (keeping `cb15a3e`, `badf9f8`, `58c2707`, which fix real defects, the last one visible in your 5:57 PM screenshot), push `58c2707` with this session's documents, and fold all three into Polish Pass 02's gates A and B. The alternative is reverting them. I have not touched either. |
| E3 | Confirm the build identifier for the Part 9 evidence record | If it was Expo Go + Metro dev server with no EAS profile, say so and the record is complete |
| E4 | Authorize Polish Pass 02 as scoped in section C, with a copy checkpoint before the copy lands | Approve; I return the copy drafts first, as for D8 |

Not asked, because existing rules settle them: scrim behaviour (C2: standard modal practice; `DQ-STATE-190`);
whether the energy announcement stays (accessibility equivalence; `DQ-CAP-035`); how review is marked for screen
readers (`DQ-CAP-030` criterion 3); notice weights (C6 keeps every role and announcement); reproducing the 9.14
observation before changing anything (`13` section 7).

---

## F. Account management — scope and status (separate from Polish Pass 02)

Every capability below is already in `02_MVP_SCOPE.md`; none is `BLOCKED` or `DEFERRED`. All are outside the
Slice 01 boundary in `DQ-DEC-006`, which excludes "sign-out surface, profile surface". Bringing any of them in is a
decision to widen the slice, not a scope change under `02` section 12. No ledger status changes.

| Area | Capability (class) | Specified | Slice 01 | Implemented |
| --- | --- | --- | --- | --- |
| Sign out | `DQ-CAP-006` (CORE MVP, P0) | `DQ-FLOW-007`; `DQ-SCR-022` (ACTIVE) | Excluded (`DQ-DEC-006`; two-account QA uses two devices) | Service only: `signOut` in `src/services/session.ts` and `AuthSessionProvider`; **no control calls it** |
| Profile: display name and language | `DQ-CAP-008` (BETA REQUIRED) | `DQ-FLOW-016`; `DQ-SCR-017`, `018` | Excluded | No. The name is set once at registration (`create_own_profile`) |
| Language change after registration | `DQ-CAP-001` (CORE MVP) via `DQ-SCR-018` | Switcher on `DQ-SCR-002`, `003`, `018` | Chosen at onboarding and registration; adopted at sign-in | Before sign-up only. **No in-app way to change it afterwards** |
| Password recovery | `DQ-CAP-007` (BETA REQUIRED) | `DQ-FLOW-006`; `DQ-SCR-007`, `008` | Excluded | No |
| Account deletion | `DQ-CAP-009` (BETA REQUIRED, P0); external route `DQ-CAP-043` (LAUNCH REQUIRED) | `DQ-FLOW-018`; `DQ-SCR-019`, `021` | Excluded | No |
| Policy, privacy, terms, support access | `DQ-CAP-010` (BETA REQUIRED) | `DQ-FLOW-017`; `DQ-SCR-019`, `020` | Partly: at the point of consent | Registration form only: a link when a policy URL is configured, otherwise `DQ-STATE-145`. Policies are `DRAFT v0.1 — INTERNAL DEVELOPMENT ONLY` placeholders; no URL is set locally |
| Consent version record | `DQ-CAP-011` (BETA REQUIRED) | `DQ-FLOW-004` | In the Slice 01 set | Yes (`policy_acceptances` at registration) |
| Support and beta feedback | `DQ-CAP-042` (BETA REQUIRED) | `DQ-FLOW-019`; `DQ-SCR-023` | Excluded | No |
| Settings surface | `DQ-SCR-019` (holds 009, 010, 043) | ACTIVE in `04` | Excluded | No |

**Unresolved:** only sequencing. The gap is real (no sign-out, no language change, no deletion, no settings), but it
is the expected Slice 01 boundary. Sign-out is CORE MVP and deletion is a beta P0 and a store requirement. Whether
these form the next vertical slice is the owner's call; this pass does not add them.

---

## G. Registration anomaly (`Hectortest@test.test`)

Recorded in `DEVICE_QA_CHECKLIST.md` (informal observations). The authoritative state shows:

- **"Todavía no podemos abrir este documento…" is unrelated.** `register.tsx` draws `DQ-STATE-145` on every
  registration form while neither policy URL is configured. It appeared for the account that succeeded too.
- **The account did not and does not exist.** No `auth.users` row matches the email in any case, and no
  `auth.audit_log_entries` row names it. An existing email would in any case produce the duplicate-email field error,
  not `DQ-STATE-072`.
- **The local stack restarted shortly before QA.** Its containers started at 21:59:40 UTC; auth crashed once on start
  (a migration race) and served from 21:59:44. Since then, the gateway and auth logs hold one sign-up (the QA
  account, 22:08:46, 200) and nothing for this email. Earlier logs were not retained.

A sign-up sent while the PC's API was down or restarting would give a transport failure, which `DQ-DEC-011` reports
as an unknown outcome (`DQ-STATE-072`), with the follow-up check also failing. That matches what was seen but is not
established without the attempt time. **No defect is shown; no registration change is proposed.**
