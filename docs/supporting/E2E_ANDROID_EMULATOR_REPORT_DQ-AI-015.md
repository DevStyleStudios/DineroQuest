# DQ-AI-015 Android emulator E2E (Step 7 lesson-flow parity)

Three runs, each from a clean working tree. **Run 1** is the full matrix at `53cc818`: 35 of 38
flow runs passed, all 96 tour screens were checked, and all 10 cross-checks passed. Its three
failures were not app defects: English flow 01 ended in 5 s on a Maestro tooling error (its log:
"Failed to record heartbeat … another process has locked a portion of the file"), and in dark +
largest text flow 02 tapped the email field while it was above the viewport (the flow is fixed in
`7c10686`), so flow 04 lacked the account flow 02 creates. **Run 2** repeats dark + largest text
at `7c10686` with its tour, and **Run 3** repeats flow 02 in the other five conditions and flow
01 in both baselines at `7c10686`; every flow and tour screen in both passed. `7c10686` changes
only `tests/e2e/maestro/flows/02-register.yaml` relative to `53cc818`. Emulator-verified, not
physical-device-verified. See `AI_EXECUTION_LOG.md` `DQ-AI-015`.

## Run 1 — Android emulator E2E run 2026-09-30_23-14-16

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `53cc818` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-09-30T23:14:17.393Z – 2026-10-01T00:24:42.732Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | pass (28s) | **fail** — [Failed] 01 onboarding (5s | — | — | — | — |
| 02 | pass (70s) | pass (71s) | pass (81s) | pass (74s) | pass (73s) | **fail** — Element not found: Id matching regex: register-email |
| 03 | pass (44s) | pass (46s) | — | — | — | — |
| 04 | pass (52s) | pass (53s) | pass (55s) | pass (55s) | pass (53s) | **fail** — No visible element found: id: path-lesson-budgeting-101 |
| 05 | pass (78s) | pass (82s) | pass (90s) | pass (82s) | pass (78s) | pass (97s) |
| 06 | pass (27s) | pass (27s) | pass (27s) | pass (27s) | pass (27s) | pass (29s) |
| 07 | pass (109s) | pass (111s) | pass (118s) | pass (115s) | pass (121s) | pass (124s) |
| 08 | pass (90s) | pass (96s) | — | — | — | — |
| 09 | pass (124s) | pass (130s) | — | — | — | — |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the replaced #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-es | light tokens render at their DQ-DEC-009 values; replaced values absent | pass | 16 screens sampled |
| baseline-en | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the replaced #EAB308 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-en | light tokens render at their DQ-DEC-009 values; replaced values absent | pass | 16 screens sampled |
| largest-text | light tokens render at their DQ-DEC-009 values; replaced values absent | pass | 16 screens sampled |
| reduced-motion | light tokens render at their DQ-DEC-009 values; replaced values absent | pass | 16 screens sampled |

### Accessibility checks (view hierarchy)

Touch targets: every enabled clickable DineroQuest element fully on screen, at least 48×48 dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.

#### Baseline, Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

#### Baseline, English

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

#### Largest text (font_scale 2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

#### Dark mode, Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

#### Reduced motion (animation scales 0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

#### Dark mode + largest text (2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

### Rendered light tokens (`DQ-DEC-009`)

Pixels of each tour screen, in horizontal runs of at least 16 px (a drawn border or fill, not anti-aliasing), within one step per channel of the new light values (primary `#0E8760`, boundary `#948F88`, uncertain `#BC8600`) and of the values they replaced (`#1E8F67`, `#E5E0D8`, `#EAB308`). `#1E8F67` is still `color.feedback.success`, expected on the correct-result and completion screens. Dark conditions are not sampled; dark tokens did not change.

#### Baseline, Spanish

| Screen | Primary new / replaced | Boundary new / replaced | Uncertain new / replaced |
| --- | --- | --- | --- |
| 01-language | 134872 / 0 | 3764 / 0 | 0 / 0 |
| 02-onboarding | 125352 / 0 | 0 / 0 | 0 / 0 |
| 03-account-entry | 128213 / 0 | 0 / 0 | 0 / 0 |
| 04-sign-in | 0 / 0 | 11292 / 0 | 0 / 0 |
| 05-register | 9520 / 0 | 30222 / 0 | 0 / 0 |
| 06-register-errors | 138729 / 0 | 13284 / 0 | 0 / 0 |
| 07-path | 9520 / 0 | 0 / 0 | 0 / 0 |
| 08-lesson-start | 121983 / 0 | 9520 / 0 | 0 / 0 |
| 09-question | 0 / 0 | 18820 / 0 | 0 / 0 |
| 10-question-selected | 131322 / 0 | 11292 / 0 | 0 / 0 |
| 11-exit-dialog | 103817 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 141970 / 0 | 15056 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 141970 / 19040 | 15056 / 0 | 0 / 0 |
| 15-complete | 119137 / 285 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

#### Baseline, English

| Screen | Primary new / replaced | Boundary new / replaced | Uncertain new / replaced |
| --- | --- | --- | --- |
| 01-language | 134872 / 0 | 3764 / 0 | 0 / 0 |
| 02-onboarding | 125649 / 0 | 0 / 0 | 0 / 0 |
| 03-account-entry | 126861 / 0 | 0 / 0 | 0 / 0 |
| 04-sign-in | 0 / 0 | 11292 / 0 | 0 / 0 |
| 05-register | 9520 / 0 | 30222 / 0 | 0 / 0 |
| 06-register-errors | 137377 / 0 | 13284 / 0 | 0 / 0 |
| 07-path | 9520 / 0 | 0 / 0 | 0 / 0 |
| 08-lesson-start | 124282 / 0 | 9520 / 0 | 0 / 0 |
| 09-question | 0 / 0 | 18820 / 0 | 0 / 0 |
| 10-question-selected | 133175 / 0 | 11292 / 0 | 0 / 0 |
| 11-exit-dialog | 105381 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 142267 / 0 | 15056 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 142267 / 19040 | 15056 / 0 | 0 / 0 |
| 15-complete | 121547 / 285 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

#### Largest text (font_scale 2.0), Spanish

| Screen | Primary new / replaced | Boundary new / replaced | Uncertain new / replaced |
| --- | --- | --- | --- |
| 01-language | 158741 / 0 | 3764 / 0 | 0 / 0 |
| 02-onboarding | 149221 / 0 | 0 / 0 | 0 / 0 |
| 03-account-entry | 151143 / 0 | 0 / 0 | 0 / 0 |
| 04-sign-in | 0 / 0 | 11292 / 0 | 0 / 0 |
| 05-register | 9520 / 0 | 16938 / 0 | 0 / 0 |
| 06-register-errors | 156899 / 0 | 5646 / 0 | 0 / 0 |
| 07-path | 9520 / 0 | 35 / 0 | 0 / 0 |
| 08-lesson-start | 140970 / 0 | 9520 / 0 | 0 / 0 |
| 09-question | 0 / 0 | 18820 / 0 | 0 / 0 |
| 10-question-selected | 149660 / 0 | 11292 / 0 | 0 / 0 |
| 11-exit-dialog | 118040 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 157742 / 0 | 1882 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 157742 / 9520 | 1882 / 0 | 0 / 0 |
| 15-complete | 133612 / 1503 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

#### Reduced motion (animation scales 0), Spanish

| Screen | Primary new / replaced | Boundary new / replaced | Uncertain new / replaced |
| --- | --- | --- | --- |
| 01-language | 134872 / 0 | 3764 / 0 | 0 / 0 |
| 02-onboarding | 125352 / 0 | 0 / 0 | 0 / 0 |
| 03-account-entry | 128213 / 0 | 0 / 0 | 0 / 0 |
| 04-sign-in | 0 / 0 | 11292 / 0 | 0 / 0 |
| 05-register | 9520 / 0 | 30222 / 0 | 0 / 0 |
| 06-register-errors | 138729 / 0 | 13284 / 0 | 0 / 0 |
| 07-path | 9520 / 0 | 0 / 0 | 0 / 0 |
| 08-lesson-start | 121983 / 0 | 9520 / 0 | 0 / 0 |
| 09-question | 0 / 0 | 18820 / 0 | 0 / 0 |
| 10-question-selected | 131322 / 0 | 11292 / 0 | 0 / 0 |
| 11-exit-dialog | 103817 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 141970 / 0 | 15056 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 141970 / 19040 | 15056 / 0 | 0 / 0 |
| 15-complete | 119137 / 285 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

### Cleanup

Scratch accounts deleted: 17. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-09-30_23-14-16/` (git-ignored).

---

## Run 2 — Android emulator E2E run 2026-10-01_00-25-22

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `7c10686` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-01T00:25:23.992Z – 2026-10-01T00:36:15.321Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Dark mode + largest text (2.0), Spanish |
| --- | --- |
| 02 | pass (88s) |
| 04 | pass (56s) |
| 05 | pass (92s) |
| 06 | pass (28s) |
| 07 | pass (126s) |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |

### Accessibility checks (view hierarchy)

Touch targets: every enabled clickable DineroQuest element fully on screen, at least 48×48 dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.

#### Dark mode + largest text (2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

### Cleanup

Scratch accounts deleted: 3. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-01_00-25-22/` (git-ignored).

---

## Run 3 — Android emulator E2E run 2026-10-01_00-36-26

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `7c10686` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-01T00:36:27.586Z – 2026-10-01T00:44:28.961Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish |
| --- | --- | --- | --- | --- | --- |
| 01 | pass (31s) | pass (32s) | — | — | — |
| 02 | pass (83s) | pass (82s) | pass (90s) | pass (81s) | pass (79s) |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
### Cleanup

Scratch accounts deleted: 5. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-01_00-36-26/` (git-ignored).
