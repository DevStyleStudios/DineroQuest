# Android emulator E2E run 2026-11-09_20-56-07

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `1cc6182` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8082` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-11-09T20:56:08.941Z – 2026-11-09T22:49:09.427Z |
| Recorded by | automated run started by Claude Code — not a named human |

## Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | pass (27s) | pass (29s) | — | — | — | — |
| 02 | pass (70s) | pass (72s) | pass (95s) | pass (80s) | pass (79s) | pass (90s) |
| 03 | pass (43s) | pass (46s) | — | — | — | — |
| 04 | pass (53s) | pass (56s) | pass (59s) | pass (58s) | pass (50s) | pass (61s) |
| 05 | pass (76s) | pass (79s) | pass (84s) | pass (81s) | pass (80s) | pass (87s) |
| 06 | pass (23s) | pass (22s) | pass (23s) | pass (23s) | pass (22s) | pass (23s) |
| 07 | pass (111s) | pass (109s) | pass (121s) | pass (115s) | pass (113s) | pass (123s) |
| 08 | pass (90s) | pass (89s) | — | — | — | — |
| 09 | pass (124s) | pass (126s) | — | — | — | — |
| 10 | pass (80s) | pass (82s) | pass (92s) | pass (87s) | pass (81s) | pass (91s) |
| 11 | pass (187s) | pass (187s) | pass (188s) | pass (187s) | pass (186s) | pass (187s) |
| 12 | pass (81s) | pass (81s) | pass (85s) | pass (86s) | pass (85s) | pass (88s) |

## Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question, round): 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-es | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=es; xp=10; sum(xp_awarded)=10 |
| baseline-es | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
| baseline-es | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| baseline-en | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question, round): 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-en | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-en | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-en | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=en; xp=10; sum(xp_awarded)=10 |
| baseline-en | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
| baseline-en | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| largest-text | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| largest-text | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| largest-text | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=es; xp=10; sum(xp_awarded)=10 |
| largest-text | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
| largest-text | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| dark | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=es; xp=10; sum(xp_awarded)=10 |
| dark | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
| dark | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| reduced-motion | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| reduced-motion | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| reduced-motion | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=es; xp=10; sum(xp_awarded)=10 |
| reduced-motion | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
| reduced-motion | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |
| dark-largest-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark-largest-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark-largest-es | account: name saved, language restored, XP total 10 = sum of awards | pass | name="E2E A Renamed"; language=es; xp=10; sum(xp_awarded)=10 |
| dark-largest-es | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 23 screens sampled |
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
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

### Baseline, English

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

### Largest text (font_scale 2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | register-consent: 379×-228 dp | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

### Dark mode, Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

### Reduced motion (animation scales 0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | none | none | none | none | — |
| 06-register-errors | 9 | none | none | none | none | — |
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

### Dark mode + largest text (2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 8 | register-consent: 379×-228 dp | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | 5 | none | none | none | none | — |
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
| 18-path-complete | 5 | none | none | none | none | — |
| 19-profile | 4 | none | none | none | none | — |
| 20-profile-edit | 5 | none | none | none | none | — |
| 21-settings | 7 | none | none | none | none | — |
| 22-resources | 3 | none | none | none | none | — |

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
| 07-path | 9926 | 0 | 316 | 0 | 0 |
| 08-lesson-start | 116771 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 124158 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 99997 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 24190 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 114741 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 166423 | 27492 | 0 | 0 | 0 |
| 15-review-card | 127680 | 0 | 0 | 0 | 0 |
| 16-reasked | 8997 | 21944 | 0 | 0 | 0 |
| 17-complete | 143186 | 0 | 0 | 0 | 0 |
| 18-path-complete | 406 | 3764 | 412 | 0 | 0 |
| 19-profile | 3726 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 121975 | 3764 | 0 | 0 | 0 |
| 21-settings | 127275 | 0 | 1992 | 0 | 0 |
| 22-resources | 118 | 0 | 0 | 0 | 0 |

### Baseline, English

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130656 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120437 | 0 | 0 | 0 | 0 |
| 03-account-entry | 119689 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 132165 | 3764 | 0 | 0 | 0 |
| 07-path | 9894 | 0 | 316 | 0 | 0 |
| 08-lesson-start | 119070 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 126011 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 99833 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 24190 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 116919 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 166720 | 27492 | 0 | 0 | 0 |
| 15-review-card | 129198 | 0 | 0 | 0 | 0 |
| 16-reasked | 8997 | 21944 | 0 | 0 | 0 |
| 17-complete | 145596 | 0 | 0 | 0 | 0 |
| 18-path-complete | 374 | 3764 | 412 | 0 | 0 |
| 19-profile | 3726 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 123358 | 3764 | 0 | 0 | 0 |
| 21-settings | 127475 | 0 | 1992 | 0 | 0 |
| 22-resources | 118 | 0 | 0 | 0 | 0 |

### Largest text (font_scale 2.0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 154525 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 144009 | 0 | 0 | 0 | 0 |
| 03-account-entry | 143971 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 16782 | 0 | 0 | 0 |
| 06-register-errors | 151687 | 5646 | 0 | 0 | 0 |
| 07-path | 11306 | 35 | 464 | 0 | 0 |
| 08-lesson-start | 135758 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 142496 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 113356 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 23194 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 136223 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 188981 | 27492 | 0 | 0 | 0 |
| 15-review-card | 147246 | 0 | 0 | 0 | 0 |
| 16-reasked | 8499 | 21944 | 0 | 0 | 0 |
| 17-complete | 157661 | 0 | 0 | 0 | 0 |
| 18-path-complete | 1786 | 3764 | 632 | 0 | 0 |
| 19-profile | 4729 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 148536 | 3764 | 0 | 0 | 0 |
| 21-settings | 153507 | 0 | 1992 | 0 | 0 |
| 22-resources | 1121 | 0 | 0 | 0 | 0 |

### Dark mode, Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130660 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120144 | 0 | 0 | 0 | 0 |
| 03-account-entry | 121046 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 133522 | 3764 | 0 | 0 | 0 |
| 07-path | 9926 | 0 | 316 | 0 | 0 |
| 08-lesson-start | 116791 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 124158 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 100036 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 24194 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 114740 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 166425 | 27492 | 0 | 0 | 0 |
| 15-review-card | 127681 | 0 | 0 | 0 | 0 |
| 16-reasked | 8997 | 21944 | 0 | 0 | 0 |
| 17-complete | 143221 | 0 | 0 | 0 | 0 |
| 18-path-complete | 406 | 3764 | 412 | 0 | 0 |
| 19-profile | 3726 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 121975 | 3764 | 0 | 0 | 0 |
| 21-settings | 127292 | 0 | 1992 | 0 | 0 |
| 22-resources | 118 | 0 | 0 | 0 | 0 |

### Reduced motion (animation scales 0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 130656 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 120140 | 0 | 0 | 0 | 0 |
| 03-account-entry | 121041 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 20546 | 0 | 0 | 0 |
| 06-register-errors | 133517 | 3764 | 0 | 0 | 0 |
| 07-path | 9926 | 0 | 316 | 0 | 0 |
| 08-lesson-start | 116771 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 124158 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 99997 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 24190 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 114741 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 166423 | 27492 | 0 | 0 | 0 |
| 15-review-card | 127680 | 0 | 0 | 0 | 0 |
| 16-reasked | 8997 | 21944 | 0 | 0 | 0 |
| 17-complete | 143186 | 0 | 0 | 0 | 0 |
| 18-path-complete | 406 | 3764 | 412 | 0 | 0 |
| 19-profile | 3726 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 121975 | 3764 | 0 | 0 | 0 |
| 21-settings | 127275 | 0 | 1992 | 0 | 0 |
| 22-resources | 118 | 0 | 0 | 0 | 0 |

### Dark mode + largest text (2.0), Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 154530 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 144014 | 0 | 0 | 0 | 0 |
| 03-account-entry | 144000 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11136 | 0 | 0 | 0 |
| 05-register | 9520 | 16782 | 0 | 0 | 0 |
| 06-register-errors | 151716 | 5646 | 0 | 0 | 0 |
| 07-path | 11306 | 0 | 464 | 0 | 0 |
| 08-lesson-start | 135808 | 0 | 0 | 0 | 0 |
| 09-question | 0 | 21944 | 0 | 0 | 0 |
| 10-question-selected | 142627 | 13752 | 0 | 0 | 0 |
| 11-exit-dialog | 113406 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 23207 | 18328 | 0 | 0 | 0 |
| 12a-explanation | 136240 | 0 | 3052 | 0 | 0 |
| 13-next-question | 0 | 21944 | 0 | 0 | 0 |
| 14-feedback-correct | 188993 | 27492 | 0 | 0 | 0 |
| 15-review-card | 147293 | 0 | 0 | 0 | 0 |
| 16-reasked | 8499 | 21944 | 0 | 0 | 0 |
| 17-complete | 157693 | 0 | 0 | 0 | 0 |
| 18-path-complete | 1786 | 3764 | 632 | 0 | 0 |
| 19-profile | 4729 | 0 | 0 | 0 | 0 |
| 20-profile-edit | 148554 | 3764 | 0 | 0 | 0 |
| 21-settings | 153534 | 0 | 1992 | 0 | 0 |
| 22-resources | 1121 | 0 | 0 | 0 | 0 |

## Cleanup

Scratch accounts deleted: 18. Other accounts before/after: 0/0 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-11-09_20-56-07/` (git-ignored).
