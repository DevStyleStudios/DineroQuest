# Polish Pass 03 — focused lesson-loop polish after Part 10

**Status:** APPROVED 2026-10-05 (`DQ-DEC-021`) as amended by the owner's decisions: D1, D2 (no numeric count;
question order, wording, scoring, and answer order unchanged), D4 (lesson loop only), D5, D6 approved; **D3
modified**: the visible correct-answer line is removed at all text sizes, the correct option is brought into view or
stays discoverable at the largest size, and VoiceOver still announces the correct answer. Where this document says
otherwise, `DQ-DEC-021` governs. Implementation waits for the copy checkpoint (`POLISH_PASS_03_CHECKPOINTS.md`).
Prepared by Claude Code (`DQ-AI-023`), 2026-10-05.
**Implemented:** `19997e2`, documents `1a7faa9` (`DQ-AI-024`). Deviations from section C are recorded in
`AI_EXECUTION_LOG.md` `DQ-AI-024`: the reduced-motion hook now seeds new instances from the last known answer; the
reveal rule applies to every result; the correct-option treatment also marks a chosen correct answer; the lesson body
does not fade out before the review introduction, the completion screen has no bar to pulse, and the energy-back bolt
pops rather than fills. Gates B and C are the owner's (checklist Part 11).
**Basis:** the owner's Part 10 iPhone QA of `721f76a` and the 10.13R recheck at `cda0331`
(`DEVICE_QA_CHECKLIST.md` Part 10, findings T1–T3).
**Direction carried forward:** `DQ-DEC-012`, `DQ-DEC-017`, `DQ-DEC-018`, `DQ-DEC-019`, `DQ-DEC-020`. Duolingo is a
reference for interaction principles only; no asset, character, illustration, composition, or branding is copied.
**Excluded by the owner:** the broader path/home redesign (T2-2, T1-5) and account management/sign-out.

---

## A. Where Part 10 left things

