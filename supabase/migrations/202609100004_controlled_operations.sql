-- =============================================================================
-- DineroQuest migration 202609100004 — controlled operations
--
-- Authority: 07_DATABASE_AND_PRIVACY.md section 8; 06_ARCHITECTURE.md section 9
-- Slice boundary: DQ-DEC-006
--
-- Every function below is SECURITY DEFINER with a pinned search_path, validates
-- that auth.uid() owns the affected rows, and returns a typed jsonb result
-- rather than raising for an expected condition (07 section 8 preamble).
--
-- Each result carries a "status" discriminant. Statuses map to the client error
-- taxonomy in 06_ARCHITECTURE.md section 10.1.
--
-- OPERATIONS DELIBERATELY NOT CREATED:
--   restore_mistake_allowance  -- DQ-CAP-027 deferred; DQ-DEC-002 forbids any
--                                 refill mechanism under any name
--   delete_own_account         -- DQ-CAP-009 is outside Slice 01
--   submit_support_request     -- DQ-CAP-042 is outside Slice 01
--
-- NO XP is computed, awarded, stored, or returned anywhere in this migration
-- (DQ-DEC-006). NO activity_days or streak value is written (DQ-DEC-006).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- create_own_profile(display_name, language)
--
-- The approved Slice 01 registration mechanism (DQ-DEC-006, and the Controlled
-- Slice 01 interpretation in 07). The caller may create a profile only for
-- itself: the row id is taken from auth.uid() and is never a parameter, so
-- there is no identifier for a caller to substitute.
--
-- Display name is NOT copied into Auth user metadata. It exists in exactly one
-- place, public.profiles, which keeps the field inventory in 07 section 13
-- accurate.
--
-- Idempotent: a retried registration returns the existing profile rather than
-- failing or creating a second row.
-- -----------------------------------------------------------------------------
create or replace function public.create_own_profile(
  p_display_name text,
  p_language     text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_name    text := btrim(coalesce(p_display_name, ''));
  v_row     public.profiles%rowtype;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 50 then
    return jsonb_build_object(
      'status', 'validation_failed',
      'field',  'display_name'
    );
  end if;

  if p_language is null or p_language not in ('es', 'en') then
    return jsonb_build_object(
      'status', 'validation_failed',
      'field',  'language'
    );
  end if;

  select * into v_row from public.profiles where id = v_user_id;

  if found then
    return jsonb_build_object(
      'status',  'already_exists',
      'profile', jsonb_build_object(
        'id',           v_row.id,
        'display_name', v_row.display_name,
        'language',     v_row.language
      )
    );
  end if;

  insert into public.profiles (id, display_name, language)
  values (v_user_id, v_name, p_language)
  returning * into v_row;

  return jsonb_build_object(
    'status',  'created',
    'profile', jsonb_build_object(
      'id',           v_row.id,
      'display_name', v_row.display_name,
      'language',     v_row.language
    )
  );
end;
$$;

comment on function public.create_own_profile(text, text) is
  'DQ-DEC-006 approved registration mechanism. Creates the calling learner profile only. Idempotent.';

-- -----------------------------------------------------------------------------
-- get_lesson_content(lesson_id, language)
--
-- 07 section 8.1. Returns lesson metadata and its questions in the requested
-- language, ordered by order_index.
--
-- The projection contains id, order_index, prompt, options. It excludes
-- correct_option_index AND the explanation, because delivering the explanation
-- before evaluation would disclose the answer just as effectively
-- (07 section 7.2, layer 2). The explanation is returned by submit_answer,
-- after the answer is recorded.
--
-- No fallback to the other language: a missing translation is a content
-- failure (TRANSLATION_MISSING / DQ-STATE-142), never a silent substitution.
-- -----------------------------------------------------------------------------
create or replace function public.get_lesson_content(
  p_lesson_id text,
  p_language  text
)
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_lesson    public.lessons%rowtype;
  v_title     text;
  v_desc      text;
  v_questions jsonb;
  v_missing   integer;
begin
  if p_language is null or p_language not in ('es', 'en') then
    return jsonb_build_object('status', 'validation_failed', 'field', 'language');
  end if;

  -- Publication is re-checked here, not inherited from the caller's context.
  select l.* into v_lesson
  from public.lessons l
  join public.units u on u.id = l.unit_id
  where l.id = p_lesson_id
    and l.is_published
    and u.is_published;

  if not found then
    return jsonb_build_object('status', 'lesson_unavailable');
  end if;

  if p_language = 'es' then
    v_title := btrim(v_lesson.title_es);
    v_desc  := btrim(v_lesson.description_es);
  else
    v_title := btrim(v_lesson.title_en);
    v_desc  := btrim(v_lesson.description_en);
  end if;

  -- Any empty localized field on the lesson or on any of its questions is a
  -- missing translation for the whole lesson.
  select count(*) into v_missing
  from public.questions q
  where q.lesson_id = v_lesson.id
    and (
      case when p_language = 'es'
        then btrim(q.prompt_es) = '' or btrim(q.explanation_es) = ''
             or jsonb_array_length(q.options_es) = 0
        else btrim(q.prompt_en) = '' or btrim(q.explanation_en) = ''
             or jsonb_array_length(q.options_en) = 0
      end
    );

  if v_title = '' or v_desc = '' or v_missing > 0 then
    return jsonb_build_object('status', 'translation_missing', 'language', p_language);
  end if;

  select coalesce(
           jsonb_agg(
             jsonb_build_object(
               'id',          q.id,
               'order_index', q.order_index,
               'prompt',      case when p_language = 'es' then q.prompt_es else q.prompt_en end,
               'options',     case when p_language = 'es' then q.options_es else q.options_en end
             )
             order by q.order_index
           ),
           '[]'::jsonb
         )
    into v_questions
  from public.questions q
  where q.lesson_id = v_lesson.id;

  if jsonb_array_length(v_questions) = 0 then
    -- A published lesson with no questions cannot be attempted.
    return jsonb_build_object('status', 'lesson_unavailable');
  end if;

  return jsonb_build_object(
    'status', 'ok',
    'lesson', jsonb_build_object(
      'id',                v_lesson.id,
      'unit_id',           v_lesson.unit_id,
      'title',             v_title,
      'description',       v_desc,
      'estimated_minutes', v_lesson.estimated_minutes,
      'content_version',   v_lesson.content_version,
      'total_questions',   jsonb_array_length(v_questions),
      'language',          p_language
    ),
    'questions', v_questions
  );
end;
$$;

comment on function public.get_lesson_content(text, text) is
  'Projects published lesson content. Never returns correct_option_index or the explanation (07 section 7.2).';

-- -----------------------------------------------------------------------------
-- start_lesson_attempt(lesson_id, language)
--
-- 07 section 8.2, as amended by DQ-DEC-006.
--
-- Rule 2 of 07 section 8.2 (reject when the account-level allowance is zero) is
-- NOT implemented, and must not be: DQ-DEC-006 removes the account-level
-- allowance entirely. The allowance is one per attempt and is expressed by the
-- lesson_attempts.wrong_answers <= 1 constraint plus the terminal path in
-- submit_answer.
--
-- Rules 1, 3, 4 and 5 are implemented. total_questions and content_version are
-- fixed at creation and never change for the life of the attempt.
-- -----------------------------------------------------------------------------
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
  v_content  jsonb;
  v_version  integer;
  v_total    integer;
  v_attempt  public.lesson_attempts%rowtype;
  v_answered jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('status', 'not_authenticated');
  end if;

  if not exists (select 1 from public.profiles where id = v_user_id) then
    return jsonb_build_object('status', 'profile_not_found');
  end if;

  -- Reuse the same projection the learner will read, so publication and
  -- translation are evaluated once and consistently.
  v_content := public.get_lesson_content(p_lesson_id, p_language);

  if (v_content ->> 'status') <> 'ok' then
    return v_content;
  end if;

  v_version := (v_content -> 'lesson' ->> 'content_version')::integer;
  v_total   := (v_content -> 'lesson' ->> 'total_questions')::integer;

  -- An existing open attempt is resumed rather than duplicated (DQ-STATE-167).
  select * into v_attempt
  from public.lesson_attempts
  where user_id = v_user_id
    and lesson_id = p_lesson_id
    and completed_at is null;

  if found then
    if v_attempt.content_version <> v_version then
      -- Do not silently continue against different content (DQ-STATE-141).
      return jsonb_build_object(
        'status',                 'content_version_mismatch',
        'attempt_content_version', v_attempt.content_version,
        'lesson_content_version',  v_version
      );
    end if;

    select coalesce(jsonb_agg(aa.question_id order by aa.answered_at), '[]'::jsonb)
      into v_answered
    from public.attempt_answers aa
    where aa.attempt_id = v_attempt.id;

    return jsonb_build_object(
      'status',  'resumed',
      'attempt', jsonb_build_object(
        'id',                  v_attempt.id,
        'lesson_id',           v_attempt.lesson_id,
        'language',            v_attempt.language,
        'content_version',     v_attempt.content_version,
        'total_questions',     v_attempt.total_questions,
        'correct_answers',     v_attempt.correct_answers,
        'wrong_answers',       v_attempt.wrong_answers,
        'answered_question_ids', v_answered
      )
    );
  end if;

  insert into public.lesson_attempts (
    user_id, lesson_id, content_version, language, total_questions
  )
  values (v_user_id, p_lesson_id, v_version, p_language, v_total)
  returning * into v_attempt;

  return jsonb_build_object(
    'status',  'started',
    'attempt', jsonb_build_object(
      'id',                  v_attempt.id,
      'lesson_id',           v_attempt.lesson_id,
      'language',            v_attempt.language,
      'content_version',     v_attempt.content_version,
      'total_questions',     v_attempt.total_questions,
      'correct_answers',     0,
      'wrong_answers',       0,
      'answered_question_ids', '[]'::jsonb
    )
  );
end;
$$;

comment on function public.start_lesson_attempt(text, text) is
  'Creates or resumes an attempt. No account-level allowance is evaluated (DQ-DEC-006).';

-- -----------------------------------------------------------------------------
-- submit_answer(attempt_id, question_id, selected_option_index)
--
-- 07 section 8.3, as amended by DQ-DEC-001 and DQ-DEC-006.
--
-- THE TERMINAL RULE: the first incorrect answer ends that attempt. The answer
-- is recorded, the attempt is marked completed_at = now() with
-- threshold_met = false, and lesson_progress is updated for the ended attempt.
-- A retry is a new attempt with a fresh allowance of one. There is no allowance
-- decrement, because there is no allowance column (DQ-DEC-006).
--
-- Rule 7 of 07 section 8.3 (decrement mistake_allowance_remaining) is therefore
-- NOT implemented and must not be. Rule 8's "remaining allowance" return value
-- is replaced by "attempt_ended", which is the fact the client actually needs.
--
-- The correct value never leaves the database: the comparison happens here, and
-- only the boolean result plus the localized explanation are returned.
--
-- An attempt identifier belonging to another learner returns attempt_not_found
-- rather than a distinguishable denial, so the call cannot be used to discover
-- whether another learner's attempt exists (07 section 6.3, negative test 14).
-- -----------------------------------------------------------------------------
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
    'explanation',       v_explanation,
    'attempt_ended',     (v_attempt.completed_at is not null),
    'correct_answers',   v_attempt.correct_answers,
    'total_questions',   v_attempt.total_questions,
    'is_final_question', (v_answered = v_attempt.total_questions)
  );
