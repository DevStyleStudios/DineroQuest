# Android emulator E2E run 2026-10-03_01-54-52

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

## Summary for `DQ-AI-022` (Polish Pass 02 at `09f18c8`) — read this first

Written by Claude Code after the run; the tables below are the runner's own output, unedited.

| Item | Result |
| --- | --- |
| App under test | `09f18c8`. "Working tree not clean" above refers only to the untracked owner file `DINEROQUEST_MASCOT_BRIEF.md`, left untracked at the owner's direction; no tracked file differed from `09f18c8` at the start of this run or of the reruns |
| Flows | Every flow passed in every condition, with one exception rerun: **baseline-es flow 01** failed before the app opened, because Android's "Chrome keeps stopping" system dialog (raised by the freshly booted emulator) covered the screen. Rerun `e2e-evidence/2026-10-03_03-46-09` at `09f18c8`: **pass** |
| Tours | 19/19 screens in five conditions. **reduced-motion** stopped at 06 after "Maestro Android driver did not start up in time" (tooling); that also caused its two cross-check failures below (screens not reached). Reruns: `2026-10-03_03-46-47` stopped at 15 when `uiautomator dump` was killed (exit 137, after the runner's retries); `2026-10-03_04-27-29` failed at 01 on a degraded emulator (adb commands failing); after a cold emulator restart, `2026-10-03_04-52-33` failed at 01 on the Chrome dialog again; `2026-10-03_04-55-58`, with the dialog dismissed by `adb` whenever it had focus, passed **19/19**, colour census **pass**, chip check **pass** |
| Energy chip in the same place (`DQ-DEC-019` (4)) | **pass in all six conditions**: right edge 1038 px and vertical centre 227 px on the path, the lesson start, and the question, at default and at the largest text size (chrome fixed at 2.0 on all three) |
| Explanation on request (`DQ-DEC-020`) | flow 05 (all conditions): the correct answer is shown at once, the explanation is not visible until "¿Por qué?" is tapped, then visible, then gone after "Entendido"; tour 12a checks the open sheet's hierarchy |
| Review without the counter (`DQ-DEC-019` (3)) | flow 10 (all conditions) and tours 15/16: the review label is shown and `question-progress` is not, on the introduction and on the returning question |
| Accessibility hierarchy | No unlabelled control, no English in Spanish mode, no clipping suspect, every result surface with text and a glyph. One target finding, **05-register at the largest text sizes (largest-text, dark + largest)**: `register-consent: 379×-228 dp`. The dump gives it inverted bounds (`[42,2365][1038,1767]`): the row is below the fold, under the fixed footer, and uiautomator reports it as not visible. The heuristic cannot measure it there; it is not a small target (flow 02 taps it and registers at the same size). It appears now because the register form's policy notice (`DQ-STATE-145`) became a shorter quiet line, which moved the row's top edge under the footer. Recorded as a heuristic false positive; the runner was not changed after the run |
| Cleanup | Scratch accounts deleted after every run (0 `e2e%@example.test` left); emulator settings restored by the runner, and by hand after the run whose cleanup could not reach a degraded emulator (animation scales 1, font scale 1.0, night mode off, verified) |

Every result is **emulator-verified, not physical-device-verified**.

## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `09f18c8` (working tree not clean) |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-03T01:54:55.817Z – 2026-10-03T03:45:46.449Z |
| Recorded by | automated run started by Claude Code — not a named human |

## Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | **fail** — Assertion is false: ".*(This is the developer menu/Toggle performance monitor/Elige tu idioma/Choose your language/Entiende el dinero/Understand money/Empecemos/Let�s get started/Tu camino/Your learning path/Bienvenido a DineroQuest/Welcome to DineroQuest).*" is visible | pass (33s) | — | — | — | — |
| 02 | pass (120s) | pass (80s) | pass (89s) | pass (83s) | pass (88s) | pass (100s) |
| 03 | pass (67s) | pass (52s) | — | — | — | — |
| 04 | pass (79s) | pass (59s) | pass (61s) | pass (60s) | pass (56s) | pass (65s) |
| 05 | pass (109s) | pass (88s) | pass (89s) | pass (86s) | pass (89s) | pass (95s) |
| 06 | pass (29s) | pass (25s) | pass (26s) | pass (27s) | pass (28s) | pass (27s) |
| 07 | pass (122s) | pass (120s) | pass (125s) | pass (120s) | pass (123s) | pass (134s) |
| 08 | pass (102s) | pass (102s) | — | — | — | — |
| 09 | pass (145s) | pass (147s) | — | — | — | — |
| 10 | pass (88s) | pass (91s) | pass (94s) | pass (91s) | pass (93s) | pass (99s) |
| 11 | pass (187s) | pass (188s) | pass (188s) | pass (187s) | pass (187s) | pass (188s) |

## Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question, round): 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-es | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| baseline-es | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| baseline-en | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question, round): 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-en | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-en | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-en | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| baseline-en | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| largest-text | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| largest-text | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| largest-text | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| largest-text | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| dark | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| dark | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| reduced-motion | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| reduced-motion | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| reduced-motion | light tokens render at their DQ-DEC-009/014 values; retired values absent | **fail** | no screen drew the divider #E5E0D8 |
| reduced-motion | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | **fail** | chip not found on 07-path, 08-lesson-start, 09-question |
| dark-largest-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark-largest-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark-largest-es | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| dark-largest-es | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |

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
| 07-path | 3 | none | none | none | none | — |
| 08-lesson-start | 3 | none | none | none | none | — |
| 09-question | 6 | none | none | none | none | — |
| 10-question-selected | 7 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 4 | none | none | none | none | text + glyph |
| 12a-explanation | 2 | none | none | none | none | — |
| 13-next-question | 6 | none | none | none | none | — |
| 14-feedback-correct | 4 | none | none | none | none | text + glyph |
| 15-review-card | 3 | none | none | none | none | — |
| 16-reasked | 6 | none | none | none | none | text + glyph |
| 17-complete | 1 | none | none | none | none | text + glyph |
| 18-path-complete | 3 | none | none | none | none | — |

### Baseline, English

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 3 | none | none | none | none | — |
| 08-lesson-start | 3 | none | none | none | none | — |
| 09-question | 6 | none | none | none | none | — |
| 10-question-selected | 7 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 4 | none | none | none | none | text + glyph |
| 12a-explanation | 2 | none | none | none | none | — |
| 13-next-question | 6 | none | none | none | none | — |
| 14-feedback-correct | 4 | none | none | none | none | text + glyph |
| 15-review-card | 3 | none | none | none | none | — |
| 16-reasked | 6 | none | none | none | none | text + glyph |
| 17-complete | 1 | none | none | none | none | text + glyph |
| 18-path-complete | 3 | none | none | none | none | — |

### Largest text (font_scale 2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | register-consent: 379×-228 dp | none | none | none | — |
| 06-register-errors | 7 | none | none | none | none | — |
| 07-path | 3 | none | none | none | none | — |
| 08-lesson-start | 3 | none | none | none | none | — |
| 09-question | 6 | none | none | none | none | — |
| 10-question-selected | 7 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 4 | none | none | none | none | text + glyph |
| 12a-explanation | 2 | none | none | none | none | — |
| 13-next-question | 6 | none | none | none | none | — |
| 14-feedback-correct | 4 | none | none | none | none | text + glyph |
| 15-review-card | 3 | none | none | none | none | — |
| 16-reasked | 6 | none | none | none | none | text + glyph |
| 17-complete | 1 | none | none | none | none | text + glyph |
| 18-path-complete | 3 | none | none | none | none | — |

### Dark mode, Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 3 | none | none | none | none | — |
| 08-lesson-start | 3 | none | none | none | none | — |
| 09-question | 6 | none | none | none | none | — |
| 10-question-selected | 7 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 4 | none | none | none | none | text + glyph |
| 12a-explanation | 2 | none | none | none | none | — |
| 13-next-question | 6 | none | none | none | none | — |
| 14-feedback-correct | 4 | none | none | none | none | text + glyph |
| 15-review-card | 3 | none | none | none | none | — |
| 16-reasked | 6 | none | none | none | none | text + glyph |
| 17-complete | 1 | none | none | none | none | text + glyph |
| 18-path-complete | 3 | none | none | none | none | — |

### Reduced motion (animation scales 0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | **not reached** —  | | | | | |

### Dark mode + largest text (2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | register-consent: 379×-228 dp | none | none | none | — |
| 06-register-errors | 7 | none | none | none | none | — |
| 07-path | 3 | none | none | none | none | — |
| 08-lesson-start | 3 | none | none | none | none | — |
| 09-question | 6 | none | none | none | none | — |
| 10-question-selected | 7 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 4 | none | none | none | none | text + glyph |
| 12a-explanation | 2 | none | none | none | none | — |
| 13-next-question | 6 | none | none | none | none | — |
| 14-feedback-correct | 4 | none | none | none | none | text + glyph |
| 15-review-card | 3 | none | none | none | none | — |
| 16-reasked | 6 | none | none | none | none | text + glyph |
| 17-complete | 1 | none | none | none | none | text + glyph |
| 18-path-complete | 3 | none | none | none | none | — |

## Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)

Pixels of each tour screen, in horizontal runs of at least 16 px (a drawn border or fill, not anti-aliasing), within one step per channel of each token value in that appearance, and of every retired value (light: `#1E8F67`, `#EAB308`; dark: none). The old boundaries are now `color.border.divider`, so they are expected.

### Baseline, Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130656 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120140 | 0 | 0 | 0 | 0 |
| 03-account-entry | 121041 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 133517 | 3764 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 116771 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 124158 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 99997 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 18062 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 114741 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 175355 | 27492 | 0 | 0 | 0 |
| 15-review-card | 160309 | 0 | 0 | 0 | 0 |
| 16-reasked | 41626 | 21944 | 0 | 0 | 0 |
| 17-complete | 141876 | 0 | 0 | 0 | 0 |
| 18-path-complete | 0 | 3764 | 0 | 0 | 0 |

### Baseline, English

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130656 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120437 | 0 | 0 | 0 | 0 |
| 03-account-entry | 119689 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 132165 | 3764 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 119070 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 126011 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 99833 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 18062 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 116919 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 175652 | 27492 | 0 | 0 | 0 |
| 15-review-card | 161827 | 0 | 0 | 0 | 0 |
| 16-reasked | 41626 | 21944 | 0 | 0 | 0 |
| 17-complete | 144286 | 0 | 0 | 0 | 0 |
| 18-path-complete | 0 | 3764 | 0 | 0 | 0 |

### Largest text (font_scale 2.0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 154525 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 144009 | 0 | 0 | 0 | 0 |
| 03-account-entry | 143971 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 16782 | 0 | 0 | 0 |
| 06-register-errors | 156447 | 3764 | 0 | 0 | 0 |
| 07-path | 9520 | 35 | 0 | 0 | 0 |
| 08-lesson-start | 135758 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 142496 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 113356 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 17066 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 136223 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 197020 | 27492 | 0 | 0 | 0 |
| 15-review-card | 177999 | 0 | 0 | 0 | 0 |
| 16-reasked | 39252 | 21944 | 0 | 0 | 0 |
| 17-complete | 156351 | 0 | 0 | 0 | 0 |
| 18-path-complete | 0 | 3764 | 0 | 0 | 0 |

### Dark mode, Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130660 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120144 | 0 | 0 | 0 | 0 |
| 03-account-entry | 121046 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 133522 | 3764 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 116791 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 124158 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 100036 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 18066 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 114740 | 0 | 3058 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 175357 | 27492 | 0 | 0 | 0 |
| 15-review-card | 160310 | 0 | 0 | 0 | 0 |
| 16-reasked | 41626 | 21944 | 0 | 0 | 0 |
| 17-complete | 141911 | 0 | 0 | 0 | 0 |
| 18-path-complete | 0 | 3764 | 0 | 0 | 0 |

### Reduced motion (animation scales 0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130656 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120140 | 0 | 0 | 0 | 0 |
| 03-account-entry | 121041 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |

### Dark mode + largest text (2.0), Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 154530 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 144014 | 0 | 0 | 0 | 0 |
| 03-account-entry | 144000 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 16782 | 0 | 0 | 0 |
| 06-register-errors | 156476 | 3764 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 135808 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 142627 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 113406 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 17079 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 136240 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 197032 | 27492 | 0 | 0 | 0 |
| 15-review-card | 178046 | 0 | 0 | 0 | 0 |
| 16-reasked | 39252 | 21944 | 0 | 0 | 0 |
| 17-complete | 156383 | 0 | 0 | 0 | 0 |
| 18-path-complete | 0 | 3764 | 0 | 0 | 0 |

## Cleanup

Scratch accounts deleted: 19. Other accounts before/after: 5/5 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-03_01-54-52/` (git-ignored).
