# Analytics and Diagnostics — Beta Proposal

**Status:** PROPOSAL (`DQ-DEC-023` item 7); diagnostics **direction ACCEPTED** (`DQ-DEC-024`): platform crash
reports plus the `error_shown` event, no separate custom error record (section B4). **No collection is enabled,
and none may be** until the required configuration, the legal/privacy review that `DQ-DEC-003` requires
(OA-003), and the owner's approval are recorded. Claude Code may prepare the analytics implementation with
collection disabled.
**Prepared by:** Claude Code (`DQ-AI-026`). **Governing:** `DQ-DEC-003` (nine events, 13-month retention, no
separate consent screen, legal review before beta); `02` `DQ-CAP-033`, `040`, `041`, `044`; `07` section 3;
`12` section 3.

## Part A — Minimal analytics

### A1. Approach: derive four measures, emit five events

Four of the nine approved events duplicate facts the app already records as authoritative learning data. They are
**derived** by query, not emitted, so nothing new is collected for them. The other five have no existing record
and are **emitted** as first-party events.

### A2. Derived measures (no new collection)

| `DQ-DEC-003` event | Derived from | Fields used | Purpose (Charter section 8) |
| --- | --- | --- | --- |
| `registration_completed` | `profiles` | `created_at`, `language` | Funnel entry; language mix |
| `lesson_started` | `lesson_attempts` | `lesson_id`, `content_version`, `language`, `started_at` (unit from `lessons.unit_id`) | Engagement with the path |
| `question_answered` | `attempt_answers` | `question_id`, `is_correct`, `round`, `answered_at` | **Comprehension**: which questions confuse; re-asks per question |
| `lesson_attempt_ended` | `lesson_attempts` | `threshold_met`, `correct_answers`, `total_questions`, `started_at`, `completed_at`; "abandoned" = an open attempt untouched for 7 days (PROPOSED) | Completion and frustration; the `DQ-CAP-030` and energy hypotheses |

**Review point:** these records are kept for the life of the account under `07`, not 13 months. Using them for
product measurement is a purpose the privacy policy must disclose; the reviewer must confirm this use and whether
the 13-month limit should apply to the measurement queries.

### A3. Emitted events

Every event also carries, set by the server: the pseudonymous account identifier (the account's UUID, never the
email or name), the server timestamp, and from the client the language, app version, platform (`ios`/`android`),
and environment. **Never on any event:** prompt, option, or explanation text; answer text; display name; email;
IP-derived location; advertising identifier; device identifiers.