end;
$$;

comment on function public.submit_answer(uuid, uuid, integer) is
  'Evaluates one answer server-side. DQ-DEC-001: the first incorrect answer ends the attempt. Idempotent on (attempt_id, question_id).';

-- -----------------------------------------------------------------------------
-- complete_lesson_attempt(attempt_id, idempotency_key)
--
-- 07 section 8.4, as amended by DQ-DEC-006.
--
-- Rule 6 (award XP in the same transaction) is NOT implemented: DQ-DEC-006
-- removes XP from Slice 01 entirely, so there is no award to make and no
-- xp_awarded column. Nothing is returned in its place.
-- Rule 8 (write activity_days) is NOT implemented: the table does not exist in
-- Slice 01, because streaks are outside the boundary.
--
-- Idempotency is enforced by the unique completion_idempotency_key. A repeat
-- returns the original result and is a success, not an error (DQ-STATE-073).
-- -----------------------------------------------------------------------------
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
  v_answered integer;
  v_met      boolean;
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
    and user_id = v_user_id;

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

  if v_attempt.completed_at is not null then
    return jsonb_build_object(
      'status',          'threshold_not_met',
      'threshold_met',   coalesce(v_attempt.threshold_met, false),
      'correct_answers', v_attempt.correct_answers,
      'total_questions', v_attempt.total_questions,
      'repeat',          true
    );
  end if;

  select count(*) into v_answered
  from public.attempt_answers
  where attempt_id = p_attempt_id;

  if v_answered < v_attempt.total_questions then
    return jsonb_build_object(
      'status',          'attempt_incomplete',
      'answered',        v_answered,
      'total_questions', v_attempt.total_questions
    );
  end if;

  v_met := (v_attempt.correct_answers = v_attempt.total_questions);

  update public.lesson_attempts
     set threshold_met              = v_met,
         completed_at               = now(),
         completion_idempotency_key = p_idempotency_key
   where id = p_attempt_id
  returning * into v_attempt;

  insert into public.lesson_progress (
    user_id, lesson_id, best_correct_answers, attempt_count,
    is_completed, first_completed_at, last_attempted_at, completed_content_version
  )
  values (
    v_user_id,
    v_attempt.lesson_id,
    v_attempt.correct_answers,
    1,
    v_met,
    case when v_met then now() else null end,
    now(),
    case when v_met then v_attempt.content_version else null end
  )
  on conflict (user_id, lesson_id) do update
    set best_correct_answers = greatest(
          public.lesson_progress.best_correct_answers,
          excluded.best_correct_answers
        ),
        attempt_count      = public.lesson_progress.attempt_count + 1,
        last_attempted_at  = now(),
        is_completed       = public.lesson_progress.is_completed or excluded.is_completed,
        first_completed_at = coalesce(
          public.lesson_progress.first_completed_at,
          excluded.first_completed_at
        ),
        completed_content_version = coalesce(
          public.lesson_progress.completed_content_version,
          excluded.completed_content_version
        );

  return jsonb_build_object(
    'status',          case when v_met then 'completed' else 'threshold_not_met' end,
    'threshold_met',   v_met,
    'correct_answers', v_attempt.correct_answers,
    'total_questions', v_attempt.total_questions,
    'repeat',          false
  );
