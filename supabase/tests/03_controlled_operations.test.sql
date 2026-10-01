-- =============================================================================
-- Controlled-operation behaviour tests.
--
-- Covers the Slice 01 rules that matter most: terminal first-wrong attempts,
-- retry as a new attempt, perfect-score completion, idempotency, and the
-- answer key never leaving the database.
-- Covers 11_TEST_STRATEGY.md section 4.3 item 6 and the DQ-DEC-006 boundary.
--
-- ROLE DISCIPLINE — read before editing. Everything below the act_as() call
-- runs as the real `authenticated` role, which is the whole point: these RPCs
-- are SECURITY DEFINER and key every decision off auth.uid(), so calling them
-- as the owning role would prove nothing. `authenticated` has no USAGE on the
-- dq_test schema and must not be granted it, so the learner identifier is
-- resolved from dq_test ONCE, as the owning role, into a psql variable that is
-- a plain literal by the time the role changes. Do not add a dq_test call after
-- the switch, and do not weaken the switch to make one work.
--
-- STATUS: EXECUTED 2026-09-19 against a local Supabase stack rebuilt from zero
-- by `supabase db reset`; all 30 assertions passed. That run is local only.
-- See DQ-AI-005 in docs/supporting/AI_EXECUTION_LOG.md for what it does and
-- does not prove. No capability status was changed by it.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(33);

-- Resolve the fixed learner identifier while still the owning role.
select dq_test.learner_a() as learner_a \gset

-- --- Arrange curriculum, as the owning role ---------------------------------
select dq_test.act_as_owner();
select dq_test.create_user(:'learner_a', 'learner-a@dineroquest.invalid');

insert into public.units (id, slug, order_index, title_es, title_en,
                          description_es, description_en, is_published)
values ('u1', 'u1', 0, 'Unidad', 'Unit', 'd', 'd', true);

insert into public.lessons (id, unit_id, order_index, title_es, title_en,
                            description_es, description_en, estimated_minutes, is_published)
values ('l1', 'u1', 0, 'Leccion', 'Lesson', 'd', 'd', 5, true),
       ('l-hidden', 'u1', 1, 'Oculta', 'Hidden', 'd', 'd', 5, false);

-- Two questions: correct option is index 0 for q1 and index 1 for q2.
insert into public.questions (id, lesson_id, order_index, prompt_es, prompt_en,
                              options_es, options_en, correct_option_index,
                              explanation_es, explanation_en)
values ('aaaaaaaa-0000-0000-0000-000000000001', 'l1', 0, 'p1-es', 'p1-en',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'exp1-es', 'exp1-en'),
       ('aaaaaaaa-0000-0000-0000-000000000002', 'l1', 1, 'p2-es', 'p2-en',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 1, 'exp2-es', 'exp2-en');

-- Everything from here runs as the real authenticated role. No dq_test.
select dq_test.act_as(:'learner_a');

-- Role control. If this fails, every assertion below is meaningless, because a
-- SECURITY DEFINER RPC called by a privileged role proves nothing about a
-- client.
select is(
  current_user::text,
  'authenticated',
  'CONTROL: the controlled operations below are called as the real authenticated role'
);

-- --- create_own_profile -----------------------------------------------------
select is(
  public.create_own_profile('Ana', 'es') ->> 'status',
  'created',
  'create_own_profile creates the calling learner profile'
);

select is(
  public.create_own_profile('Ana', 'es') ->> 'status',
  'already_exists',
  'create_own_profile is idempotent: a retry does not create a second profile'
);

select is(
  (select count(*)::integer from public.profiles where id = :'learner_a'),
  1,
  'exactly one profile row exists for the learner after the retry'
);

select is(
  public.create_own_profile('', 'es') ->> 'status',
  'validation_failed',
  'create_own_profile rejects an empty display name'
);

select is(
  public.create_own_profile('Ana', 'fr') ->> 'status',
  'validation_failed',
  'create_own_profile rejects an unsupported language'
);

-- --- get_lesson_content: the answer key must not appear in the projection ---
-- 11_TEST_STRATEGY.md section 4.3 item 6 requires asserting on the returned
-- column set, not on a sample row.
select is(
  (select count(*)::integer
     from jsonb_array_elements(public.get_lesson_content('l1','es') -> 'questions') q,
          lateral jsonb_object_keys(q) k
    where k not in ('id','order_index','prompt','options')),
  0,
  'get_lesson_content question objects expose only id, order_index, prompt, options'
);

select is(
  (public.get_lesson_content('l1','es')::text like '%correct_option_index%'),
  false,
  'get_lesson_content output contains no correct_option_index key anywhere'
);

select is(
  (public.get_lesson_content('l1','es')::text like '%exp1-es%'),
  false,
  'get_lesson_content does not leak the explanation before evaluation'
);

select is(
  public.get_lesson_content('l-hidden','es') ->> 'status',
  'lesson_unavailable',
  'get_lesson_content refuses an unpublished lesson'
);

select is(
  public.get_lesson_content('l1','fr') ->> 'status',
  'validation_failed',
  'get_lesson_content rejects an unsupported language'
);

-- --- start_lesson_attempt ---------------------------------------------------
select is(
  public.start_lesson_attempt('l1','es') ->> 'status',
  'started',
  'start_lesson_attempt creates an attempt'
);

select is(
  public.start_lesson_attempt('l1','es') ->> 'status',
  'resumed',
  'a second start resumes the open attempt rather than creating a second one'
);

select is(
  (select count(*)::integer from public.lesson_attempts where user_id = :'learner_a'),
  1,
  'exactly one attempt row exists after the resume'
);

