# Two-Account QA Checklist

**Status:** physical devices — NOT EXECUTED. Android emulator (automated) — run `2026-09-30_10-59-12` at `0c72b71`, one emulator, recorded in its column; development evidence only, not two-account evidence (`DQ-AI-013`).
**Scope:** Controlled Slice 01 (`CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md` section 7: "Two-account QA checklist evidence for attempted cross-account read/write denial").
**Prepared by:** Claude Code, `DQ-AI-012`. Claude Code cannot run it or record a result (`11_TEST_STRATEGY.md` section 3.2 rule 6).

Full MVP scope (not all applicable to Slice 01): no cross-account data on sign-in/out/switch; concurrent lesson completion; deletion isolation; stale/offline cache isolation; session expiry; RLS denial; and same-account two-device convergence. Record build, environment, accounts, result, evidence, reviewer, and date.

## How to read this

- `11_TEST_STRATEGY.md` section 5.2 requires **two real accounts on two physical devices**. This script uses the owner's **iPhone 13 Pro Max** plus a second device. Until a second physical phone is available, the second device is the **Android emulator**; a result that depends on the emulator is recorded in the **Android emulator (automated)** column and is **not** two-account device evidence.
- Slice 01 has **no sign-out control and no account deletion** (`DQ-DEC-006`). "Sign out" below means deleting and reinstalling Expo Go on the iPhone, or `adb shell pm clear host.exp.exponent` on the emulator; the account stays on the server. Deletion checks are **not applicable** to Slice 01 and are listed as such.
- Accounts: **A** = `qa-ios-es@example.test`, **B** = `qa-ios-en@example.test` (created in `DEVICE_QA_CHECKLIST.md` Parts 1 and 4). If you run this first, register them as described there.
- Database-level denial (`07_DATABASE_AND_PRIVACY.md` section 6.3) is covered by the automated pgTAP suite `supabase/tests/02_rls_negative.test.sql` (21 assertions, 155/155 across all suites at `DQ-AI-012`). That is automated `RLS` evidence, not this checklist.

## Evidence record (`11_TEST_STRATEGY.md` section 3.1)

| Field | Value |
| --- | --- |
| Capability IDs | `DQ-CAP-032` (account isolation), `DQ-CAP-034` (server authority), `DQ-CAP-021` (completion persistence) |
| Verification type | Two-account |
| Commit SHA | |
| Build identifier and EAS profile | Expo Go + Metro dev server; no EAS profile |
| Environment | development — local Supabase |
| Devices and OS versions | iPhone 13 Pro Max, iOS ___; second device: ___ |
| Account state | two-account (A, B) |
| Language | A Spanish, B English |
| Date | |
| Result (overall) | |
| Recorded by (named human) | |

## Script (about 25 minutes)

| # | Do this | Expected (state) | Result — iPhone + second physical device | Android emulator (automated) |
| --- | --- | --- | --- | --- |
| T1 | iPhone: signed in as **A**. Second device: signed in as **B**. Both on the path. | A sees A's progress; B sees B's. Neither shows the other's name anywhere (Slice 01 shows no display name at all) (`DQ-STATE-021`). | | not automated (one emulator) |
| T2 | On A's device, complete the lesson (if not already complete). On B's device, tap **Refresh** / **Actualizar**. | B's path is unchanged: the lesson is **not** completed for B (`DQ-CAP-032`). | | pass — flow 09 (es, en): B not completed after A completed; database: A completed, B not |
| T3 | Both start the lesson at the same moment and both finish it with all correct answers. | Two independent completions; each sees "Lesson complete!" / "¡Lección completada!" and its own path completed; neither reports an error (`DQ-STATE-160`). | | not automated |
| T4 | On the iPhone, "sign out" (reinstall Expo Go), then sign in as **B**. Watch the screen closely during sign-in. | No frame of A's progress, name, or language appears at any point; the app switches to B's language (`DQ-STATE-128`, `132`). | | pass — flow 09 (es, en): sign-in as B shows none of A's completion (single frames not inspected) |
| T5 | With VoiceOver on (triple-click), swipe through B's path on the iPhone. | Nothing of A's is in the accessibility tree (`DQ-STATE-185`). Turn VoiceOver off. | | n/a (human) |
| T6 | Reinstall Expo Go, sign in as **A** again. | A's path shows A's own completion (`DQ-CAP-021`). | | pass — flow 09 (es, en) |
| T7 | Quickly repeat T4 and T6 (A → B → A). | No frame of the wrong account's data at any step (`DQ-STATE-128`). | | pass — flow 09 (es, en): B → A → B on one emulator (single frames not inspected) |
| T8 | After A has used the iPhone, "sign out" (reinstall Expo Go), go through language and onboarding to the sign-in screen, then turn Airplane Mode on. | Sign-in is unavailable with the connection reason, and nothing of A's appears anywhere on the signed-out device (`DQ-STATE-105`; `08` section 10 rule 4). Turn Airplane Mode off. | | pass — flow 07, all 6 conditions: signed-out entry offline shows no account content |
| T9 | Same account on two devices: sign in as **A** on both. Complete the lesson on one (a wrong answer no longer ends it, `DQ-DEC-015`: continue, answer the returned question, and complete); on the other, bring the app to the foreground or tap **Refresh**. | The other device shows A's completion after foreground return or refresh — not instantly — and may say "Your path was updated with your latest progress." (`08` section 11; `DQ-STATE-117`, `119`). | | not automated (needs two devices) |
| T10 | Session expiry mid-flow. | **Not run in Slice 01 by hand**: the local session lasts an hour and cannot be expired on demand from the device. Record `not run`. | not run | |
| T11 | Delete account A; use B. | **Not applicable**: account deletion is excluded from Slice 01. | n/a | n/a |
| T12 | Delete A; relaunch A's device. | **Not applicable** (`DQ-STATE-131` is outside Slice 01). | n/a | n/a |

## After the run

The scratch accounts remain in the local database. Claude Code can delete them by the `qa-*@example.test` pattern without touching the owner's account. No row here changes `05_FEATURE_LEDGER.md` until a named human records a complete evidence record on two physical devices.