end;
$$;

comment on function public.complete_lesson_attempt(uuid, uuid) is
  'Applies the perfect-score rule (DQ-CAP-030) and records completion once. No XP is awarded in Slice 01 (DQ-DEC-006).';

-- -----------------------------------------------------------------------------
-- get_attempt_status(attempt_id)
--
-- 07 section 8.5. The authoritative read that resolves DQ-STATE-072 without
-- retrying a write.
-- -----------------------------------------------------------------------------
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
  v_answered jsonb;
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

  select coalesce(jsonb_agg(aa.question_id order by aa.answered_at), '[]'::jsonb)
    into v_answered
  from public.attempt_answers aa
  where aa.attempt_id = p_attempt_id;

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
    'answered_question_ids', v_answered,
    'lesson_completed',      coalesce(v_progress.is_completed, false)
  );
end;
$$;

comment on function public.get_attempt_status(uuid) is
  'Authoritative read that resolves an uncertain outcome (DQ-STATE-072) without repeating a write.';

-- -----------------------------------------------------------------------------
-- Execution grants. Anonymous callers get nothing.
-- -----------------------------------------------------------------------------
revoke all on function public.create_own_profile(text, text)      from public, anon;
revoke all on function public.get_lesson_content(text, text)      from public, anon;
revoke all on function public.start_lesson_attempt(text, text)    from public, anon;
revoke all on function public.submit_answer(uuid, uuid, integer)  from public, anon;
revoke all on function public.complete_lesson_attempt(uuid, uuid) from public, anon;
revoke all on function public.get_attempt_status(uuid)            from public, anon;

