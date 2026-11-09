-- =============================================================================
-- XP — DQ-CAP-024 (DQ-DEC-022 item 5; rule approved in DQ-DEC-023)
--
-- Rule: 10 XP for the FIRST accepted completion of a lesson; 0 for any later
-- completion of the same lesson. No XP per answer, no levels (DQ-CAP-025 deferred).
--
-- Criteria (05_FEATURE_LEDGER.md DQ-CAP-024):
--   1. Awarded only by the authoritative system for an accepted completion:
--      complete_lesson_attempt decides it in the same transaction that records the
--      completion.
--   2. A client cannot award, modify, or request an amount: no function takes an
--      amount; profiles.xp and lesson_attempts.xp_awarded are outside every client
--      grant (profiles grants update on display_name and language only; the
--      authenticated role has no update on lesson_attempts).
--   3. A retry never produces a second award: the idempotency key returns the stored
--      figure; the profile row is locked first, so two different attempts of the same
--      lesson completing at once are serialized and only the first sees "never
--      completed".
--   4. Nonredeemable: there is no table, function, or column that spends XP.
--   5. Reconciliation: get_attempt_status reports the stored award and the total, so
--      an uncertain completion resolves to the authoritative figure.
--
-- Data class LEARNING (07 section 3): private to the account, deleted with it
-- (profiles and lesson_attempts cascade from the account).
-- =============================================================================

alter table public.profiles
  add column xp integer not null default 0,
  add constraint profiles_xp_non_negative check (xp >= 0);

comment on column public.profiles.xp is
  'LEARNING. Server-awarded total (DQ-CAP-024). Not client-updatable: the authenticated role may update display_name and language only.';

alter table public.lesson_attempts
  add column xp_awarded integer not null default 0,
  add constraint lesson_attempts_xp_awarded_non_negative check (xp_awarded >= 0);

comment on column public.lesson_attempts.xp_awarded is
  'LEARNING. The award actually applied by this attempt''s completion: 10 for the first completion of the lesson, otherwise 0 (DQ-DEC-023).';

-- -----------------------------------------------------------------------------
-- The award for a lesson's first completion. One place, so the figure is not
-- repeated in the function body.
-- -----------------------------------------------------------------------------
create or replace function private.xp_first_completion()
returns integer
language sql
immutable
set search_path = ''
as $$ select 10 $$;

comment on function private.xp_first_completion() is
  'DQ-DEC-023: XP for the first accepted completion of a lesson.';

-- =============================================================================
-- complete_lesson_attempt(attempt_id, idempotency_key)
--
-- Unchanged from 202610010002_energy.sql except: the profile row is locked
-- first; the first completion of a lesson awards XP; every result carries
-- xp_awarded and xp_total.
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
  v_user_id          uuid := (select auth.uid());
  v_attempt          public.lesson_attempts%rowtype;
  v_xp_total         integer;
  v_already_complete boolean;
  v_award            integer;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  if p_idempotency_key is null then
    return jsonb_build_object('status', 'validation_failed', 'field', 'idempotency_key');
  end if;

  -- Serializes this learner's completions (criterion 3), before the attempt lock.
  select xp into v_xp_total
  from public.profiles
  where id = v_user_id
  for update;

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
      'repeat',          true,
      'xp_awarded',      v_attempt.xp_awarded,
      'xp_total',        coalesce(v_xp_total, 0)
    );
  end if;

  -- Ended without completion: only an attempt ended under DQ-DEC-001.
  if v_attempt.completed_at is not null then
    return jsonb_build_object(
      'status',          'threshold_not_met',
      'threshold_met',   coalesce(v_attempt.threshold_met, false),
      'correct_answers', v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions,
      'repeat',          true,
      'xp_awarded',      0,
      'xp_total',        coalesce(v_xp_total, 0)
    );
  end if;

  if private.attempt_next(p_attempt_id) is not null then
    return jsonb_build_object(
      'status',          'attempt_incomplete',
      'answered',        v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions
    );
  end if;

  select coalesce(is_completed, false) into v_already_complete
  from public.lesson_progress
  where user_id = v_user_id
    and lesson_id = v_attempt.lesson_id;

  v_award := case when coalesce(v_already_complete, false) then 0 else private.xp_first_completion() end;

  update public.lesson_attempts
     set threshold_met              = true,
         completed_at               = now(),
         completion_idempotency_key = p_idempotency_key,
         xp_awarded                 = v_award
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

  if v_award > 0 then
    update public.profiles
       set xp = xp + v_award
     where id = v_user_id
    returning xp into v_xp_total;
  end if;

  return jsonb_build_object(
    'status',          'completed',
    'threshold_met',   true,
    'correct_answers', v_attempt.correct_answers,
    'total_questions', v_attempt.total_questions,
    'repeat',          false,
    'xp_awarded',      v_award,
    'xp_total',        coalesce(v_xp_total, 0)
  );
end;
$$;

comment on function public.complete_lesson_attempt(uuid, uuid) is
  'Records completion once every question has been answered correctly once (DQ-CAP-030 as restated by DQ-DEC-015). Idempotent. Costs no energy. Awards 10 XP for the first completion of a lesson and 0 otherwise (DQ-CAP-024, DQ-DEC-023); a replay returns the stored award.';

-- =============================================================================
-- get_attempt_status(attempt_id)
--
-- Unchanged from 202610010002_energy.sql except that it adds xp_awarded (this
-- attempt's stored award) and xp_total (the account's total), for reconciliation.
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
  v_xp_total integer;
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

  select xp into v_xp_total from public.profiles where id = v_user_id;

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
    'energy',                private.energy_read(v_user_id, now()),
    'xp_awarded',            v_attempt.xp_awarded,
    'xp_total',              coalesce(v_xp_total, 0)
  );
end;
$$;

comment on function public.get_attempt_status(uuid) is
  'Authoritative read that resolves an uncertain outcome (DQ-STATE-072) without repeating a write. Includes every recorded (question, round), the next item, energy (DQ-DEC-015), and the stored XP award and total (DQ-CAP-024).';

-- -----------------------------------------------------------------------------
-- Grants. Anonymous callers get nothing; the private helper is not granted.
-- -----------------------------------------------------------------------------
revoke all on function private.xp_first_completion()               from public, anon, authenticated;
revoke all on function public.complete_lesson_attempt(uuid, uuid) from public, anon;
revoke all on function public.get_attempt_status(uuid)            from public, anon;

grant execute on function public.complete_lesson_attempt(uuid, uuid) to authenticated;
grant execute on function public.get_attempt_status(uuid)            to authenticated;
