# Interaction & Visual Polish Pass 01 — gap analysis and proposal

**Status:** APPROVED 2026-10-01 (`DQ-DEC-018`), with checkpoints for D2 (tokens) and D8 (copy) in `POLISH_PASS_01_CHECKPOINTS.md`; implementation begins after those are signed off. Prepared by Claude Code
(`DQ-AI-018`), 2026-10-01. **Baseline:** `9b1b79e`, preserved as branch `backup/pre-polish-01-9b1b79e` and tag
`pre-polish-01-9b1b79e`. **Direction:** `DQ-DEC-017`. Duolingo is a reference for interaction principles and
quality only; no Duolingo asset, character, shape, animation, or branding is copied.

**Reference material.** The owner's Google Drive folder `Inspiration` (screenshots and a screen recording) could
not be opened: the Drive connector in this session fails to authenticate. Everything below is from the code, the
governing documents, and the owner's ratings. Section 6 asks for the material another way.

## 1. Owner real-device QA (2026-10-01, iPhone, `9b1b79e`)

| Dimension | Rating | Target |
| --- | --- | --- |
| Energy visibility and readability | 3/10 | ≥ 8 |
| Immediacy and clarity of losing energy | 3/10 | ≥ 8 |
| Wrong-answer feedback timing (needs haptics and stronger visuals) | 7/10 | ≥ 8 |
| Transition to a re-queued question | 5/10 | ≥ 8 |
| Zero-energy behaviour (works; needs much better treatment) | 6/10 | ≥ 8 |
| Countdown freshness | PASS | keep |
| Background → foreground refresh | PASS | keep |
| Overall polish | "strongly prototype-like" | no longer reasonably "prototype-y" |

## 2. Gap analysis — why each rating is low, traced to the code

| # | Owner finding | Cause in `9b1b79e` |
| --- | --- | --- |
| G1 | Energy hard to see (3) | `EnergyMeter` is a 14 pt `label` in secondary grey, a text glyph (⚡︎, which iOS may still draw as an emoji) and a bare number, no container, sitting at the right end of a crowded header after the ✕, bar, and counter. Nothing distinguishes it from metadata. |
| G2 | Losing energy not felt (3) | The number is replaced silently when the reply arrives (`seedEnergy` → re-render). No delta, no motion, no haptic, and the cost is never connected to the answer that caused it. The feedback panel says nothing about energy. |
| G3 | Wrong answer needs haptics and stronger visuals (7) | Haptics exist (`answerResultHaptic`: Success / **Warning**), but Warning is the gentlest iOS pattern and may be missed. Visually the panel is a white card with a 2 px coloured border and a text ✓/✗; the screen behind does not change state. The correct answer is shown only as a border on an option above, often scrolled out of view, and the explanation is in the body, away from the panel. |
| G4 | Re-queue feels like a repeat or a glitch (5) | A returning question uses the same 200 ms entrance as any question. The only signal is a 14 pt grey "Repasemos esta pregunta" above the prompt. Nothing marks the end of the first pass, and the progress bar does not move, so the learner sees "Pregunta 1 de 3" again after "3 de 3". |
| G5 | Zero energy feels like an error or disabled screen (6) | `EnergyNotice` is a grey-bordered card in the body; the main action becomes a grey disabled button with a reason. The state has no identity, no visual of time passing, and no positive refill moment beyond a plain text card. |
| G6 | Prototype feel overall | Flat buttons (fill + border, no depth or press travel); options are white rows with a 1 px border; all marks are text glyphs; the progress bar is a plain 12 px green track; type sits mostly at 14–16 pt; result, selection, disabled and completed states differ by border only; motion is a single 200 ms fade/slide reused everywhere; no personality layer exists. |

What already works and must be kept: the server-authoritative energy and queue, the countdown from the server
clock, foreground refresh, non-colour meaning, focus order, single announcements, reduced-motion handling,
`DQ-DEC-010` large-text reflow, and every E2E and pgTAP assertion.

## 3. Upgrade versus replace

| Piece | Decision | Why |
| --- | --- | --- |
| `tokens.ts` palette | **Extend** | Add semantic feedback surfaces and strong fills, an energy accent and its low/empty states, button depth, and motion tokens. No existing value changes. Needs `09` v0.7 approval (`09` §7). |
| `Button` | **Upgrade** | Add depth (a darker base edge that the face travels into when pressed), result-toned variants for **Continuar**, and a clearer disabled treatment. API unchanged. |
| `ChoiceRow` | **Upgrade** | Five visually distinct states — idle, selected, locked, correct, incorrect — by fill, border weight, icon badge, and press depth, not border colour alone. |
| `ProgressBar` | **Upgrade** | Taller, with an animated fill and a distinct review segment while missed questions are re-asked. |
| `EnergyMeter` | **Replace** with `EnergyChip` | A real component: icon badge, bold number, pill container, and the states normal, spending (animated delta), low, empty, and refilled. |
| `EnergyNotice` | **Replace** with `EnergyEmptyState` and `EnergyRefillBanner` | Zero is a designed product state with a refill ring showing time to the next unit; refill is a positive moment, not a text card. |
| `AnswerResult` + footer panel | **Replace** with `FeedbackSheet` | A tinted full-width sheet with an icon badge, heading, correct-answer line on a miss, energy cost, and the result-toned **Continuar** inside it. |
| `IconButton`, text glyphs ✓ ✗ ✕ ⚡ | **Replace** with a small icon set | Drawn as vectors, sized and coloured by token; needs `react-native-svg` (section 6, D3). |
| `haptics.ts` | **Upgrade** into the signature module | One table of event → haptic, motion, announcement (section 4). |
| `useEnterMotion` | **Keep**, add presets | The same mechanism, with named presets instead of one shared timing. |
| Screens | **Recompose** | `question.tsx`, lesson start, path, completion use the new components; no flow, route, or server change. |

