# Android emulator E2E run 2026-09-30_10-59-12

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `0c72b71` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-09-30T10:59:13.376Z – 2026-09-30T12:04:32.822Z |
| Recorded by | automated run started by Claude Code — not a named human |

## Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | pass (28s) | pass (29s) | — | — | — | — |
| 02 | pass (68s) | pass (69s) | pass (73s) | pass (80s) | pass (74s) | pass (82s) |
| 03 | pass (43s) | pass (44s) | — | — | — | — |
| 04 | pass (49s) | pass (49s) | pass (50s) | pass (48s) | pass (51s) | pass (56s) |
| 05 | pass (75s) | pass (74s) | pass (78s) | pass (78s) | pass (77s) | pass (81s) |
| 06 | pass (25s) | pass (24s) | pass (24s) | pass (25s) | pass (25s) | pass (25s) |
| 07 | pass (107s) | pass (106s) | pass (115s) | pass (111s) | pass (110s) | pass (121s) |
| 08 | pass (87s) | pass (88s) | — | — | — | — |
| 09 | pass (120s) | pass (123s) | — | — | — | — |

## Database cross-checks

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |

## Accessibility checks (view hierarchy)

Touch targets: every enabled clickable DineroQuest element fully on screen, at least 48×48 dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.

### Baseline, Spanish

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

### Baseline, English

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

### Largest text (font_scale 2.0), Spanish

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

### Dark mode, Spanish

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

### Reduced motion (animation scales 0), Spanish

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

### Dark mode + largest text (2.0), Spanish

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

## Cleanup

Scratch accounts deleted: 18. Other accounts before/after: 1/1 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1.0","window":"1.0"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-09-30_10-59-12/` (git-ignored).
