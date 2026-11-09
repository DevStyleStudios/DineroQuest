# DQ-AI-016 Android emulator E2E (DQ-DEC-013, DQ-DEC-014 baseline before energy)

Run `2026-10-01_12-54-51` at `103872b`, clean working tree, run on 2026-10-01 during `DQ-AI-017`. **Baseline Spanish and baseline English: every flow passed (9/9 each), the tour checked 16/16 screens in each, and all 8 cross-checks passed**, including the light token census for `DQ-DEC-014` and flow 05 asserting the locked options after a mistake. In **largest text**, flows 02, 04, 05, 06 and 07 passed; the run then aborted in that condition's tour when `adb shell uiautomator dump` was killed on the emulator (exit 137) — tooling, not the app — so that condition is not in the tables below, and **dark, reduced motion, and dark + largest text were not run at this commit**. An earlier attempt (`2026-10-01_12-39-27`) aborted the same way in baseline Spanish when the adb daemon stopped responding, after flows 02–09 had passed; flow 01 had timed out during Metro's first cold bundle (125 s). The energy build (`DQ-AI-017`) is run over all six conditions and re-exercises the `DQ-DEC-013`/`014` behaviour. Emulator-verified, not physical-device-verified.

---

# Android emulator E2E run 2026-10-01_12-54-51

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `103872b` |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-01T12:54:52.360Z – 2026-10-01T13:30:38.868Z |
| Recorded by | automated run started by Claude Code — not a named human |

## Flows × conditions

| Flow | Baseline, Spanish | Baseline, English |
| --- | --- | --- |
| 01 | pass (28s) | pass (28s) |
| 02 | pass (68s) | pass (69s) |
| 03 | pass (43s) | pass (44s) |
| 04 | pass (51s) | pass (49s) |
| 05 | pass (76s) | pass (78s) |
| 06 | pass (26s) | pass (25s) |
| 07 | pass (106s) | pass (107s) |
| 08 | pass (92s) | pass (92s) |
| 09 | pass (139s) | pass (125s) |

## Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| baseline-es | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-es | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-es | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-es | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 16 screens sampled |
| baseline-en | uncertain-status border renders at #BC8600 (DQ-DEC-009) | pass | 9520 px at #BC8600; 0 px at the retired #EAB308 |
| baseline-en | uncertain outcome recorded exactly once | pass | answers 2 -> 3; duplicate (attempt, question) pairs: 0 |
| baseline-en | two accounts: A completed, B not; each owns only its own rows | pass | A completed=true, attempts/progress=1/1; B completed=false, attempts/progress=2/1 |
| baseline-en | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 16 screens sampled |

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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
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
| 12-feedback-incorrect | 2 | none | none | none | none | text + glyph |
| 13-attempt-ended | 2 | none | none | none | none | text + glyph |
| 14-feedback-correct | 2 | none | none | none | none | text + glyph |
| 15-complete | 1 | none | none | none | none | text + glyph |
| 16-path-complete | 2 | none | none | none | none | — |

## Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)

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
| 12-feedback-incorrect | 145734 | 7528 | 3768 | 0 | 0 |
| 13-attempt-ended | 7528 | 0 | 0 | 0 | 0 |
| 14-feedback-correct | 161010 | 11292 | 3768 | 0 | 0 |
| 15-complete | 119422 | 0 | 0 | 0 | 0 |
| 16-path-complete | 0 | 22804 | 0 | 0 | 0 |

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
| 12-feedback-incorrect | 146031 | 7528 | 3768 | 0 | 0 |
| 13-attempt-ended | 7528 | 0 | 0 | 0 | 0 |
| 14-feedback-correct | 161307 | 11292 | 3768 | 0 | 0 |
| 15-complete | 121832 | 0 | 0 | 0 | 0 |
| 16-path-complete | 0 | 22804 | 0 | 0 | 0 |


**Run aborted:** Command failed: C:\Users\hecto\AppData\Local\Android\Sdk\platform-tools\adb.exe shell uiautomator dump /sdcard/dq-e2e-ui.xml

## Cleanup

Scratch accounts deleted: 8. Other accounts before/after: 2/2 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1.0","window":"1.0"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-01_12-54-51/` (git-ignored).
