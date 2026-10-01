-- =============================================================================
-- DineroQuest migration 202610010001 — submit_answer reveals the correct option
--
-- Authority: DQ-DEC-013 (Product Owner, 2026-10-01; Duolingo parity gap P-09);
-- 07_DATABASE_AND_PRIVACY.md section 7.2 as amended by that decision.
-- Slice boundary: DQ-DEC-006.
--
-- submit_answer now also returns correct_option_index, in both the fresh ("ok")
-- and the idempotent-repeat ("already_answered") result, so the learner can be
-- shown the right option after a mistake.
--
-- WHY THIS KEEPS 07 SECTION 7.2. The index is returned only by submit_answer,
-- only to the learner who owns the attempt, and only AFTER that learner's answer
-- to the question has been recorded and evaluated — the insert above it, or the
-- stored row on a repeat. Nothing changes before submission: questions still has
-- no client policy, and get_lesson_content still never projects the index. The
-- client therefore still never possesses the correct answer before submitting.
--
-- No other behaviour changes: the function body is the 202609100004 body with
-- the one added field in each successful result. Forward fix by new migration;
-- 202609100004 is not edited (07 section 12.4).
-- =============================================================================

create or replace function public.submit_answer(
  p_attempt_id            uuid,
  p_question_id           uuid,
  p_selected_option_index integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id     uuid := (select auth.uid());
  v_attempt     public.lesson_attempts%rowtype;
  v_question    public.questions%rowtype;
  v_existing    public.attempt_answers%rowtype;
  v_option_count integer;
  v_is_correct  boolean;
  v_explanation text;
  v_answered    integer;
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

  select * into v_question
  from public.questions
  where id = p_question_id;

  if not found or v_question.lesson_id <> v_attempt.lesson_id then
    return jsonb_build_object('status', 'question_not_in_attempt');
  end if;

  if v_question.content_version <> v_attempt.content_version then
    return jsonb_build_object('status', 'content_version_mismatch');
  end if;

  if v_attempt.language = 'es' then
    v_option_count := jsonb_array_length(v_question.options_es);
    v_explanation  := v_question.explanation_es;
  else
    v_option_count := jsonb_array_length(v_question.options_en);
    v_explanation  := v_question.explanation_en;
  end if;

  -- Idempotency: a repeat returns the stored result unchanged and re-evaluates
  -- nothing (07 section 7.3). This is checked before the attempt-ended guard,
  -- so that a retry of the answer that ended the attempt still reconciles to
  -- its original result rather than reporting a failure (DQ-STATE-073).
  select * into v_existing
  from public.attempt_answers
  where attempt_id = p_attempt_id
    and question_id = p_question_id;

  if found then
    return jsonb_build_object(
      'status',           'already_answered',
      'is_correct',       v_existing.is_correct,
      'correct_option_index', v_question.correct_option_index,
      'explanation',      v_explanation,
      'attempt_ended',    v_attempt.completed_at is not null,
      'correct_answers',  v_attempt.correct_answers,
      'total_questions',  v_attempt.total_questions,
      'is_final_question', (v_attempt.correct_answers = v_attempt.total_questions)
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

  v_is_correct := (p_selected_option_index = v_question.correct_option_index);

  insert into public.attempt_answers (
    attempt_id, question_id, selected_option_index, is_correct
  )
  values (p_attempt_id, p_question_id, p_selected_option_index, v_is_correct);

  if v_is_correct then
    update public.lesson_attempts
       set correct_answers = correct_answers + 1
     where id = p_attempt_id
    returning * into v_attempt;
  else
    -- TERMINAL: DQ-DEC-001. The attempt ends here.
    update public.lesson_attempts
       set wrong_answers = wrong_answers + 1,
           threshold_met = false,
           completed_at  = now()
     where id = p_attempt_id
    returning * into v_attempt;

    -- The ended attempt still counts as an attempt, and its correct answers
    -- still count toward the learner's best result.
    insert into public.lesson_progress (
      user_id, lesson_id, best_correct_answers, attempt_count, last_attempted_at
    )
    values (v_user_id, v_attempt.lesson_id, v_attempt.correct_answers, 1, now())
    on conflict (user_id, lesson_id) do update
      set best_correct_answers = greatest(
            public.lesson_progress.best_correct_answers,
            excluded.best_correct_answers
          ),
          attempt_count     = public.lesson_progress.attempt_count + 1,
          last_attempted_at = now();
  end if;

  select count(*) into v_answered
  from public.attempt_answers
  where attempt_id = p_attempt_id;

  return jsonb_build_object(
    'status',            'ok',
    'is_correct',        v_is_correct,
    'correct_option_index', v_question.correct_option_index,
    'explanation',       v_explanation,
    'attempt_ended',     (v_attempt.completed_at is not null),
    'correct_answers',   v_attempt.correct_answers,
    'total_questions',   v_attempt.total_questions,
    'is_final_question', (v_answered = v_attempt.total_questions)
  );
end;
$$;

comment on function public.submit_answer(uuid, uuid, integer) is
  'Evaluates one answer server-side. DQ-DEC-001: the first incorrect answer ends the attempt. Idempotent on (attempt_id, question_id). Returns correct_option_index only after the answer is recorded (DQ-DEC-013).';

-- Unchanged privileges, restated so this file is complete on its own.
revoke all on function public.submit_answer(uuid, uuid, integer) from public, anon;
grant execute on function public.submit_answer(uuid, uuid, integer) to authenticated;