| Event | Properties (exactly these) | When | Purpose |
| --- | --- | --- | --- |
| `app_opened` | `is_first_open` (bool), `days_since_last_open` (int, computed by the server from the previous event; the client sends nothing for it) | The app comes to the foreground signed in, at most once per 30 minutes | **Voluntary return** without reminders |
| `onboarding_completed` | `language`, `was_skipped` (bool) | Onboarding finishes | Comprehension of entry |
| `explanation_viewed` | `question_id`, `dwell_seconds` (int, capped at 600) | The learner closes an explanation they opened ("¿Por qué?") | Whether explanations are read |
| `error_shown` | `error_code` (from the app's error taxonomy), `screen_id` (a `DQ-SCR-###` id) | An error state is shown to the learner | Critical-failure diagnosis (also Part B) |
| `support_submitted` | `category` (fixed list from `DQ-SCR-023`) | A support request is sent | Trust and friction |

### A4. Implementation, prepared with collection off

- **Server:** `analytics_events` (RLS forced; no client select, insert, update, or delete) written only by
  `record_event(name, properties)`, a security-definer function that rejects any name outside the five, any
  property outside that event's list, and any value of the wrong type or over its length. A server-side setting,
  **off by default**, makes the function return `disabled` and write nothing.
- **Client:** a `track()` call that is a no-op unless a build-time flag is on (**off by default**), sends
  best-effort, never retries, and never stores events on the device.
- **Retention and deletion:** a scheduled purge after 13 months; events are deleted with the account.
- **Turning it on** needs three things: the owner's approval, a dated OA-003 review, and the privacy policy and
  store labels (`DQ-CAP-044`) updated to match. Then both switches.
- **Tests:** an event that is off writes nothing; an unknown name or property is refused; a client cannot read or
  write the table; the purge removes only expired rows; deletion removes the account's events.

### A5. Outstanding for the legal/privacy review (OA-003)

1. No separate in-app consent screen (`DQ-DEC-003`): confirm, or a consent state is added to `04` before beta.
2. Deriving measures from learning records (A2) and the retention that applies to them.
3. The pseudonymous identifier: it is linkable to the account, so it is personal data; confirm the disclosure.
4. Store disclosures (`DQ-CAP-044`) worded to match exactly what is enabled.

## Part B — Crash and error diagnostics

### B1. Platform crash reports (no code, no new processing by DineroQuest)

| | iOS (TestFlight / App Store Connect) | Android (Google Play Console, Android vitals) |
| --- | --- | --- |
| **What** | Native crash reports: the crashing thread's stack, device model, iOS version, app version and build | Crashes and "app not responding" reports: stack trace, device model, Android version, app version |
| **From whom** | Testers and users whose device is set to share crash data with developers; TestFlight testers can also send a crash report with a comment | Users who allow usage and diagnostics sharing |
| **Stored** | By Apple, under Apple's terms and retention | By Google, under Google's terms and retention |
| **Access** | App Store Connect team members with the needed role (the owner) | Play Console users with the needed permission (the owner) |
| **Cost** | Included in the developer membership | Included in the developer account |
| **Sensitive data** | Stack frames and device facts; no app content | Same |
| **Limit** | A JavaScript error the app handles (shows an error state) is not a crash and does not appear; an unhandled one appears with little JavaScript detail | Same |

The reviewer should confirm how these are described in the privacy policy and store labels.

### B2. A custom error record — and why `error_shown` may make it unnecessary

A separate custom record would hold, per error: an error code from the app's taxonomy, the JavaScript error's
class name (for example `TypeError`), the route **pattern** (for example `/lesson/[id]/question`, never the
filled-in path), app version and build, platform and OS major version, environment, a random per-launch
correlation ID (**not** the account ID), and the server time. It would **exclude** the error message (it can
contain typed input or an email), stack traces, any user input, lesson content, answers, names, and emails; IP
addresses would not be stored in the table (the hosted API's own request logs keep them under Supabase's log
retention, which must be disclosed). Storage: a table in the same Supabase project, written by one validating
function (allowlisted codes, pattern-checked route, length caps, about 20 per launch), readable only by the
owner through the dashboard; **90-day** retention; **no added cost** within the existing plan.

But the already-approved **`error_shown` event (A3)** records the error code and the screen whenever the learner
sees an error, under the same review, retention, and switches. Together with B1 it covers what a beta needs: which
error, where, how often, on which version.

### B3. Recommendation — the smallest useful option

**Platform crash reports (B1) plus the `error_shown` event (A3). No separate custom record and no third-party SDK
for the beta.** That adds no new processor, no new table beyond the analytics one, and no cost, and it meets
`DQ-CAP-040`'s "critical failures can be diagnosed" for a 15–25 person beta where testers can also describe what
happened. Add the B2 record only if the beta shows errors that `error_shown` cannot explain (an unhandled error
with no screen); revisit a third-party SDK (for example Sentry) before public launch.

Nothing in B is enabled: B1 starts only when builds reach TestFlight and Play testing; `error_shown` is off with
the rest of analytics.

### B4. Accepted direction (`DQ-DEC-024`, 2026-11-09) — what each part collects, who sees it, what controls it

The owner accepted **B1 + `error_shown`** as the initial direction instead of the B2 custom record. Collection
stays off until configuration, the OA-003 review, and the owner's approval are complete.

| | Platform crash reports — iOS | Platform crash reports — Android | `error_shown` (first-party event) |
| --- | --- | --- | --- |
| **Collects** | For a native crash: the crashing thread's stack frames, device model, iOS version, app version and build, crash time; with TestFlight feedback, the tester's optional comment and screenshot | For a crash or "app not responding": stack trace, device model, Android version, app version and build, time | `error_code` and `screen_id`, plus the common fields in A3: pseudonymous account UUID, server time, language, app version, platform, environment. Never message text, input, content, name, email, IP-derived location, or device or advertising identifiers |
| **Does not collect** | App content, answers, names, emails (none are in a stack frame) | Same | Everything not listed; the server refuses any other property |
| **Who can access** | People on the Apple Developer team with an App Store Connect role that includes app analytics or TestFlight (today: the owner only) | Play Console users with "View app information" / Android vitals access (today: the owner only) | Whoever can query the Supabase project's database: the project owner through the dashboard (no client role can read the table; RLS forced, no select grant) |
| **Stored and retained** | By Apple, under Apple's terms and retention | By Google, under Google's terms and retention | `analytics_events` in DineroQuest's Supabase project; purged after 13 months (`DQ-DEC-003`); deleted with the account |
| **Settings that control collection** | On the device: Settings › Privacy & Security › Analytics & Improvements › "Share With App Developers" (the tester's choice). For TestFlight crash feedback, the tester's prompt choice. DineroQuest adds no SDK and no code | On the device: the "Usage & diagnostics" sharing setting (the tester's choice). DineroQuest adds no SDK and no code | **Two switches, both off by default:** a server-side setting that makes `record_event` write nothing, and a build-time client flag that makes `track()` a no-op. Both must be on for anything to be stored |
| **Starts when** | Only once builds are distributed through TestFlight (WP11, owner-approved) | Only once builds are distributed through Play testing (WP11, owner-approved) | Only after the three conditions in A4 and the owner turning both switches on |
| **Cost** | None beyond the developer membership | None beyond the developer account | None within the existing Supabase plan |
| **Still to do before beta** | Describe in the privacy policy and the App Store privacy label (`DQ-CAP-044`) | Describe in the privacy policy and the Play data-safety form | Build it switched off (WP10), test it, have OA-003 review it, and then decide to switch it on |

**Not chosen for now:** the B2 custom error record (revisit only if the beta shows unhandled errors that
`error_shown` cannot place) and any third-party SDK such as Sentry (revisit before public launch).