grant execute on function public.create_own_profile(text, text)      to authenticated;
grant execute on function public.get_lesson_content(text, text)      to authenticated;
grant execute on function public.start_lesson_attempt(text, text)    to authenticated;
grant execute on function public.submit_answer(uuid, uuid, integer)  to authenticated;
grant execute on function public.complete_lesson_attempt(uuid, uuid) to authenticated;
grant execute on function public.get_attempt_status(uuid)            to authenticated;

-- =============================================================================
-- OPERATIONAL NOTE — why these functions can write to FORCE-RLS tables
--
-- Every learner-data table created by migrations 0001 and 0003 has both
-- ENABLE and FORCE ROW LEVEL SECURITY, and none of them has an INSERT, UPDATE,
-- or DELETE policy for any client role. The functions above can still write to
-- them because a SECURITY DEFINER function executes as its owner, and the
-- migration owner in a Supabase project is a role carrying BYPASSRLS.
--
-- Two consequences that must be preserved:
--   1. These functions must remain owned by that role. Re-creating one under a
--      role without BYPASSRLS would break every protected write, and the
--      failure would appear as a permission error, not as a policy change.
--   2. The absence of client write policies is the actual control. Do not add
--      an INSERT or UPDATE policy to lesson_attempts, attempt_answers,
--      lesson_progress, or profiles to "make something work". That would open
--      the exact forgery path that 07 section 11 threats 3, 4, and 5 describe.
--
-- This note is a statement of design intent. It has NOT been executed or
-- verified against a running database; see MIGRATION_LEDGER.md.
-- =============================================================================
