# Android emulator E2E run 2026-10-05_20-19-42

**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.

## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)

| Field | Value |
| --- | --- |
| Commit | `cda0331` (working tree not clean) |
| Build identifier and EAS profile | Expo Go + Metro dev server (no EAS profile); Expo SDK 57.0.21; Expo Go 57.0.9 |
| Environment | development — local Supabase; app URL `exp://127.0.0.1:8081` |
| Platform and OS | Android 17 (API 37) |
| Device | Emulator `Pixel_8` (sdk_gphone16k_x86_64), Physical density: 420 — not a physical device |
| Account state | new scratch accounts per condition (`e2e%@example.test`), deleted after the run |
| Tooling | Maestro 2.11.0 |
| Date | 2026-10-05T20:19:45.181Z – 2026-10-05T20:35:24.064Z |
| Recorded by | automated run started by Claude Code — not a named human |

## Flows × conditions

| Flow | Reduced motion (animation scales 0), Spanish |
| --- | --- |
| 02 | pass (123s) |
| 04 | pass (54s) |
| 05 | pass (78s) |
| 06 | pass (23s) |
| 07 | pass (109s) |
| 10 | pass (80s) |
| 11 | pass (187s) |

## Cross-checks (database and rendered colour)

| Condition | Check | Result | Detail |
| --- | --- | --- | --- |
| reduced-motion | re-ask: B completed in one attempt; each (question, round) recorded once | pass | completed=true; attempts=1; duplicate (attempt, question, round): 0 |
| reduced-motion | flow 11 setup: account B energy set to 0 by SQL (scratch account only) | pass | balance 0 |
| reduced-motion | light tokens render at their DQ-DEC-009/014 values; retired values absent | pass | 19 screens sampled |
| reduced-motion | energy chip in the same place on path, lesson start, question (DQ-DEC-019) | pass | 07-path: right 1038, centre 227; 08-lesson-start: right 1038, centre 227; 09-question: right 1038, centre 227 |

## Accessibility checks (view hierarchy)

Touch targets: every enabled clickable DineroQuest element fully on screen, at least 48×48 dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.

### Reduced motion (animation scales 0), Spanish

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

## Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)

Pixels of each tour screen, in horizontal runs of at least 16 px (a drawn border or fill, not anti-aliasing), within one step per channel of each token value in that appearance, and of every retired value (light: `#1E8F67`, `#EAB308`; dark: none). The old boundaries are now `color.border.divider`, so they are expected.

### Reduced motion (animation scales 0), Spanish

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

## Cleanup

Scratch accounts deleted: 3. Other accounts before/after: 8/8 (unchanged). Device settings restored: `{"fontScale":"1.0","night":"Night mode: no","animator":"1","transition":"1","window":"1"}`.

Screenshots, hierarchy dumps, and Maestro logs: `e2e-evidence/2026-10-05_20-19-42/` (git-ignored).
