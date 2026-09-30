# DQ-AI-014 Android emulator E2E (`DQ-DEC-009` colours, `DQ-SCR-015` zero-correct)

Two runs at the same commit, both from a clean working tree. **Run 1** is the full matrix. In its Spanish baseline, flow 05 failed at its first step because Expo Go's development error toast ("Can't perform a React state update on a component that hasn't mounted yet…") covered **Continuar**; flows 06–09 then failed because they need the account flow 05 creates. **Run 2** repeats the Spanish baseline alone; every flow, cross-check, and tour screen passed. See `AI_EXECUTION_LOG.md` `DQ-AI-014`.

## Run 1 — Android emulator E2E run 2026-09-30_20-41-07

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `249b685` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-09-30T20:41:09.383Z – 2026-09-30T21:48:32.595Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | pass (33s) | pass (29s) | — | — | — | — |
| 02 | pass (72s) | pass (68s) | pass (77s) | pass (76s) | pass (73s) | pass (79s) |
| 03 | pass (45s) | pass (45s) | — | — | — | — |
| 04 | pass (51s) | pass (50s) | pass (54s) | pass (53s) | pass (52s) | pass (53s) |
| 05 | **fail** — Assertion is false: id: onboarding-continue is visible | pass (76s) | pass (82s) | pass (83s) | pass (78s) | pass (84s) |
| 06 | **fail** — No visible element found: id: question-continue | pass (26s) | pass (27s) | pass (27s) | pass (25s) | pass (26s) |
| 07 | **fail** — No visible element found: id: question-option-1 | pass (108s) | pass (119s) | pass (114s) | pass (109s) | pass (117s) |
| 08 | **fail** — Assertion is false: id: path-lesson-budgeting-101 is visible / not run: part A failed / not run | pass (89s) | — | — | — | — |
| 09 | **fail** — Assertion is false: id: path-lesson-budgeting-101 is visible | pass (124s) | — | — | — | — |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain outcome recorded exactly once | **fail** | answers 0 -> 0; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=0/0 |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 11-exit-dialog | 0 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 134872 / 0 | 11292 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 134872 / 4760 | 11292 / 0 | 0 / 0 |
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
| 11-exit-dialog | 0 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 135169 / 0 | 11292 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 135169 / 9520 | 11292 / 0 | 0 / 0 |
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
| 11-exit-dialog | 0 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 158741 / 0 | 11292 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 158741 / 4760 | 11292 / 0 | 0 / 0 |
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
| 11-exit-dialog | 0 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 134872 / 0 | 11292 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 134872 / 4760 | 11292 / 0 | 0 / 0 |
| 15-complete | 119137 / 285 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

### Cleanup

Scratch accounts deleted: 17. Other accounts before/after: 1/1 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1.0","window":"1.0"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-09-30_20-41-07/` (git-ignored).

---

## Run 2 — Android emulator E2E run 2026-09-30_21-48-50

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `249b685` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-09-30T21:48:52.286Z – 2026-09-30T22:04:57.825Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Baseline, Spanish |
| --- | --- |
| 01 | pass (30s) |
| 02 | pass (72s) |
| 03 | pass (54s) |
| 04 | pass (59s) |
| 05 | pass (89s) |
| 06 | pass (28s) |
| 07 | pass (119s) |
| 08 | pass (97s) |
| 09 | pass (153s) |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the replaced #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-es | light tokens render at their DQ-DEC-009 values; replaced values absent | pass | 16 screens sampled |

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
| 12-feedback-incorrect | 6 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 6 | none | none | none | none | text + glyph |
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
| 11-exit-dialog | 0 / 0 | 3608 / 0 | 0 / 0 |
| 12-feedback-incorrect | 134872 / 0 | 11292 / 0 | 0 / 0 |
| 13-attempt-ended | 7528 / 0 | 0 / 0 | 0 / 0 |
| 14-feedback-correct | 134872 / 4760 | 11292 / 0 | 0 / 0 |
| 15-complete | 119137 / 285 | 0 / 0 | 0 / 0 |
| 16-path-complete | 0 / 0 | 22804 / 0 | 0 / 0 |

### Cleanup

Scratch accounts deleted: 3. Other accounts before/after: 1/1 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1.0","window":"1.0"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-09-30_21-48-50/` (git-ignored).
