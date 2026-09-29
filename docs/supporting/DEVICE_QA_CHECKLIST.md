# Device QA Checklist

Not yet executed. Before beta, record build, device/OS, language, account state, reviewer, date, and pass/fail for: clean install; auth; core lesson loop; offline/reconnect; keyboard; safe areas; small/large text; light/dark; reduced motion; VoiceOver/TalkBack; Spanish/English; rotation; and error/reconciliation states.

## Informal observations — not evidence

An observation below is recorded so that it is not lost. It is **not** an evidence record under `11_TEST_STRATEGY.md` section 3.1, it does not execute any item of this checklist, and it changes no capability status.

| Date | Reported by | What was reported | What was not supplied |
| --- | --- | --- | --- |
| 2026-09-29 | Hector Davila (Product Owner) | After Slice 01 Step 5 (`82cc5bb`), opened the app on an iPhone in Expo Go against the local Supabase stack; the Step 5 flow "appeared fine" in initial use. | A documented pass or fail for any specific case (wrong answer, retry, restoration, offline, accessibility, two-account); build identifier; iPhone model and iOS version; language; account state. |

## Targeted Slice 01 Step 5 checks — pending

Each needs a result recorded with the section 3.1 fields (commit, build, device, iOS version, language, account state, date, result, recorded by). Run each in Spanish and in English.

1. Selection does not submit; "Check answer" is disabled with its reason until an option is chosen.
2. A wrong answer shows the incorrect result and explanation, ends the attempt, and the ended screen states the correct count.
3. "Try again" starts a new attempt at question 1.
4. A perfect run shows "Lesson complete!"; the path then shows the lesson as Completed.
5. Force-quit and relaunch: the lesson is still Completed. Slice 01 has no sign-out control, so restoration after sign-in is checked by deleting and reinstalling Expo Go, then signing in again: the lesson is still Completed.
6. Leave after answering one question: the exit confirmation appears; reopening the lesson resumes at the next question.
7. Airplane mode on the lesson start screen and on a question: start and submit are blocked with the connection message; nothing is sent.
8. Airplane mode after tapping "Check answer" (uncertain outcome): the checking state appears, and turning the connection back on reconciles to the recorded result without a duplicate.
9. VoiceOver: the lesson start, each option's selected state, the answer result with its explanation, and the completion are announced.
10. Largest text size and dark mode: no clipped text or hidden action on the path, a question, feedback, or completion.
11. Reduce Motion on: lesson transitions do not animate, and nothing is lost.
12. Two accounts on two devices: neither sees the other's completion (`TWO_ACCOUNT_QA_CHECKLIST.md`).