## 4. Proposed system

### 4.1 Feedback signatures — one table, one module

Every learner-facing event is defined once in `src/lib/feedbackSignatures.ts` and played through one hook. A screen
asks for an event; it never picks its own haptic or timing.

| Event | Visual | Motion (allowed) | Reduced motion | Haptic (supplement only) | Screen reader |
| --- | --- | --- | --- | --- | --- |
| Answer selected | Selected fill + badge | 120 ms press settle | none | light impact | "Seleccionada" (existing state) |
| Correct | Success sheet, ✓ badge, option filled | sheet rises 220 ms; badge pops 180 ms | sheet shown | Success | result + explanation, once (existing) |
| Incorrect | Error sheet, ✕ badge, chosen option error-filled, correct option success-filled | sheet rises 220 ms; chosen option nudges 3× in 240 ms | sheet shown | **Error** (D5) | result + correct answer + explanation, once |
| Energy spent | Chip shows −1 / −2, number counts down | delta floats from sheet to chip 400 ms; chip pulses | delta shown, no travel | light impact (after the result haptic) | "Energía: 22 de 25", once, after the result |
| Low energy (≤ threshold, D4) | Chip turns to the low token with a label | one 600 ms pulse on entering the state | static | Warning, once per crossing | "Te queda poca energía" (new copy) |
| Energy reaches 0 | `EnergyEmptyState` replaces the lesson body | chip drains, state fades in 300 ms | shown | Warning | title + body, once (existing) |
| Energy refilled | Chip glows, +1, banner | +1 rises into the chip 400 ms | shown | Success | "Ya tienes energía" (existing) |
| Missed questions return | Review transition card, then the question with a review badge | card in 250 ms, holds until the learner continues | card shown | soft impact | review copy, once per review phase |
| Lesson complete | Completion surface with the personality mark | mark draws in 600 ms | shown | Success (existing) | existing announcement |

Rules: no event uses motion, colour, or haptic as its only signal; nothing blocks a control behind an animation
(`DQ-STATE-190`); every haptic respects the OS setting; sound is out of this pass (OA-006/OA-007).

### 4.2 Energy

- **Placement:** the chip moves to the top right of the lesson header and the path header, separate from the
  progress group, at ≥ 18 pt bold with an icon badge, inside a 48 pt target that opens a short explainer sheet
  (how energy works, time to next unit) — D7.
- **Spending:** the cost appears in the feedback sheet ("−2 energía" on a miss) and travels to the chip, which
  counts down. The server's number is still the only number shown; the animation runs from the previous server
  value to the new one.
- **Low:** below the threshold (D4) the chip changes colour and gains a word, before zero is a surprise.
- **Zero:** a designed state — refill ring (time to the next unit, from the server's `next_refill_at`), a calm
  title and body, the personality mark at rest, and one primary action "Volver a mi camino". No disabled button
  is the focal point. The countdown behaviour that passed QA is reused as is.
- **Refill:** the ring completes, the chip gains +1, and the banner offers "Continuar" at once.

### 4.3 Answer feedback

A `FeedbackSheet` anchored to the bottom, full width, tinted (success or error surface), holding: icon badge,
heading, on a miss the line "Respuesta correcta: [option]", the energy cost, and **Continuar** in the matching
tone. The explanation stays in the body and is scrolled to (current behaviour), because explanations run to
several sentences and `DQ-DEC-010` moves the chrome inline at large text. A short "key idea" inside the sheet
would need a new content field and content review (D6). The options behind the sheet show the outcome
by fill and badge: chosen-wrong in error, correct in success, others dimmed but legible.

### 4.4 Re-queue choreography

When the server's `next` item moves from the first pass to a returning question (round > 1 after a round-1
item), the lesson shows a **review transition** before it: a card in the lesson body — "Repasemos lo que
fallaste" with the number of questions to review (D8 copy) — and a "Continuar" control. Returning questions
then carry a review badge in the header, and the progress bar shows a review segment, so "Pregunta 1 de 3"
after "3 de 3" reads as intended. All of this is derived from the server's `next.round`; no queue terms are
shown.

### 4.5 Lesson shell

Header: ✕ (vector) left, progress bar centre (16 pt tall, review segment), energy chip right; the
"Pregunta n de N" caption moves under the bar at 14 pt. Prompt at `h2` 22 pt bold with more space above
options. Options 56 pt minimum, `radius.lg`, press depth. **Revisar respuesta** full width with depth;
disabled is a flat tinted surface without depth, plus the existing visible reason. Spacing reviewed against the
4-pt scale; Spanish and English checked at default and largest text in both appearances.

