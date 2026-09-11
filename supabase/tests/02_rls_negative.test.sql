-- =============================================================================
-- RLS negative tests — each asserts that an action FAILS TO TAKE EFFECT.
--
-- Covers the applicable subset of 07_DATABASE_AND_PRIVACY.md section 6.3.
-- Tests 7, 8, 9, 15 and 19 from that list are NOT APPLICABLE in Slice 01
-- because the column, function, or table they attack does not exist. Their
-- non-existence is asserted in 01_schema.test.sql, which is a stronger
-- guarantee than a denial. They must be added when the objects are.
--
-- STATUS: NEVER EXECUTED. No Supabase CLI, Docker, or Postgres was available
-- on the authoring machine. No assertion here may be cited as evidence, and
-- DQ-CAP-032 and DQ-CAP-034 remain unverified.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

-- --- Arrange, as the owning role (bypasses RLS) -----------------------------
select dq_test.act_as_owner();
select dq_test.create_user(dq_test.learner_a(), 'learner-a@dineroquest.invalid');
select dq_test.create_user(dq_test.learner_b(), 'learner-b@dineroquest.invalid');

insert into public.profiles (id, display_name, language)
values (dq_test.learner_a(), 'Learner A', 'es'),
       (dq_test.learner_b(), 'Learner B', 'en');

insert into public.policy_acceptances (user_id, policy_type, policy_version)
values (dq_test.learner_b(), 'privacy', 'DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY');

insert into public.units (id, slug, order_index, title_es, title_en,
                          description_es, description_en, is_published)
values ('u-pub',   'u-pub',   0, 'Publicada',   'Published',   'd', 'd', true),
       ('u-unpub', 'u-unpub', 1, 'No publicada','Unpublished', 'd', 'd', false);

insert into public.lessons (id, unit_id, order_index, title_es, title_en,
                            description_es, description_en, estimated_minutes, is_published)
values ('l-pub',   'u-pub', 0, 'Leccion',    'Lesson',      'd', 'd', 5, true),
       ('l-unpub', 'u-pub', 1, 'No visible', 'Not visible', 'd', 'd', 5, false);

insert into public.questions (id, lesson_id, order_index, prompt_es, prompt_en,
                              options_es, options_en, correct_option_index,
                              explanation_es, explanation_en)
values ('33333333-3333-3333-3333-333333333333', 'l-pub', 0, 'p', 'p',
        '["a","b"]'::jsonb, '["a","b"]'::jsonb, 1, 'e', 'e');

insert into public.lesson_attempts (id, user_id, lesson_id, content_version,
                                    language, total_questions)
values ('44444444-4444-4444-4444-444444444444', dq_test.learner_b(), 'l-pub', 1, 'en', 1);

insert into public.attempt_answers (attempt_id, question_id, selected_option_index, is_correct)
values ('44444444-4444-4444-4444-444444444444',
        '33333333-3333-3333-3333-333333333333', 1, true);

insert into public.lesson_progress (user_id, lesson_id, best_correct_answers, attempt_count)
values (dq_test.learner_b(), 'l-pub', 1, 1);

-- =============================================================================
-- Act as Learner A. Every assertion below must show a denial.
-- =============================================================================
select dq_test.act_as(dq_test.learner_a());

-- Positive control. If this fails, the denials below prove nothing, because a
-- broken grant would deny everything.
select is(
  (select count(*)::integer from public.profiles where id = dq_test.learner_a()),
  1,
  'CONTROL: Learner A can read their own profile'
);

-- 07 section 6.3 test 1
select is(
  (select count(*)::integer from public.profiles where id = dq_test.learner_b()),
  0,
  'NEG 1: Learner A cannot select Learner B profiles row'
);

-- 07 section 6.3 test 2 — no UPDATE privilege exists on lesson_progress at all
select throws_ok(
  format('update public.lesson_progress set attempt_count = 99 where user_id = %L', dq_test.learner_b()),
  '42501',
  null,
  'NEG 2: Learner A cannot update Learner B lesson_progress'
);

