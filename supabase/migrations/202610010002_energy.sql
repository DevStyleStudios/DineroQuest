-- =============================================================================
-- DineroQuest migration 202610010002 — energy replaces the one-mistake attempt
--
-- Authority: DQ-DEC-015 (Product Owner, approved 2026-10-01) and its scope-change
-- record docs/supporting/SCOPE_CHANGE_DQ-DEC-015_ENERGY.md; 07_DATABASE_AND_PRIVACY.md
-- sections 5.5, 5.6, 5.9, 8 and 13 as amended by that decision.
-- Supersedes, for Slice 01: DQ-DEC-001 (one mistake ends the attempt) and DQ-DEC-002
-- (no refill). Forward fix by new migration; earlier migrations are not edited
-- (07 section 12.4).
--
-- THE RULES (DQ-DEC-015 element 2):
--   pool      25 per account; an account with no row is full (lazy creation)
--   cost      1 per answer recorded; a wrong answer costs 1 more. Never below 0:
--             a wrong answer with 1 left takes the balance to 0, it is not refused
--   refill    +1 per 30 minutes of SERVER time, up to 25; the remainder carries
--   gate      at 0, no attempt can be started or resumed and no answer recorded
--   mistakes  a wrong answer no longer ends the attempt; the question returns after
--             the first pass, and again, until it is answered correctly
--   complete  when every question has been answered correctly once
--
-- WHAT THE CLIENT CAN DO. Nothing new. learner_energy is SELECT-own with no write
-- policy; every change happens inside the SECURITY DEFINER operations below, which
-- read the time from the database (now()), never from a parameter. The helpers
-- that take a time as a parameter live in the `private` schema, which no client
-- role can use, so the refill arithmetic is testable without being forgeable.
--
-- Unchanged: completing costs nothing, and an attempt whose questions are all
-- answered correctly can still be completed at 0 energy.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- private schema: server-only helpers. No client role has USAGE.
-- -----------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- learner_energy
-- -----------------------------------------------------------------------------
create table public.learner_energy (
  user_id     uuid        primary key references public.profiles (id) on delete cascade,
  balance     integer     not null,
  -- The time `balance` was last settled. Below the maximum, refill accrues from
  -- here; at the maximum it is simply the last settlement.
  computed_at timestamptz not null default now(),
  constraint learner_energy_balance_range check (balance between 0 and 25)
);

comment on table public.learner_energy is
  'LEARNING. Account-level energy (DQ-DEC-015). Server-authoritative; written only by controlled operations. No row = full (25).';
comment on column public.learner_energy.computed_at is
  'Server time the balance was last settled. Refill (+1 per 30 min) accrues from here; the remainder carries over.';

alter table public.learner_energy enable row level security;
alter table public.learner_energy force row level security;

create policy learner_energy_select_own
  on public.learner_energy
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No INSERT/UPDATE/DELETE policy: the absence of a client write path is the control
-- (see the operational note in 202609100004).
revoke all on table public.learner_energy from anon, authenticated;
grant select on table public.learner_energy to authenticated;

-- -----------------------------------------------------------------------------
-- attempt_answers: a question may now be answered more than once in an attempt.
-- `round` is that answer's number for its question (1 on the first pass). The
-- primary key (attempt_id, question_id, round) stays the idempotency guarantee:
-- a repeat of the same round cannot create a second row.
-- -----------------------------------------------------------------------------
alter table public.attempt_answers
  add column round integer not null default 1;

alter table public.attempt_answers
  add constraint attempt_answers_round_positive check (round >= 1);

alter table public.attempt_answers drop constraint attempt_answers_pkey;
alter table public.attempt_answers
  add constraint attempt_answers_pkey primary key (attempt_id, question_id, round);

comment on column public.attempt_answers.round is
  'The answer''s number for its question in this attempt: 1 on the first pass, 2+ when a missed question is asked again (DQ-DEC-015).';