| | Status |
| --- | --- |
| 10.1–10.12 | pass |
| 10.13 | fail at `721f76a`; fixed in `cda0331`; recheck 10.13R **pass** (2026-10-05) |
| 10.14 | pass with limited confidence (the owner's "PASS (assumed)") |
| Gate A | PASS based on the full matrix at `09f18c8` plus scoped regression verification for subsequent copy (`721f76a`) and Reduce Motion (`cda0331`) changes |
| Gate B | PASS for Polish Pass 02 on the iPhone, with 10.14 at limited confidence |
| Gate C | All five ratings ≥ 8 (8, 10, 8, 8, 8). Overall owner assessment **Borderline**, so "no longer reasonably described as prototype-y" (`DQ-DEC-017`) is **not** treated as satisfied |

## B. Unresolved findings, grouped

| Group | # | Finding | In this pass |
| --- | --- | --- | --- |
| Defect | T1-1 | **Progress bar too tall — confirmed.** Measured on the emulator tour screenshots (`09-question`, baseline Spanish): about 24 dp tall at Polish Pass 01 (`f3e0c5b`), **48 dp** at Polish Pass 02 (`09f18c8`); the token is 16 dp (`lessonSize.progressHeight`). Probable cause: the track's `flexGrow: 1` lets it fill its parent's height, and since Polish Pass 02 the parent is the 48 dp `AppBar` row. Not yet confirmed by a fix | P3-1 |
| Defect | T1-4 | Descenders (q, j, g, p) clipped in the registration email field (Drive `QA/IMG_4507.PNG`). Probable cause, a hypothesis to test first: `lineHeight: 24` on a single-line iOS `TextInput` (`TextField.tsx`), a known source of vertical clipping on iOS | P3-2 |
| Polish | T1-2 | "¿Por qué?" sits directly under the heading; move it toward the right of the feedback composition | P3-3 |
| Polish | T1-3 | "Respuesta correcta: …" repeats the option already marked ✓ | P3-3 |
| Polish | T2-1 | Motion at four state changes: correct answer, energy refill, entering Review, lesson completion. Restrained; Reduce Motion kept | P3-4 |
| Polish | T3-2 | The returning review question still feels somewhat like a loop backward, though improved | P3-5 |
| Polish | T2-3 | The zero-energy state is still wordy | P3-6 |
| Verification | 10.14 | Pass with limited confidence; to be run in full on the new compositions | P3-7 |
| Larger redesign | T2-2, T1-5 | The path/home surface (rated prototype; the header feels empty); a possible top status and utility area (inspiration note, tranche 1) | **No** — separate proposal |
| Product gap | — | Account management and sign-out (`POLISH_PASS_02_PROPOSAL.md` section F) | **No** |
| Product question | — | When the mascot is integrated | **No** (`DINEROQUEST_MASCOT_BRIEF.md` is not used) |

## C. Proposed scope

All client-side. No server, database, RPC, route, flow-order, or queue change; no change to what is asked, its
options, their order, or how an answer is scored.

**P3-1 Progress bar height (defect).** Reproduce at `cda0331` by measuring the bar in a tour screenshot. Then make
the track take its height only from `lessonSize.progressHeight` (no growth along the cross axis) and measure again.
Change the token only if the owner, seeing the corrected 16 dp bar, wants a different height.

**P3-2 Email field descenders (defect).** Reproduce first. The emulator may not show it, because the hypothesis is
iOS-specific; the owner's screenshot is the evidence. Fix in `TextField`, so the password field gets the same fix,
keeping the 48 dp target. Confirmed on the iPhone only (gate B).

**P3-3 Feedback composition (T1-2, T1-3).**
- "¿Por qué?" moves to the trailing side of the heading row, as a compact control with the info icon. It keeps a
  48 pt target, its label, hint, and expanded state. Reading order stays: result, correct answer, "Why?",
  Continue.
- The visible "Respuesta correcta: …" line is removed (scope set by decision D3). The correct option keeps its ✓,
  success border, and accessible name "Respuesta correcta" (`DQ-DEC-013`). Colour is never the only signal
  (`DQ-STATE-191`). The spoken result keeps "No es correcto. Respuesta correcta: …" (owner decision of 2026-10-03).

**P3-4 Motion at four state changes (T2-1).** One primary motion per state change, from tokens, built with React
Native `Animated` (Reanimated stays out, as accepted in `DQ-AI-020`). Every motion has a Reduce Motion equivalent
that shows the end state at once, keeping the existing haptic. Nothing waits for a motion: actions are live
immediately (`DQ-STATE-190`).

| State change | Proposed motion (motion allowed) | Reduce Motion |
| --- | --- | --- |
| Correct answer | The chosen option settles (a short scale to about 1.03 and back) as the green sheet rises. The praise mark pops (existing `resultPop`). The progress fill advances with a brief highlight sweep along the bar | End state at once; success haptic as now |
| Energy refill | The "energy back" banner enters with a short rise and fade. Its bolt fills, and the chip counts up from the old to the new server value with the existing refill pulse (`energyRefill`) | Banner and number shown at once; refill haptic as now |
| Entering Review | The lesson body fades out. The review mark draws in (existing `mark`), then the title and line rise. The first returning question then enters with the review framing in place (P3-5) | Introduction and question shown at once |
| Lesson completion | The bar fills to the end and pulses once. The completion mark draws, followed by a short, code-drawn celebration around it (simple shapes in brand tokens, not a character; decision D5). Then the title and the one action | All shown at once; success haptic as now |

New tokens: `motion.optionSettle`, `motion.progressSweep`, `motion.bannerEnter`, `motion.celebrate`. Each is
600 ms or less; `09_DESIGN_SYSTEM.md` section 5.1 gains them on approval.

**P3-5 Review that reads as Review (T3-2), without changing what is asked.** The analysis the owner asked for
found that, today, Review is set apart only by the introduction, the header label, and the bar's tint. The question
body, its options, and its feedback are identical to the first pass, which is the likeliest reason it reads as a
loop. Proposed, strongest first:
1. **Review-specific feedback.** Answering a returning question correctly gets its own result: a recovery line
   ("¡Ahora sí!"-style; wording at the copy checkpoint) and the review mark beside the success mark. Correctness
   stays green; blue marks the mode only. This acknowledges the repair, which is what makes it feel like progress
   rather than repetition.
2. **Review-mode question shell.** A light review-tinted band behind the prompt, carrying the review mark and a
   short line such as "La fallaste antes" (wording at the checkpoint). Options, check button, and correctness
   colours are unchanged.
3. **Progress treatment.** The bar in review shows what remains as the review segment (as now) and marks each
   recovered question's share with a brief fill in the review tint. Whether to show a count is decision D2.
4. **Distinct transition** into each returning question (P3-4, "Entering Review").

Screen readers keep "Repasemos esta pregunta" with the prompt (`DQ-CAP-030` criterion 3) and the "Questions to
review" header.

**Not proposed: shuffling options or rewording questions.** Both change how a question is presented or what it
says; P3-5 is meant to reach the same goal without that. If, after P3-5, the owner still finds Review reads as a
loop, option-order shuffling would come back as a separate written decision. It is presentation-only on the
client, but it touches content semantics and the `DQ-DEC-013` correct-option marking. Rewording is not recommended
for Slice 01: every variant would need bilingual authoring and content review.

**P3-6 Zero energy, shorter (T2-3).** The blocking state keeps the ring, a title, the minutes to the next unit,
and "Volver a mi camino". The rate ("1 every 30 minutes") and "your progress is saved" move to the energy explainer
the chip already opens. This needs decision D1, because `DQ-STATE-196` currently requires the state itself to say
the rate. Kept: no urgency, no shaming, no countdown elsewhere.

**P3-7 Copy checkpoint and device run.** New and changed strings in Spanish and English go to the owner before
implementation, as for D8 and Polish Pass 02: review recovery line, review band line, zero-energy title and line if
changed, celebration label if any, any new hint. Spanish is written natively; no em dash. Then a device checklist
Part 11, which includes the full 10.14 conditions on the new compositions to retire its limited confidence.

**Order.** P3-1 and P3-2 (defects) → P3-3 → copy checkpoint → P3-5 → P3-6 → P3-4 (motion last, on settled
compositions) → tests and the full E2E matrix → Part 11 for the owner.

## D. Acceptance criteria

**A. Functional correctness (Claude Code)**
1. `npm run check`, `bundle:check`, and `supabase test db` (no reset) pass; `git diff` over `supabase/` is empty.
   The full E2E matrix passes in all six conditions; no assertion is weakened, and each changed assertion names its
   specification reason.
2. P3-1: in the tour screenshots the progress bar measures 16 dp ± 1 (plus its border) on the question screen in
   every condition, in first pass and review.
3. P3-3: on incorrect feedback, the "Why?" control is in the heading row and is at least 48 dp. The visible
   correct-answer line is absent where D3 says so. The correct option has the ✓ glyph and the accessible name
   "Respuesta correcta" / "Correct answer". The spoken result is unchanged. At the largest text, the correct answer
   is readable without scrolling while the feedback is shown (E2E, largest and dark + largest).
4. P3-4: each new motion uses a token of 600 ms or less. With motion allowed, a component test observes it. Under
   Reduce Motion no timing is started, including when Reduce Motion is turned on mid-session (the `cda0331`
   pattern, with the real hook). The primary action can be pressed before any motion ends.
5. P3-5: on a returning question, the review band, mark, and line are drawn and the first-pass counter is not. A
   correct answer in review shows the recovery line and review mark, and correctness is still green. Options and
   their order are identical to the first pass (asserted). Nothing in the client computes the queue, unless D2
   chooses otherwise.
6. P3-6: the zero-energy state draws no more than the title, one line with the minutes, and the action. The energy
   explainer states the rate and that progress is saved. Starting, resuming, and submitting stay blocked at 0.
7. Contrast for every new tint and line: 4.5:1 for text, 3:1 for boundaries, light and dark (contrast tests). No
   em dash. No English in Spanish mode. 48 dp targets. No clipping finding.

**B. Real-device QA (owner, iPhone; checklist Part 11)**
8. T1-4: the email and password fields show q, j, g, p, y in full at midpoint and largest text.
9. The progress bar looks like a slim bar again, in first pass and in review.
10. Each of the four motions, with Reduce Motion off and then on (turned on mid-session, as in 10.13R): restrained,
    nothing waits, and nothing is lost under Reduce Motion.
11. VoiceOver on incorrect feedback: the result and correct answer once; "Why?" next in reading order with its
    state; the explanation not read until opened.
12. English parity, and dark + largest text across the changed states, run in full. This retires 10.14's limited
    confidence.

**C. Experiential QA (owner)**
13. The five ratings stay ≥ 8; none falls.
14. Eight-state walk, scored on the lesson-loop states (scope by D4): right-answer feedback, review start, returning
    question, zero energy, and completion each rated **product**, and wrong-answer feedback at least as good as now.
    The returning-question question is answered "intentionally like Review".
15. Overall: the owner's "prototype-y? yes / borderline / no" for the lesson loop is **no**. If it is still
    borderline, the pass returns to work (`11` section 11.2).

## E. Owner decisions genuinely required before implementation

| # | Decision | Why it cannot be settled by an existing rule | Recommendation |
| --- | --- | --- | --- |
| D1 | Amend `04_SCREEN_STATE_MATRIX.md` `DQ-STATE-196` so the blocking state communicates "energy is out, it refills on its own, and the minutes to the next unit". The rate (1 every 30 minutes) and "progress is saved" would live in the energy explainer | `DQ-STATE-196` requires the state itself to say the rate; T2-3 asks for it to move | Approve. "Tu energía se está recargando" already says it refills on its own; the explainer is one tap away on the chip |
| D2 | Review progress: (a) no count, the bar's review treatment only; (b) a count derived on the client as total minus correct; (c) a count returned by the server | (b) contradicts the Polish Pass 02 record ("no count of remaining reviews is shown, because the client must not compute the queue"). (c) is an RPC change, outside a polish pass | (a). Revisit (c) only if P3-5 is not enough |
| D3 | Scope of removing "Respuesta correcta: …": at every text size, or only where the marked option is reliably in view (default sizes), keeping it at the `DQ-DEC-010` largest sizes where the option can scroll out of view | The owner's preference meets an accessibility constraint that existing rules do not resolve for this layout | Remove at default sizes; keep it at the largest sizes |
| D4 | Gate C scope for this pass: judge "prototype-y" on the lesson-loop states only, with the path tracked under the separate redesign | The path is excluded from this pass but would weigh on an overall judgement | Approve. Lesson loop only, with the path recorded as out of scope |
| D5 | A completion celebration drawn in code (simple shapes in brand tokens), registered in the Asset Registry as a placeholder; no character or mascot | `09` section 6 requires a registry record for visual assets; the mascot's timing is an open owner question | Approve, as a placeholder that a later mascot decision can replace |
| D6 | Authorize Polish Pass 03 as scoped in section C, with the copy checkpoint before copy lands | Required by the A/B/C model and the `CLAUDE.md` task authorization | Approve |

Not asked, because existing rules settle them: Reduce Motion equivalents and nothing waiting on motion
(`DQ-STATE-190`); the correct option's non-colour marking and accessible name (`DQ-STATE-191`, `DQ-DEC-013`); the
spoken result after a miss (owner, 2026-10-03); how review is read to screen readers (`DQ-CAP-030` criterion 3);
fixing the two defects (they break approved specifications).

## F. Out of scope

The path/home redesign and any top status or utility area. Account management and sign-out. Mascot or character
work. Sound. Reanimated. Option shuffling or rewording (see P3-5). New screens or routes. Any server, database, or
RPC change. Analytics. Anything in `main`.