-- =============================================================================
-- TERMINAL FIRST-WRONG ANSWER (DQ-DEC-001, DQ-DEC-006)
-- =============================================================================
create temporary table t_ids (attempt_id uuid);
insert into t_ids
select (public.start_lesson_attempt('l1','es') -> 'attempt' ->> 'id')::uuid;

-- Answer question 1 incorrectly (correct index is 0; submit 1).
select is(
  public.submit_answer((select attempt_id from t_ids),
                       'aaaaaaaa-0000-0000-0000-000000000001', 1) ->> 'is_correct',
  'false',
  'an incorrect answer is evaluated as incorrect by the server'
);

select is(
  (public.submit_answer((select attempt_id from t_ids),
                        'aaaaaaaa-0000-0000-0000-000000000001', 1) ->> 'attempt_ended'),
  'true',
  'the repeat of the terminal answer still reports the attempt as ended'
);

-- DQ-DEC-013: once the answer is recorded, the correct option is revealed — on the
-- repeat as on the original — and only then (get_lesson_content never projects it;
-- see 01_schema and 04_seed_lesson).
select is(
  (public.submit_answer((select attempt_id from t_ids),
                        'aaaaaaaa-0000-0000-0000-000000000001', 1) ->> 'correct_option_index'),
  '0',
  'after an incorrect answer is recorded, submit_answer reveals the correct option'
);

select is(
  (select completed_at is not null from public.lesson_attempts
    where id = (select attempt_id from t_ids)),
  true,
  'the first incorrect answer ends that attempt'
);

select is(
  (select threshold_met from public.lesson_attempts where id = (select attempt_id from t_ids)),
  false,
  'the ended attempt records threshold_met = false, not null'
);

-- The repeat above must not have created a second answer row.
select is(
  (select count(*)::integer from public.attempt_answers
    where attempt_id = (select attempt_id from t_ids)),
  1,
  'submit_answer is idempotent: a repeat creates no second answer row'
);

-- A second wrong answer cannot be recorded, because the attempt has ended.
select is(
  public.submit_answer((select attempt_id from t_ids),
                       'aaaaaaaa-0000-0000-0000-000000000002', 0) ->> 'status',
  'attempt_already_ended',
  'no further answer can be recorded once the attempt has ended'
);

-- Retry is a NEW attempt with a fresh allowance.
select isnt(
  (public.start_lesson_attempt('l1','es') -> 'attempt' ->> 'id')::uuid,
  (select attempt_id from t_ids),
  'retry after a terminal wrong answer creates a NEW attempt'
);

-- =============================================================================
-- PERFECT-SCORE COMPLETION (DQ-CAP-030) AND IDEMPOTENCY (DQ-CAP-021)
-- =============================================================================
create temporary table t_ids2 (attempt_id uuid);
insert into t_ids2
select id from public.lesson_attempts
 where user_id = :'learner_a' and completed_at is null;

select is(
  public.submit_answer((select attempt_id from t_ids2),
                       'aaaaaaaa-0000-0000-0000-000000000001', 0) ->> 'is_correct',
  'true',
  'a correct answer is evaluated as correct'
);

select is(
  public.submit_answer((select attempt_id from t_ids2),
                       'aaaaaaaa-0000-0000-0000-000000000001', 0) ->> 'correct_option_index',
  '0',
  'a correct answer reports its own option as the correct one'
);

-- Nothing is revealed before an answer is recorded: a rejected submission (an
-- out-of-range option, so no row is written) carries no correct_option_index.
select ok(
  not (public.submit_answer((select attempt_id from t_ids2),
                            'aaaaaaaa-0000-0000-0000-000000000002', 99) ? 'correct_option_index'),
  'a submission that is rejected before recording reveals no correct option'
);

select is(
  public.submit_answer((select attempt_id from t_ids2),
                       'aaaaaaaa-0000-0000-0000-000000000002', 1) ->> 'is_final_question',
  'true',
  'the last remaining question is reported as the final question'
);

select is(
  public.complete_lesson_attempt((select attempt_id from t_ids2),
                                 '66666666-6666-6666-6666-666666666666') ->> 'status',
  'completed',
  'an all-correct attempt completes under the perfect-score rule'
);

-- A repeat with the SAME key returns the original result, not a second one.
select is(
  public.complete_lesson_attempt((select attempt_id from t_ids2),
                                 '66666666-6666-6666-6666-666666666666') ->> 'repeat',
  'true',
  'completing twice with the same key returns the original result'
);

-- A repeat with a DIFFERENT key must also not apply a second completion.
select is(
  public.complete_lesson_attempt((select attempt_id from t_ids2),
                                 '77777777-7777-7777-7777-777777777777') ->> 'repeat',
  'true',
  'completing again with a different key still returns the original result'
);

select is(
  (select completion_idempotency_key from public.lesson_attempts
    where id = (select attempt_id from t_ids2)),
  '66666666-6666-6666-6666-666666666666'::uuid,
  'the originally recorded idempotency key is not overwritten'
);

select is(
  (select is_completed from public.lesson_progress
    where user_id = :'learner_a' and lesson_id = 'l1'),
  true,
  'lesson_progress records the completion'
);

select is(
  (select attempt_count from public.lesson_progress
    where user_id = :'learner_a' and lesson_id = 'l1'),
  2,
  'attempt_count counts the ended attempt and the completed attempt exactly once each'
);

select is(
  public.get_attempt_status((select attempt_id from t_ids2)) ->> 'completion_recorded',
  'true',
  'get_attempt_status resolves an uncertain outcome to the recorded completion'
);

select * from finish();
rollback;