-- -----------------------------------------------------------------------------
-- lesson_attempts: a wrong answer no longer ends the attempt, so the one-allowance
-- and counts-within-total constraints no longer describe the data.
-- correct_answers now counts questions answered correctly (at most once each);
-- wrong_answers counts wrong submissions, without limit.
-- -----------------------------------------------------------------------------
alter table public.lesson_attempts drop constraint lesson_attempts_one_allowance_per_attempt;
alter table public.lesson_attempts drop constraint lesson_attempts_counts_within_total;
alter table public.lesson_attempts
  add constraint lesson_attempts_correct_within_total check (correct_answers <= total_questions);

comment on table public.lesson_attempts is
  'LEARNING. One server-authoritative attempt. DQ-DEC-015: a wrong answer costs energy and the question returns; the attempt completes when every question is answered correctly. Attempts ended under DQ-DEC-001 keep threshold_met = false.';

-- =============================================================================
-- Energy arithmetic (private)
-- =============================================================================

-- The refill rule, as a pure function of the stored pair and a time.
create or replace function private.energy_settled(
  p_balance     integer,
  p_computed_at timestamptz,
  p_now         timestamptz
)
returns table (balance integer, computed_at timestamptz)
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_max      constant integer  := 25;
  v_interval constant interval := interval '30 minutes';
  v_units    integer;
  v_new      integer;
begin
  if p_balance >= v_max then
    return query select v_max, p_now;
    return;
  end if;

  -- A clock that reads earlier than the last settlement accrues nothing.
  if p_now <= p_computed_at then
    v_units := 0;
  else
    v_units := floor(extract(epoch from (p_now - p_computed_at)) / extract(epoch from v_interval))::integer;
  end if;

  v_new := least(v_max, greatest(p_balance, 0) + v_units);

  if v_new >= v_max then
    return query select v_max, p_now;
  else
    -- The part of an interval already waited carries over.
    return query select v_new, p_computed_at + v_units * v_interval;
  end if;
end;
$$;

-- The client-facing view of a settled pair.
create or replace function private.energy_json(
  p_balance     integer,
  p_computed_at timestamptz,
  p_now         timestamptz
)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'balance',        p_balance,
    'max',            25,
    'next_refill_at', case when p_balance < 25 then p_computed_at + interval '30 minutes' end,
    'server_now',     p_now
  );
$$;

-- Read without writing. An account with no row is full.
create or replace function private.energy_read(p_user_id uuid, p_now timestamptz)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_row public.learner_energy%rowtype;
  v_set record;
begin
  select * into v_row from public.learner_energy where user_id = p_user_id;
  if not found then
    return private.energy_json(25, p_now, p_now);
  end if;
  select * into v_set from private.energy_settled(v_row.balance, v_row.computed_at, p_now);
  return private.energy_json(v_set.balance, v_set.computed_at, p_now);
end;
$$;

-- Lock the learner's row for this transaction and return it settled at p_now.
-- Creates the row (full) on first use. The settled values are written back, so the
-- stored pair is always a valid starting point for the next refill.
create or replace function private.energy_lock(p_user_id uuid, p_now timestamptz)
returns public.learner_energy
language plpgsql
set search_path = ''
as $$
declare
  v_row public.learner_energy%rowtype;
  v_set record;
begin
  insert into public.learner_energy (user_id, balance, computed_at)
  values (p_user_id, 25, p_now)
  on conflict (user_id) do nothing;

  select * into v_row from public.learner_energy where user_id = p_user_id for update;

  select * into v_set from private.energy_settled(v_row.balance, v_row.computed_at, p_now);

  update public.learner_energy
     set balance = v_set.balance, computed_at = v_set.computed_at
   where user_id = p_user_id
  returning * into v_row;

  return v_row;
end;
$$;

