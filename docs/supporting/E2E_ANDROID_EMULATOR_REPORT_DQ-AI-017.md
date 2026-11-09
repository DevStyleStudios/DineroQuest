# DQ-AI-017 Android emulator E2E (energy, `DQ-DEC-015`)

Two runs, each from a clean working tree. **Run 1** is the full matrix at `59f0890`: **every flow
passed in all six conditions — 50 of 50 flow runs**, including the new flow 10 (a missed question
returns; completion in one attempt) and flow 11 (out of energy on the path and the lesson start,
start refused, energy back by server time, start working). All database cross-checks passed (re-ask
in one attempt with no duplicate `(attempt, question, round)` in all six conditions; the uncertain
outcome recorded once; two-account isolation; flow 11's SQL setup on the scratch account only).
The tour checked 17/17 screens in four conditions; in **largest text** and **dark + largest text**
it stopped at step 07 because the step tapped the email field while it was above the viewport — the
cause flow 02 fixed in `7c10686` — so those two conditions' colour census sampled only six screens
and reported the divider as undrawn. **Run 2** repeats the tour alone in those two conditions at
`966ae9c`, which changes only `tests/e2e/maestro/tour/07-path.yaml` (scroll to each field) and one
cross-check label in the runner relative to `59f0890`: 17/17 screens in each, and both colour
censuses pass. Across both runs no screen has a target under 48 dp, an unlabelled control, English in
Spanish mode, or a clipping suspect, and every result screen — the re-asked question included —
carries text and a glyph.

Earlier attempts in this session, not evidence: at `6311ce3` the baseline Spanish tour stopped at step
14 (a tour-script error, fixed in `59f0890`; all 11 flows had passed), and the run was stopped by
hand with its cleanup done by hand (3 scratch accounts deleted, owner accounts 2 → 2, device settings
reset). Emulator-verified, not physical-device-verified.

## Run 1 — Android emulator E2E run 2026-10-01_13-59-07

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `59f0890` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-01T13:59:08.858Z – 2026-10-01T15:43:47.194Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Baseline, Spanish | Baseline, English | Largest text (font_scale 2.0), Spanish | Dark mode, Spanish | Reduced motion (animation scales 0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | pass (30s) | pass (36s) | — | — | — | — |
| 02 | pass (78s) | pass (107s) | pass (111s) | pass (106s) | pass (105s) | pass (115s) |
| 03 | pass (48s) | pass (60s) | — | — | — | — |
| 04 | pass (52s) | pass (58s) | pass (59s) | pass (60s) | pass (55s) | pass (59s) |
| 05 | pass (72s) | pass (89s) | pass (97s) | pass (89s) | pass (86s) | pass (97s) |
| 06 | pass (23s) | pass (26s) | pass (25s) | pass (25s) | pass (26s) | pass (27s) |
| 07 | pass (112s) | pass (133s) | pass (144s) | pass (139s) | pass (133s) | pass (146s) |
| 08 | pass (94s) | pass (108s) | — | — | — | — |
| 09 | pass (136s) | pass (181s) | — | — | — | — |
| 10 | pass (120s) | pass (93s) | pass (96s) | pass (93s) | pass (94s) | pass (97s) |
| 11 | pass (186s) | pass (187s) | pass (186s) | pass (187s) | pass (186s) | pass (186s) |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-es | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |
| baseline-en | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 1 -> 2; duplicate (attempt, question) pairs: 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=1/0 |
| baseline-en | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| baseline-en | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| baseline-en | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |
| largest-text | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| largest-text | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| largest-text | light tokens render at their DQ-DEC-009/014 values; retired values absent | **fail** | no screen drew the divider #E5E0D8 |
| dark | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |
| reduced-motion | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| reduced-motion | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| reduced-motion | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |
| dark-largest-es | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| dark-largest-es | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| dark-largest-es | dark tokens render at their DQ-DEC-009/014 values; retired values absent | **fail** | no screen drew the divider #48453E |

### Accessibility checks (view hierarchy)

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

### Largest text (font_scale 2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 7 | none | none | none | none | — |
| 07-path | **not reached** — Element not found: Id matching regex: register-email | | | | | |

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

### Dark mode + largest text (2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 8 | none | none | none | none | — |
| 07-path | **not reached** — Element not found: Id matching regex: register-email | | | | | |

### Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)

Pixels of each tour screen, in horizontal runs of at least 16 px (a drawn border or fill, not anti-aliasing), within one step per channel of each token value in that appearance, and of every retired value (light: `#1E8F67`, `#EAB308`; dark: none). The old boundaries are now `color.border.divider`, so they are expected.

### Baseline, Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 134872 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 125352 | 0 | 0 | 0 | 0 |
| 03-account-entry | 128213 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 30222 | 0 | 0 | 0 |
| 06-register-errors | 138729 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 121983 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 131322 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 103817 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 129116 | 7528 | 3768 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 158964 | 9410 | 3768 | 0 | 0 |
| 15-reasked | 30072 | 18820 | 0 | 0 | 0 |
| 16-complete | 119422 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Baseline, English

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 134872 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 125649 | 0 | 0 | 0 | 0 |
| 03-account-entry | 126861 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 30222 | 0 | 0 | 0 |
| 06-register-errors | 137377 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 124282 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 133175 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 105381 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 129413 | 7528 | 3768 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 159261 | 11292 | 3768 | 0 | 0 |
| 15-reasked | 30072 | 18820 | 0 | 0 | 0 |
| 16-complete | 121832 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Largest text (font_scale 2.0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 158741 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 149221 | 0 | 0 | 0 | 0 |
| 03-account-entry | 151143 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 16938 | 0 | 0 | 0 |
| 06-register-errors | 161659 | 13284 | 0 | 0 | 0 |

### Dark mode, Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 134878 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 125358 | 0 | 0 | 0 | 0 |
| 03-account-entry | 128220 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 30222 | 0 | 0 | 0 |
| 06-register-errors | 138736 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 122005 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 131324 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 103858 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 129122 | 7528 | 3768 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 158970 | 9410 | 3768 | 0 | 0 |
| 15-reasked | 30072 | 18820 | 0 | 0 | 0 |
| 16-complete | 119461 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Reduced motion (animation scales 0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 134872 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 125352 | 0 | 0 | 0 | 0 |
| 03-account-entry | 128213 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 30222 | 0 | 0 | 0 |
| 06-register-errors | 138729 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 121983 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 131322 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 103817 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 129116 | 7528 | 3768 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 158964 | 9410 | 3768 | 0 | 0 |
| 15-reasked | 30072 | 18820 | 0 | 0 | 0 |
| 16-complete | 119422 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Dark mode + largest text (2.0), Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 158748 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 149228 | 0 | 0 | 0 | 0 |
| 03-account-entry | 151174 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 16938 | 0 | 0 | 0 |
| 06-register-errors | 161690 | 13284 | 0 | 0 | 0 |

### Cleanup

Scratch accounts deleted: 16. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-01_13-59-07/` (git-ignored).


## Run 2 — Android emulator E2E run 2026-10-01_15-45-06

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

### Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `966ae9c` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-01T15:45:07.896Z – 2026-10-01T15:55:48.185Z |
| Recorded by | automated run started by Claude Code — not a named human |

### Flows × conditions

| Flow | Largest text (font_scale 2.0), Spanish | Dark mode + largest text (2.0), Spanish |
| --- | --- | --- |

### Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| largest-text | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |
| dark-largest-es | dark tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 17 screens sampled |

### Accessibility checks (view hierarchy)

Touch targets: every enabled clickable DineroQuest element fully on screen, at least 48×48 dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.

### Largest text (font_scale 2.0), Spanish

| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |
| --- | --- | --- | --- | --- | --- | --- |
| 01-language | 3 | none | none | none | none | — |
| 02-onboarding | 2 | none | none | none | none | — |
| 03-account-entry | 2 | none | none | none | none | — |
| 04-sign-in | 4 | none | none | none | none | — |
| 05-register | 7 | none | none | none | none | — |
| 06-register-errors | 7 | none | none | none | none | — |
| 07-path | 2 | none | none | none | none | — |
| 08-lesson-start | 2 | none | none | none | none | — |
| 09-question | 5 | none | none | none | none | — |
| 10-question-selected | 6 | none | none | none | none | — |
| 11-exit-dialog | 2 | none | none | none | none | — |
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-next-question | 5 | none | none | none | none | — |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-reasked | 5 | none | none | none | none | text + glyph |
| 16-complete | 1 | none | none | none | none | text + glyph |
| 17-path-complete | 2 | none | none | none | none | — |

### Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)

Pixels of each tour screen, in horizontal runs of at least 16 px (a drawn border or fill, not anti-aliasing), within one step per channel of each token value in that appearance, and of every retired value (light: `#1E8F67`, `#EAB308`; dark: none). The old boundaries are now `color.border.divider`, so they are expected.

### Largest text (font_scale 2.0), Spanish

| Screen | Primary `#0E8760` | Boundary `#948F88` | Divider `#E5E0D8` | Uncertain `#BC8600` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 158741 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 149221 | 0 | 0 | 0 | 0 |
| 03-account-entry | 151143 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 16938 | 0 | 0 | 0 |
| 06-register-errors | 161659 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 35 | 0 | 0 | 0 |
| 08-lesson-start | 140970 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 149660 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 118040 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 149221 | 0 | 1884 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 165650 | 0 | 1884 | 0 | 0 |
| 15-reasked | 0 | 18820 | 0 | 0 | 0 |
| 16-complete | 135115 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Dark mode + largest text (2.0), Spanish

| Screen | Primary `#56C89A` | Boundary `#6F6C65` | Divider `#48453E` | Uncertain `#F1C84B` | Retired values |
| --- | --- | --- | --- | --- | --- |
| 01-language | 158748 | 3764 | 0 | 0 | 0 |
| 02-onboarding | 149228 | 0 | 0 | 0 | 0 |
| 03-account-entry | 151174 | 0 | 0 | 0 | 0 |
| 04-sign-in | 0 | 11292 | 0 | 0 | 0 |
| 05-register | 9520 | 16938 | 0 | 0 | 0 |
| 06-register-errors | 161690 | 13284 | 0 | 0 | 0 |
| 07-path | 9520 | 0 | 0 | 0 | 0 |
| 08-lesson-start | 141022 | 9520 | 0 | 0 | 0 |
| 09-question | 0 | 18820 | 0 | 0 | 0 |
| 10-question-selected | 149793 | 11292 | 0 | 0 | 0 |
| 11-exit-dialog | 118092 | 0 | 3612 | 0 | 0 |
| 12-feedback-incorrect | 149228 | 0 | 1884 | 0 | 0 |
| 13-next-question | 0 | 18820 | 0 | 0 | 0 |
| 14-feedback-correct | 165657 | 0 | 1884 | 0 | 0 |
| 15-reasked | 14070 | 18820 | 0 | 0 | 0 |
| 16-complete | 135151 | 0 | 0 | 0 | 0 |
| 17-path-complete | 0 | 22804 | 0 | 0 | 0 |

### Cleanup

Scratch accounts deleted: 2. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-01_15-45-06/` (git-ignored).