-- 07 section 6.3 test 3
select is(
  (select count(*)::integer from public.lesson_attempts where user_id = dq_test.learner_b()),
  0,
  'NEG 3: Learner A cannot select Learner B lesson_attempts'
);

-- 07 section 6.3 test 4
select is(
  (select count(*)::integer from public.attempt_answers
    where attempt_id = '44444444-4444-4444-4444-444444444444'),
  0,
  'NEG 4: Learner A cannot select Learner B attempt_answers'
);

-- 07 section 6.3 test 5
select throws_ok(
  'select count(*) from public.questions',
  '42501',
  null,
  'NEG 5: Learner A cannot select any row from questions'
);

-- 07 section 6.3 test 6
select throws_ok(
  'select correct_option_index from public.questions',
  '42501',
  null,
  'NEG 6: Learner A cannot read correct_option_index through any direct projection'
);

-- 07 section 6.3 test 10
select throws_ok(
  format('insert into public.lesson_progress (user_id, lesson_id) values (%L, %L)',
         dq_test.learner_a(), 'l-pub'),
  '42501',
  null,
  'NEG 10: Learner A cannot insert lesson_progress directly'
);

-- 07 section 6.3 test 11
select throws_ok(
  'insert into public.attempt_answers (attempt_id, question_id, selected_option_index, is_correct) '
  || 'values (''44444444-4444-4444-4444-444444444444'', ''33333333-3333-3333-3333-333333333333'', 0, true)',
  '42501',
  null,
  'NEG 11: Learner A cannot insert attempt_answers directly'
);

-- 07 section 6.3 test 12 (xp_awarded half is N/A: the column does not exist)
select throws_ok(
  'update public.lesson_attempts set threshold_met = true',
  '42501',
  null,
  'NEG 12: Learner A cannot update lesson_attempts.threshold_met directly'
);

-- 07 section 6.3 test 14
select is(
  public.submit_answer(
    '44444444-4444-4444-4444-444444444444',
    '33333333-3333-3333-3333-333333333333',
    0
  ) ->> 'status',
  'attempt_not_found',
  'NEG 14: submit_answer on Learner B attempt is refused without disclosing it exists'
);

-- 07 section 6.3 test 13
select is(
  public.complete_lesson_attempt(
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555'
  ) ->> 'status',
  'attempt_not_found',
  'NEG 13: complete_lesson_attempt on Learner B attempt is refused'
);

-- 07 section 6.3 test 20
select is(
  (select count(*)::integer from public.policy_acceptances where user_id = dq_test.learner_b()),
  0,
  'NEG 20: Learner A cannot select Learner B policy_acceptances'
);

-- 07 section 6.3 test 18
select is(
  (select count(*)::integer from public.lessons where id = 'l-unpub'),
  0,
  'NEG 18: an authenticated client cannot select an unpublished lesson'
);

-- Neither of Learner B's rows was altered by anything above.
select dq_test.act_as_owner();
select is(
  (select attempt_count from public.lesson_progress
    where user_id = dq_test.learner_b() and lesson_id = 'l-pub'),
  1,
  'Learner B lesson_progress is unchanged after every attack above'
);
select is(
  (select threshold_met from public.lesson_attempts
    where id = '44444444-4444-4444-4444-444444444444'),
  null,
  'Learner B attempt threshold_met is still unevaluated after every attack above'
);

-- =============================================================================
-- Anonymous caller.
-- =============================================================================
select dq_test.act_as_anon();

-- 07 section 6.3 test 16
select throws_ok(
  'select count(*) from public.profiles',
  '42501',
  null,
  'NEG 16: an anonymous client cannot select any learner-data row'
);

-- 07 section 6.3 test 17
select is(
  (select count(*)::integer from public.units where id = 'u-unpub'),
  0,
  'NEG 17: an anonymous client cannot select an unpublished unit'
);

-- Published curriculum remains world-readable, which is the intended design.
select is(
  (select count(*)::integer from public.units where id = 'u-pub'),
  1,
  'CONTROL: published curriculum is readable, so the denials above are specific'
);

select * from finish();
rollback;