-- Spend from a locked, settled row. Never below zero. Spending from a full pool
-- starts the refill clock now (the settled computed_at of a full pool is p_now).
create or replace function private.energy_spend(p_user_id uuid, p_cost integer, p_now timestamptz)
returns public.learner_energy
language plpgsql
set search_path = ''
as $$
declare
  v_row public.learner_energy%rowtype;
begin
  v_row := private.energy_lock(p_user_id, p_now);

  update public.learner_energy
     set balance = greatest(0, v_row.balance - p_cost)
   where user_id = p_user_id
  returning * into v_row;

  return v_row;
end;
$$;

-- =============================================================================
-- The question queue (private)
--
-- The server alone decides what is asked next, from the recorded answers:
--   1. first pass: the first question, in lesson order, with no answer yet (round 1);
--   2. then: of the questions not yet answered correctly, the one whose latest
--      answer is oldest (so missed questions return in the order they were missed),
--      at its next round;
--   3. none left: null — every question has been answered correctly.
-- =============================================================================
create or replace function private.attempt_next(p_attempt_id uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_attempt public.lesson_attempts%rowtype;
  v_next    record;
begin
  select * into v_attempt from public.lesson_attempts where id = p_attempt_id;
  if not found then
    return null;
  end if;

  select q.id as question_id, 1 as round into v_next
  from public.questions q
  where q.lesson_id = v_attempt.lesson_id
    and q.content_version = v_attempt.content_version
    and not exists (
      select 1 from public.attempt_answers aa
      where aa.attempt_id = p_attempt_id and aa.question_id = q.id
    )
  order by q.order_index
  limit 1;

  if found then
    return jsonb_build_object('question_id', v_next.question_id, 'round', v_next.round);
  end if;

  select q.id as question_id,
         max(aa.round) + 1 as round
    into v_next
  from public.questions q
  join public.attempt_answers aa
    on aa.attempt_id = p_attempt_id and aa.question_id = q.id
  where q.lesson_id = v_attempt.lesson_id
    and q.content_version = v_attempt.content_version
  group by q.id, q.order_index
  having not bool_or(aa.is_correct)
  order by max(aa.answered_at), q.order_index
  limit 1;

  if found then
    return jsonb_build_object('question_id', v_next.question_id, 'round', v_next.round);
  end if;

  return null;
end;
$$;

-- Distinct question identifiers with at least one recorded answer, in the order
-- each was first answered.
create or replace function private.attempt_answered_ids(p_attempt_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(question_id order by first_at), '[]'::jsonb)
  from (
    select aa.question_id, min(aa.answered_at) as first_at
    from public.attempt_answers aa
    where aa.attempt_id = p_attempt_id
    group by aa.question_id
  ) s;
$$;

-- Every recorded answer, in the order it was recorded.
create or replace function private.attempt_answers_json(p_attempt_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('question_id', aa.question_id, 'round', aa.round, 'is_correct', aa.is_correct)
      order by aa.answered_at, aa.round
    ),
    '[]'::jsonb
  )
  from public.attempt_answers aa
  where aa.attempt_id = p_attempt_id;
$$;

revoke all on all functions in schema private from public, anon, authenticated;

-- =============================================================================
-- get_energy() — new read
-- =============================================================================
create or replace function public.get_energy()
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;
  return jsonb_build_object('status', 'ok', 'energy', private.energy_read(v_user_id, now()));
end;
$$;

comment on function public.get_energy() is
  'The caller''s energy, settled at server time: balance, max, next_refill_at, server_now (DQ-DEC-015). Writes nothing.';