### 4.6 DineroQuest personality — a native feedback mark, not a character (proposal)

A small set of original, geometric **feedback marks** in the brand palette — not a mascot. For example, a
coin-like disc that settles and shows a ✓ on a correct answer, turns to show the idea on a miss, sleeps (calm, not
sad) at zero energy, and fills on refill and completion. It is drawn as vectors with token colours, animated with
the same presets, hidden from screen readers, and never the only signal. It fits `09` §6 ("simple DQ monogram,
emerald field, mustard accent, flat vector geometry; no dollar-sign mascot, no imitation of another learning
product") and needs Asset Registry records. A character mascot is a separate, larger decision (D9).

### 4.7 Implementation shape and order

One controlled batch, in this order, each step independently testable:

1. Tokens (`09` v0.7) and the signature module with unit tests.
2. Icon set and `Button`, `ChoiceRow`, `ProgressBar` upgrades.
3. `EnergyChip`, then `EnergyEmptyState` and `EnergyRefillBanner`.
4. `FeedbackSheet` and the energy-spent choreography.
5. Review transition.
6. Shell recomposition of question, start, path, completion.
7. Personality marks (after D9/D10).

No server, schema, route, flow, or queue change is needed. Every existing test ID is kept or mapped, so the E2E
flows keep their meaning.

## 5. Acceptance criteria

The pass is complete only when all three hold (`DQ-DEC-017` completion standard):

**A. Functional correctness**
1. `npm run check`, `bundle:check`, `supabase test db`, and the full E2E matrix pass with no assertion weakened.
2. Unit tests cover every signature in 4.1 (haptic type, reduced-motion fallback, one announcement) and the
   energy animation's start and end values are the server's previous and new values.
3. Contrast tests extend to every new token pair; all text ≥ 4.5:1, control boundaries and icons ≥ 3:1, in both
   appearances.
4. Hierarchy checks in the E2E tour: no target under 48 dp, no unlabelled control, no clipping, no English in
   Spanish mode, at default and largest text, light and dark.

**B. Real-device QA (owner, iPhone)**
5. Every listed event produces its haptic with System Haptics on and none with it off.
6. Under Reduce Motion, every event's information is present with no movement.
7. VoiceOver: energy changes are announced once per answer, after the result; the review transition and zero
   state are announced once; nothing is announced twice.
8. Measured on device (screen recording): the feedback sheet starts within 100 ms of the reply; the energy delta
   reaches the chip within 600 ms of the sheet; no control waits for motion.
9. Spanish and English at default and largest text: no truncation of the chip, sheet, review card, or zero state.

**C. Experiential QA (owner ratings, same five dimensions as section 1)**
10. Energy visibility ≥ 8; energy-loss immediacy ≥ 8; wrong-answer feedback ≥ 8; re-queue transition ≥ 8;
    zero-energy experience ≥ 8.
11. Countdown freshness and foreground refresh still PASS.
12. The owner no longer describes the product as "prototype-y" — recorded in the owner's words.

## 6. Owner decisions needed

| # | Decision | Recommendation |
| --- | --- | --- |
| D1 | Approve the system in section 4 as the direction for this pass | Approve |
| D2 | New tokens (`09` v0.7): success/error surfaces and strong fills, energy accent + low + empty, button depth, motion durations and easings | Approve the roles; I propose values with contrast evidence for sign-off before use |
| D3 | Add `react-native-svg` and `react-native-reanimated` as direct dependencies (both ship in Expo Go SDK 57; no native build) | Approve both; Reanimated keeps motion off the JS thread |
| D4 | Low-energy threshold | ≤ 5 (two wrong answers' worth plus one) |
| D5 | Incorrect-answer haptic: keep Warning or move to Error | Error, which you asked for; it is still a supplement |
| D6 | A short "key idea" field per question for the sheet | Not in this pass (schema + content review, `OA-004`); keep the explanation in the body |
| D7 | Tapping the energy chip opens a short explainer sheet | Yes — it is where "how energy works" lives without crowding the lesson |
| D8 | New copy: review transition, low energy, energy chip explainer, "−n energía" label, praise variants for correct answers | Approve the keys; I draft wording for your approval |
| D9 | Personality: geometric feedback marks now (4.6), or commission a character | Marks now; revisit a character after beta evidence |
| D10 | Who designs the marks and the energy glyph (OA-008): Claude drafts vector placeholders for your review, or a designer delivers them | Claude drafts placeholders, clearly marked, recorded in the Asset Registry as placeholders |
| D11 | Reference material: share the `Inspiration` images by putting them in the repository (an ignored folder such as `inspiration/`), or reconnect Google Drive | Repository folder; I will read every image and note which principle each informs |
| D12 | Record the three-part completion standard (A/B/C) in `11_TEST_STRATEGY.md` | Yes, as a section 11 amendment |

Nothing in sections 3–5 is built until D1–D3 are decided. D4–D12 can be decided as the batch reaches them.
