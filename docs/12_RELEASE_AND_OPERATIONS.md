# DineroQuest Release and Operations

**Version:** 0.2 · **Status:** ACTIVE — CANONICAL · **Updated:** 2026-09-10

## 1. Identity and environments

| Item | State | Record |
| --- | --- | --- |
| Public name / domain | INTENDED | DineroQuest / `dineroquest.com`; ownership and DNS unverified |
| Codename / repository | INTENDED | `dineroquest`; repository not established |
| iOS bundle ID | INTENDED | `com.hectoralexisdavila.dineroquest`; registration unverified |
| Android package | INTENDED | `com.hectoralexisdavila.dineroquest`; registration unverified |
| Expo slug / URL scheme | INTENDED | `dineroquest` / `dineroquest` |
| Environments | INTENDED | development, preview, production; distinct Supabase projects and secrets |
| EAS profiles/channels | INTENDED | development/development, preview/preview, production/production |

No Apple Developer, Google Play, Expo/EAS, Supabase, GitHub, secrets manager, crash tool, build, beta, or published policy is verified. See `OWNER_ACTIONS.md`.

## 2. Required operating controls

GitHub/CI: protected main branch, required review and passing test/lint/typecheck/build checks, migrations only through versioned files, no secrets in source. Credentials belong in platform-managed secrets; service-role and store credentials never enter the client bundle. Versioning uses semantic app version plus monotonically increasing iOS build number/Android version code.

Build promotion: development builds are internal; preview builds use preview channel; a release candidate has complete evidence, P0/P1 clear, privacy/store review current, and rollback/forward-fix plan. TestFlight and Google Play internal/closed testing precede external beta. Production release requires explicit human release approval, store compliance, current support/deletion URLs, and release evidence.

## 3. Privacy, analytics, support, incidents

App Privacy/Data Safety entries must match the shipping field inventory and DQ-DEC-003 analytics allowlist. Analytics is first-party only, 13-month retention, no tracking/ads, and needs legal/privacy review before beta. Crash/diagnostic tooling is **NOT ESTABLISHED** and may not transmit prohibited data.

Support, deletion resources, privacy policy, terms, and incident contact are **OWNER ACTION REQUIRED** before relevant release stage. Privacy incidents: contain access, preserve minimal evidence, assess affected data, obtain legal guidance, notify where required, and document corrective action. Use forward fix by default; rollback only when a known safe artifact/environment path exists. Every release evidence packet includes version/build, commit, environment, migration ledger, QA checklists, defect status, privacy/store review, approver, and changelog.

## 4. Release gates

No beta without legal/privacy review, complete beta plan, support route, device/two-account QA evidence, and no P0/P1 defects. No public launch without the nine-lesson curriculum floor, verified launch capabilities, published policies/deletion/support resources, accurate store disclosures, production ownership/credential evidence, and explicit human approval.