-- =============================================================================
-- start_lesson_attempt(lesson_id, language)
--
-- 07 section 8.2 rule 2, now implemented as the energy gate (DQ-DEC-015): with 0
-- energy no attempt is created and an open attempt with a question still to answer
-- is not resumed — `out_of_energy`, with the energy. An open attempt with nothing
-- left to answer is resumed regardless, because completing costs nothing.
-- Starting costs nothing.
-- =============================================================================
create or replace function public.start_lesson_attempt(
  p_lesson_id text,
  p_language  text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id  uuid := (select auth.uid());
  v_now      timestamptz := now();
  v_content  jsonb;
  v_version  integer;
  v_total    integer;
  v_attempt  public.lesson_attempts%rowtype;
  v_energy   jsonb;
  v_next     jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  if not exists (select 1 from public.profiles where id = v_user_id) then
    return jsonb_build_object('status', 'profile_not_found');
  end if;

  v_content := public.get_lesson_content(p_lesson_id, p_language);

  if (v_content ->> 'status') <> 'ok' then
    return v_content;
  end if;

  v_version := (v_content -> 'lesson' ->> 'content_version')::integer;
  v_total   := (v_content -> 'lesson' ->> 'total_questions')::integer;
  v_energy  := private.energy_read(v_user_id, v_now);

  select * into v_attempt
  from public.lesson_attempts
  where user_id = v_user_id
    and lesson_id = p_lesson_id
    and completed_at is null;

  if found then
    if v_attempt.content_version <> v_version then
      return jsonb_build_object(
        'status',                 'content_version_mismatch',
        'attempt_content_version', v_attempt.content_version,
        'lesson_content_version',  v_version
      );
    end if;

    v_next := private.attempt_next(v_attempt.id);

    if v_next is not null and (v_energy ->> 'balance')::integer = 0 then
      return jsonb_build_object('status', 'out_of_energy', 'energy', v_energy);
    end if;

    return jsonb_build_object(
      'status',  'resumed',
      'attempt', jsonb_build_object(
        'id',                    v_attempt.id,
        'lesson_id',             v_attempt.lesson_id,
        'language',              v_attempt.language,
        'content_version',       v_attempt.content_version,
        'total_questions',       v_attempt.total_questions,
        'correct_answers',       v_attempt.correct_answers,
        'wrong_answers',         v_attempt.wrong_answers,
        'answered_question_ids', private.attempt_answered_ids(v_attempt.id),
        'next',                  v_next
      ),
      'energy', v_energy
    );
  end if;

  if (v_energy ->> 'balance')::integer = 0 then
    return jsonb_build_object('status', 'out_of_energy', 'energy', v_energy);
  end if;

  insert into public.lesson_attempts (
    user_id, lesson_id, content_version, language, total_questions
  )
  values (v_user_id, p_lesson_id, v_version, p_language, v_total)
  returning * into v_attempt;

  return jsonb_build_object(
    'status',  'started',
    'attempt', jsonb_build_object(
      'id',                    v_attempt.id,
      'lesson_id',             v_attempt.lesson_id,
      'language',              v_attempt.language,
      'content_version',       v_attempt.content_version,
      'total_questions',       v_attempt.total_questions,
      'correct_answers',       0,
      'wrong_answers',         0,
      'answered_question_ids', '[]'::jsonb,
      'next',                  private.attempt_next(v_attempt.id)
    ),
    'energy', v_energy
  );
end;
$$;

comment on function public.start_lesson_attempt(text, text) is
  'Creates or resumes an attempt. DQ-DEC-015: refused with out_of_energy at 0 energy unless the open attempt has nothing left to answer. Costs nothing.';

-- =============================================================================
-- submit_answer(attempt_id, question_id, selected_option_index, round)
--
-- 07 section 8.3 as amended by DQ-DEC-015. The three-argument form is dropped: a
-- question can now be answered more than once, so a repeat is recognised by
-- (attempt, question, round), and the client sends the round the server told it to
-- ask (`next`).
--
-- Order of checks:
--   1. ownership, question, version (as before);
--   2. a recorded (question, round) returns its stored result — idempotent, free,
--      and checked before every other refusal so a lost reply always reconciles;
--   3. an ended attempt, an invalid option, or a (question, round) that is not the
--      server's `next` — refused, nothing recorded, nothing spent;
--   4. 0 energy — `out_of_energy`, nothing recorded, nothing spent;
--   5. record, count, spend (1, or 2 for a wrong answer), and return `next`.
--
-- The correct option is still returned only after the answer is recorded
-- (DQ-DEC-013). A wrong answer never ends the attempt.
-- =============================================================================
drop function public.submit_answer(uuid, uuid, integer);

create or replace function public.submit_answer(
  p_attempt_id            uuid,
  p_question_id           uuid,
  p_selected_option_index integer,
  p_round                 integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id      uuid := (select auth.uid());
  v_now          timestamptz := now();
  v_attempt      public.lesson_attempts%rowtype;
  v_question     public.questions%rowtype;
  v_existing     public.attempt_answers%rowtype;
  v_energy_row   public.learner_energy%rowtype;
  v_option_count integer;
  v_is_correct   boolean;
  v_explanation  text;
  v_next         jsonb;
  v_settled      jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  -- Locked, so two submissions for one attempt are evaluated one after the other
  -- against the same queue.
  select * into v_attempt
  from public.lesson_attempts
  where id = p_attempt_id
    and user_id = v_user_id
  for update;

  if not found then
    return jsonb_build_object('status', 'attempt_not_found');
  end if;

  select * into v_question
  from public.questions
  where id = p_question_id;

  if not found or v_question.lesson_id <> v_attempt.lesson_id then
    return jsonb_build_object('status', 'question_not_in_attempt');
  end if;

  if v_question.content_version <> v_attempt.content_version then
    return jsonb_build_object('status', 'content_version_mismatch');
  end if;

  if p_round is null or p_round < 1 then
    return jsonb_build_object('status', 'validation_failed', 'field', 'round');
  end if;

  if v_attempt.language = 'es' then
    v_option_count := jsonb_array_length(v_question.options_es);
    v_explanation  := v_question.explanation_es;
  else
    v_option_count := jsonb_array_length(v_question.options_en);
    v_explanation  := v_question.explanation_en;
  end if;

  -- Idempotency: a repeat of a recorded round returns the stored result unchanged,
  -- re-evaluates nothing, and spends nothing (07 section 7.3, DQ-STATE-073).
  select * into v_existing
  from public.attempt_answers
  where attempt_id = p_attempt_id
    and question_id = p_question_id
    and round = p_round;

  if found then
    v_next := private.attempt_next(p_attempt_id);
    return jsonb_build_object(
      'status',               'already_answered',
      'is_correct',           v_existing.is_correct,
      'correct_option_index', v_question.correct_option_index,
      'explanation',          v_explanation,
      'attempt_ended',        v_attempt.completed_at is not null,
      'correct_answers',      v_attempt.correct_answers,
      'total_questions',      v_attempt.total_questions,
      'is_final_question',    v_next is null,
      'round',                p_round,
      'next',                 v_next,
      'energy',               private.energy_read(v_user_id, v_now)
    );
  end if;

  if v_attempt.completed_at is not null then
    return jsonb_build_object('status', 'attempt_already_ended');
  end if;

  if p_selected_option_index is null
     or p_selected_option_index < 0
     or p_selected_option_index >= v_option_count then
    return jsonb_build_object(
      'status', 'validation_failed',
      'field',  'selected_option_index'
    );
  end if;

  -- Only the question the server would ask next can be answered. Anything else is a
  -- client that is behind the server; it reconciles through get_attempt_status.
  v_next := private.attempt_next(p_attempt_id);
  if v_next is null
     or (v_next ->> 'question_id')::uuid <> p_question_id
     or (v_next ->> 'round')::integer <> p_round then
    return jsonb_build_object('status', 'question_not_expected', 'next', v_next);
  end if;

  -- The gate. Nothing has been written yet.
  v_energy_row := private.energy_lock(v_user_id, v_now);
  if v_energy_row.balance = 0 then
    return jsonb_build_object(
      'status', 'out_of_energy',
      'energy', private.energy_json(v_energy_row.balance, v_energy_row.computed_at, v_now)
    );
  end if;

  v_is_correct := (p_selected_option_index = v_question.correct_option_index);

  insert into public.attempt_answers (
    attempt_id, question_id, selected_option_index, is_correct, round, answered_at
  )
  values (p_attempt_id, p_question_id, p_selected_option_index, v_is_correct, p_round, v_now);

  if v_is_correct then
    update public.lesson_attempts
       set correct_answers = correct_answers + 1
     where id = p_attempt_id
    returning * into v_attempt;
  else
    update public.lesson_attempts
       set wrong_answers = wrong_answers + 1
     where id = p_attempt_id
    returning * into v_attempt;
  end if;

  v_energy_row := private.energy_spend(v_user_id, case when v_is_correct then 1 else 2 end, v_now);
  v_settled    := private.energy_json(v_energy_row.balance, v_energy_row.computed_at, v_now);
  v_next       := private.attempt_next(p_attempt_id);

  return jsonb_build_object(
    'status',               'ok',
    'is_correct',           v_is_correct,
    'correct_option_index', v_question.correct_option_index,
    'explanation',          v_explanation,
    'attempt_ended',        false,
    'correct_answers',      v_attempt.correct_answers,
    'total_questions',      v_attempt.total_questions,
    'is_final_question',    v_next is null,
    'round',                p_round,
    'next',                 v_next,
    'energy',               v_settled
  );
end;
$$;

comment on function public.submit_answer(uuid, uuid, integer, integer) is
  'Evaluates one answer server-side (DQ-DEC-015): costs 1 energy, 2 when wrong; refused at 0. A wrong answer returns the question later. Idempotent on (attempt, question, round). Returns correct_option_index only after the answer is recorded (DQ-DEC-013).';

revoke all on function public.submit_answer(uuid, uuid, integer, integer) from public, anon;
grant execute on function public.submit_answer(uuid, uuid, integer, integer) to authenticated;

-- =============================================================================
-- complete_lesson_attempt(attempt_id, idempotency_key)
--
-- Restated DQ-CAP-030: complete when every question has been answered correctly
-- once (re-asked answers included). `attempt_incomplete` now means some question
-- is still unanswered or not yet answered correctly. The rest is unchanged.
-- =============================================================================
create or replace function public.complete_lesson_attempt(
  p_attempt_id      uuid,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id  uuid := (select auth.uid());
  v_attempt  public.lesson_attempts%rowtype;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  if p_idempotency_key is null then
    return jsonb_build_object('status', 'validation_failed', 'field', 'idempotency_key');
  end if;

  select * into v_attempt
  from public.lesson_attempts
  where id = p_attempt_id
    and user_id = v_user_id
  for update;

  if not found then
    return jsonb_build_object('status', 'attempt_not_found');
  end if;

  if v_attempt.completion_idempotency_key is not null then
    return jsonb_build_object(
      'status',          case when v_attempt.threshold_met then 'completed' else 'threshold_not_met' end,
      'threshold_met',   v_attempt.threshold_met,
      'correct_answers', v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions,
      'repeat',          true
    );
  end if;

  -- Ended without completion: only an attempt ended under DQ-DEC-001.
  if v_attempt.completed_at is not null then
    return jsonb_build_object(
      'status',          'threshold_not_met',
      'threshold_met',   coalesce(v_attempt.threshold_met, false),
      'correct_answers', v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions,
      'repeat',          true
    );
  end if;

  if private.attempt_next(p_attempt_id) is not null then
    return jsonb_build_object(
      'status',          'attempt_incomplete',
      'answered',        v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions
    );
  end if;

  update public.lesson_attempts
     set threshold_met              = true,
         completed_at               = now(),
         completion_idempotency_key = p_idempotency_key
   where id = p_attempt_id
  returning * into v_attempt;

  insert into public.lesson_progress (
    user_id, lesson_id, best_correct_answers, attempt_count,
    is_completed, first_completed_at, last_attempted_at, completed_content_version
  )
  values (
    v_user_id, v_attempt.lesson_id, v_attempt.correct_answers, 1,
    true, now(), now(), v_attempt.content_version
  )
  on conflict (user_id, lesson_id) do update
    set best_correct_answers = greatest(
          public.lesson_progress.best_correct_answers,
          excluded.best_correct_answers
        ),
        attempt_count      = public.lesson_progress.attempt_count + 1,
        last_attempted_at  = now(),
        is_completed       = true,
        first_completed_at = coalesce(
          public.lesson_progress.first_completed_at,
          excluded.first_completed_at
        ),
        completed_content_version = coalesce(
          public.lesson_progress.completed_content_version,
          excluded.completed_content_version
        );

  return jsonb_build_object(
    'status',          'completed',
    'threshold_met',   true,
    'correct_answers', v_attempt.correct_answers,
    'total_questions', v_attempt.total_questions,
    'repeat',          false
  );
end;
$$;

comment on function public.complete_lesson_attempt(uuid, uuid) is
  'Records completion once every question has been answered correctly once (DQ-CAP-030 as restated by DQ-DEC-015). Idempotent. Costs no energy. No XP (DQ-DEC-006).';

-- =============================================================================
-- get_attempt_status(attempt_id)
--
-- Adds `answers` (every recorded (question, round) with its result) and `next`, so
-- an unknown submission is resolved by round, and `energy`.
-- =============================================================================
create or replace function public.get_attempt_status(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_user_id  uuid := (select auth.uid());
  v_attempt  public.lesson_attempts%rowtype;
  v_progress public.lesson_progress%rowtype;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  select * into v_attempt
  from public.lesson_attempts
  where id = p_attempt_id
    and user_id = v_user_id;

  if not found then
    return jsonb_build_object('status', 'attempt_not_found');
  end if;

  select * into v_progress
  from public.lesson_progress
  where user_id = v_user_id
    and lesson_id = v_attempt.lesson_id;

  return jsonb_build_object(
    'status',                'ok',
    'attempt_id',            v_attempt.id,
    'lesson_id',             v_attempt.lesson_id,
    'attempt_ended',         (v_attempt.completed_at is not null),
    'completion_recorded',   (v_attempt.completion_idempotency_key is not null),
    'threshold_met',         v_attempt.threshold_met,
    'correct_answers',       v_attempt.correct_answers,
    'wrong_answers',         v_attempt.wrong_answers,
    'total_questions',       v_attempt.total_questions,
    'answered_question_ids', private.attempt_answered_ids(v_attempt.id),
    'answers',               private.attempt_answers_json(v_attempt.id),
    'next',                  case when v_attempt.completed_at is null then private.attempt_next(v_attempt.id) end,
    'lesson_completed',      coalesce(v_progress.is_completed, false),
    'energy',                private.energy_read(v_user_id, now())
  );
end;
$$;

comment on function public.get_attempt_status(uuid) is
  'Authoritative read that resolves an uncertain outcome (DQ-STATE-072) without repeating a write. Includes every recorded (question, round), the next item, and energy (DQ-DEC-015).';

-- -----------------------------------------------------------------------------
-- Execution grants. Anonymous callers get nothing. Restated for the functions
-- this migration replaces.
-- -----------------------------------------------------------------------------
revoke all on function public.get_energy()                         from public, anon;
revoke all on function public.start_lesson_attempt(text, text)    from public, anon;
revoke all on function public.complete_lesson_attempt(uuid, uuid) from public, anon;
revoke all on function public.get_attempt_status(uuid)            from public, anon;

grant execute on function public.get_energy()                         to authenticated;
grant execute on function public.start_lesson_attempt(text, text)    to authenticated;
grant execute on function public.complete_lesson_attempt(uuid, uuid) to authenticated;
grant execute on function public.get_attempt_status(uuid)            to authenticated;
