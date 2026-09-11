-- =============================================================================
-- DineroQuest migration 202609100003 — attempts, answers, progress
--
-- Creates: public.lesson_attempts, public.attempt_answers, public.lesson_progress
-- Authority: 07_DATABASE_AND_PRIVACY.md sections 5.5, 5.6, 5.7, 6.1, 7.3
-- Slice boundary: DQ-DEC-006
--
-- These are learner-data tables. RLS is enabled AND forced here, in the same
-- migration that creates them (07 section 12.12).
--
-- Each table is SELECT-only for its owner. There is no INSERT, UPDATE, or
-- DELETE policy for any client role: every write happens through a controlled
-- operation in migration 202609100004 (07 section 6.2 rule 5).
--
-- DELIBERATE OMISSIONS, required by DQ-DEC-006:
--   lesson_attempts.xp_awarded -- no XP schema or logic in Slice 01
--   table public.activity_days -- streaks are not in Slice 01, and 07 section
--                                 5.8 permits but does not require the table
--   table public.support_requests -- DQ-CAP-042 is outside Slice 01, and
--                                 DQ-DEC-006 excludes support escalation
-- =============================================================================

-- -----------------------------------------------------------------------------
-- lesson_attempts
--
-- TERMINAL-ATTEMPT MODEL (DQ-DEC-001 and DQ-DEC-006): one allowance per
-- attempt. The first incorrect answer ends that attempt. Ending is recorded by
-- setting completed_at and threshold_met = false. There is no account-level
-- allowance column, because the allowance does not survive an attempt.
-- -----------------------------------------------------------------------------
create table public.lesson_attempts (
  id                         uuid        primary key default gen_random_uuid(),
  user_id                    uuid        not null references public.profiles (id) on delete cascade,
  lesson_id                  text        not null references public.lessons (id),
  content_version            integer     not null,
  language                   text        not null,
  total_questions            integer     not null,
  correct_answers            integer     not null default 0,
  wrong_answers              integer     not null default 0,
  threshold_met              boolean,
  started_at                 timestamptz not null default now(),
  completed_at               timestamptz,
  completion_idempotency_key uuid unique,
  constraint lesson_attempts_language_supported check (language in ('es', 'en')),
  constraint lesson_attempts_total_questions_positive check (total_questions > 0),
  constraint lesson_attempts_correct_non_negative check (correct_answers >= 0),
  constraint lesson_attempts_wrong_non_negative check (wrong_answers >= 0),
  constraint lesson_attempts_counts_within_total
    check (correct_answers + wrong_answers <= total_questions),
  -- DQ-DEC-001: at most one incorrect answer can be recorded, because the first
  -- one ends the attempt.
  constraint lesson_attempts_one_allowance_per_attempt check (wrong_answers <= 1)
);

comment on table public.lesson_attempts is
  'LEARNING. One server-authoritative attempt. DQ-DEC-001: one allowance per attempt; the first incorrect answer ends it. A retry is a new row.';
comment on column public.lesson_attempts.threshold_met is
  'Nullable on purpose. NULL = not yet evaluated; false = evaluated and not met. Collapsing them would make DQ-STATE-161 and DQ-STATE-072 indistinguishable in the data (07 section 5.5).';
comment on column public.lesson_attempts.completion_idempotency_key is
  'Unique. Duplicate protection for complete_lesson_attempt (DQ-CAP-021, 07 section 7.3).';

-- At most one incomplete attempt per learner per lesson (07 section 5.5).
create unique index lesson_attempts_one_open_per_lesson_idx
  on public.lesson_attempts (user_id, lesson_id)
  where completed_at is null;

create index lesson_attempts_user_lesson_idx
  on public.lesson_attempts (user_id, lesson_id);

alter table public.lesson_attempts enable row level security;
alter table public.lesson_attempts force row level security;

create policy lesson_attempts_select_own
  on public.lesson_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No INSERT/UPDATE/DELETE policy. Writes go through controlled operations only.
revoke all on table public.lesson_attempts from anon, authenticated;
grant select on table public.lesson_attempts to authenticated;

-- -----------------------------------------------------------------------------
-- attempt_answers
--
-- Primary key (attempt_id, question_id) is the idempotency guarantee for
-- submit_answer: a repeat cannot create a second row, so the controlled
-- operation returns the stored result (07 sections 5.6 and 7.3).
-- -----------------------------------------------------------------------------
create table public.attempt_answers (
  attempt_id            uuid        not null references public.lesson_attempts (id) on delete cascade,
  question_id           uuid        not null references public.questions (id),
  selected_option_index integer     not null,
  is_correct            boolean     not null,
  answered_at           timestamptz not null default now(),
  constraint attempt_answers_pkey primary key (attempt_id, question_id),
  constraint attempt_answers_selected_non_negative check (selected_option_index >= 0)
);

comment on table public.attempt_answers is
  'LEARNING. One row per answered question. is_correct is SERVER-COMPUTED ONLY; no client path writes this table.';

alter table public.attempt_answers enable row level security;
alter table public.attempt_answers force row level security;

-- Readable only through ownership of the parent attempt (07 section 6.1).
create policy attempt_answers_select_own
  on public.attempt_answers
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.lesson_attempts a
      where a.id = attempt_answers.attempt_id
        and a.user_id = (select auth.uid())
    )
  );

revoke all on table public.attempt_answers from anon, authenticated;
grant select on table public.attempt_answers to authenticated;

-- -----------------------------------------------------------------------------
-- lesson_progress
-- -----------------------------------------------------------------------------
create table public.lesson_progress (
  user_id                   uuid        not null references public.profiles (id) on delete cascade,
  lesson_id                 text        not null references public.lessons (id),
  best_correct_answers      integer     not null default 0,
  attempt_count             integer     not null default 0,
  is_completed              boolean     not null default false,
  first_completed_at        timestamptz,
  last_attempted_at         timestamptz not null default now(),
  completed_content_version integer,
  constraint lesson_progress_pkey primary key (user_id, lesson_id),
  constraint lesson_progress_best_non_negative    check (best_correct_answers >= 0),
  constraint lesson_progress_attempt_count_non_negative check (attempt_count >= 0),
  -- A completed lesson must record when and against which content version.
  constraint lesson_progress_completion_is_attributable
    check (
      (is_completed = false)
      or (first_completed_at is not null and completed_content_version is not null)
    )
);

comment on table public.lesson_progress is
  'LEARNING. Authoritative per-lesson progress (DQ-CAP-022). completed_content_version records what the learner actually completed, so a later revision can be evaluated rather than silently invalidating or silently preserving progress.'
;

alter table public.lesson_progress enable row level security;
alter table public.lesson_progress force row level security;

create policy lesson_progress_select_own
  on public.lesson_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No INSERT/UPDATE/DELETE policy: progress is written only by the controlled
-- operations (07 section 11, threat 5; negative tests 10 and 12).
revoke all on table public.lesson_progress from anon, authenticated;
grant select on table public.lesson_progress to authenticated;
