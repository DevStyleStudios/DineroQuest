-- =============================================================================
-- Slice 01 Step 4 — the seeded lesson content contract.
--
-- Suites 01-03 arrange their own synthetic curriculum. This suite is the only
-- one that asserts on the lesson `supabase/seed.sql` actually ships, which is
-- the lesson a learner will reach in Step 5. It covers: exactly one unit and
-- one lesson in the approved place; complete Spanish and English content;
-- question, option, and version relationships; fixed identifiers, so a reset
-- reproduces the lesson; learner-safe reads for anon and authenticated; the
-- answer key never leaving the database; the real content driving a perfect
-- completion and a terminal first-wrong attempt; and exclusion of the lesson
-- once it or its unit is withdrawn.
--
-- WHAT A PASS DOES NOT PROVE. This suite checks structure, not meaning. It is
-- not financial-content review, bilingual review, or localization review, all
-- of which require a named human (11_TEST_STRATEGY.md sections 3 and 5.4).
--
-- ROLE DISCIPLINE — same rules as 02 and 03. Every dq_test value, including
-- the answer key the harness needs in order to answer correctly, is resolved
-- ONCE as the owning role into psql variables. After act_as()/act_as_anon()
-- nothing touches dq_test; the suite returns to the owning role with a direct
-- `reset role` plus a claims reset.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(48);

select dq_test.learner_a() as learner_a \gset

-- The harness, as the owning role, reads the answer key so it can answer
-- correctly and deliberately incorrectly below. A client cannot do this; that
-- is asserted in the authenticated block.
select max(correct_option_index) filter (where order_index = 0) as c1,
       max(correct_option_index) filter (where order_index = 1) as c2,
       max(correct_option_index) filter (where order_index = 2) as c3,
       (max(correct_option_index) filter (where order_index = 0) + 1)
         % max(jsonb_array_length(options_es)) filter (where order_index = 0) as w1
  from public.questions
 where lesson_id = 'budgeting-101' \gset

select dq_test.act_as_owner();
select dq_test.create_user(:'learner_a', 'learner-a@dineroquest.invalid');
insert into public.profiles (id, display_name, language)
values (:'learner_a', 'Learner A', 'es');

-- =============================================================================
-- A. Structure of the seeded curriculum (owning role)
-- =============================================================================
select is((select count(*)::integer from public.units), 1,
  'exactly one unit is seeded (DQ-DEC-006: no empty or fake units)');

select is(
  (select id || '|' || order_index || '|' || is_published from public.units),
  'budgeting|0|true',
  'the unit is Budgeting, first in order, and published');

select is((select count(*)::integer from public.lessons), 1,
  'exactly one lesson is seeded');

select is(
  (select id || '|' || unit_id || '|' || order_index || '|' || is_published
     from public.lessons),
  'budgeting-101|budgeting|0|true',
  'the lesson is budgeting-101, first in the Budgeting unit, and published');

select is((select content_version from public.lessons where id = 'budgeting-101'), 2,
  'the lesson is at content_version 2, the Step 4 revision');

select is((select count(*)::integer from public.questions), 3,
  'the seed contains three questions');

select is(
  (select count(*)::integer from public.questions where lesson_id <> 'budgeting-101'),
  0,
  'every seeded question belongs to budgeting-101');

select is(
  (select array_agg(order_index order by order_index) from public.questions),
  array[0, 1, 2],
  'question order is contiguous from zero');

select is(
  (select array_agg(id::text order by order_index) from public.questions),
  array['b1010000-0000-4000-8000-000000000001',
        'b1010000-0000-4000-8000-000000000002',
        'b1010000-0000-4000-8000-000000000003'],
  'question identifiers are fixed, so a reset reproduces the same rows');

select is(
  (select count(*)::integer
     from public.questions q
     join public.lessons l on l.id = q.lesson_id
    where q.content_version <> l.content_version),
  0,
  'every question carries its lesson''s content_version (submit_answer rejects a mismatch)');

-- --- Complete Spanish and English content ------------------------------------
select is(
  (select count(*)::integer from public.units
    where btrim(title_es) = '' or btrim(title_en) = ''
       or btrim(description_es) = '' or btrim(description_en) = ''),
  0,
  'the unit title and description are non-empty in Spanish and English');

select is(
  (select count(*)::integer from public.lessons
    where btrim(title_es) = '' or btrim(title_en) = ''
       or btrim(description_es) = '' or btrim(description_en) = ''),
  0,
  'the lesson title and description are non-empty in Spanish and English');

select is(
  (select count(*)::integer from public.questions
    where btrim(prompt_es) = '' or btrim(prompt_en) = ''
       or btrim(explanation_es) = '' or btrim(explanation_en) = ''),
  0,
  'every prompt and explanation is non-empty in Spanish and English');

select is(
  (select count(*)::integer from public.questions
    where prompt_es = prompt_en or explanation_es = explanation_en
       or options_es = options_en),
  0,
  'no Spanish field is a copy of its English counterpart');

-- --- Options and the answer key ----------------------------------------------
select is(
  (select count(*)::integer from public.questions
    where jsonb_array_length(options_es) < 2
       or jsonb_array_length(options_es) <> jsonb_array_length(options_en)),
  0,
  'every question has at least two options, and the same number in both languages');

select is(
  (select count(*)::integer
     from public.questions q,
          lateral (select value from jsonb_array_elements(q.options_es)
                   union all
                   select value from jsonb_array_elements(q.options_en)) o
    where jsonb_typeof(o.value) <> 'string' or btrim(o.value #>> '{}') = ''),
  0,
  'every option in both languages is a non-empty string');

select is(
  (select count(*)::integer from public.questions q
    where (select count(distinct value) from jsonb_array_elements(q.options_es))
            <> jsonb_array_length(q.options_es)
       or (select count(distinct value) from jsonb_array_elements(q.options_en))
            <> jsonb_array_length(q.options_en)),
  0,
  'no question repeats an option within a language');

select is(
  (select count(*)::integer from public.questions
    where correct_option_index < 0
       or correct_option_index >= jsonb_array_length(options_es)),
  0,
  'every question has exactly one authoritative correct option, in range');

select ok(
  (select count(distinct correct_option_index) > 1 from public.questions),
  'correct answers are not all in the same option position');

-- --- The learner projection of the real content --------------------------------
-- get_lesson_content keys nothing off the caller, so the explanation-leak check
-- can compare against the real explanation text here, as the owning role.
select is(
  (select count(*)::integer from public.questions q
    where strpos(public.get_lesson_content('budgeting-101', 'es')::text, q.explanation_es) > 0
       or strpos(public.get_lesson_content('budgeting-101', 'en')::text, q.explanation_en) > 0),
  0,
  'get_lesson_content does not disclose any seeded explanation before evaluation');

-- =============================================================================
-- B. Anonymous client
-- =============================================================================
select dq_test.act_as_anon();

select is(current_user::text, 'anon',
  'CONTROL: the next block runs as the real anon role');

select is((select count(*)::integer from public.lessons), 1,
  'anon can read the published lesson metadata');

select throws_ok(
  'select count(*) from public.questions',
  '42501', null,
  'anon cannot read the question table, which holds the answer key');

select throws_ok(
  $$select public.get_lesson_content('budgeting-101', 'es')$$,
  '42501', null,
  'anon cannot call get_lesson_content');

select throws_ok(
  $$select public.start_lesson_attempt('budgeting-101', 'es')$$,
  '42501', null,
  'anon cannot start an attempt');

-- =============================================================================
-- C. Authenticated learner
-- =============================================================================
reset role;
select set_config('request.jwt.claims', '', true);
select dq_test.act_as(:'learner_a');

select is(current_user::text, 'authenticated',
  'CONTROL: the next block runs as the real authenticated role');

select is(public.get_lesson_content('budgeting-101', 'es') -> 'lesson' ->> 'title',
  'Presupuesto: por dónde empezar',
  'the learner receives the Spanish lesson in Spanish');

select is(public.get_lesson_content('budgeting-101', 'en') -> 'lesson' ->> 'title',
  'Budgeting: where to start',
  'the learner receives the English lesson in English');

select is(
  (public.get_lesson_content('budgeting-101', 'es') -> 'lesson' ->> 'total_questions')
    || '|' ||
  (public.get_lesson_content('budgeting-101', 'en') -> 'lesson' ->> 'total_questions'),
  '3|3',
  'both languages present all three questions');

select is(
  (select count(*)::integer
     from (select public.get_lesson_content('budgeting-101', 'es') -> 'questions' as qs
           union all
           select public.get_lesson_content('budgeting-101', 'en') -> 'questions') c,
          lateral jsonb_array_elements(c.qs) q,
          lateral jsonb_object_keys(q) k
    where k not in ('id', 'order_index', 'prompt', 'options')),
  0,
  'the learner projection of each question is only id, order_index, prompt, options');

select is(
  (public.get_lesson_content('budgeting-101', 'es')::text
     || public.get_lesson_content('budgeting-101', 'en')::text)
    like '%correct_option_index%',
  false,
  'neither language projection contains correct_option_index');

select throws_ok(
  'select correct_option_index from public.questions',
  '42501', null,
  'the learner cannot read the answer key directly');

-- --- Perfect completion with the real content ---------------------------------
select public.start_lesson_attempt('budgeting-101', 'es') -> 'attempt' ->> 'id' as attempt1 \gset

select is(
  (select content_version || '|' || total_questions
     from public.lesson_attempts where id = :'attempt1'),
  '2|3',
  'the attempt is fixed to content_version 2 and three questions');

select is(
  public.submit_answer(:'attempt1', 'b1010000-0000-4000-8000-000000000001', :c1, 1) ->> 'is_correct',
  'true',
  'question 1: the seeded correct option is accepted');

select is(
  public.submit_answer(:'attempt1', 'b1010000-0000-4000-8000-000000000002', :c2, 1) ->> 'is_correct',
  'true',
  'question 2: the seeded correct option is accepted');

select public.submit_answer(:'attempt1', 'b1010000-0000-4000-8000-000000000003', :c3, 1)::text
  as final_result \gset

select is((:'final_result')::jsonb ->> 'is_correct', 'true',
  'question 3: the seeded correct option is accepted');

select is((:'final_result')::jsonb ->> 'is_final_question', 'true',
  'question 3 is reported as the final question');

select is(
  public.complete_lesson_attempt(:'attempt1', gen_random_uuid()) ->> 'status',
  'completed',
  'three correct answers complete the lesson');

select is(
  (select is_completed || '|' || completed_content_version
     from public.lesson_progress
    where user_id = :'learner_a' and lesson_id = 'budgeting-101'),
  'true|2',
  'progress records the completion against content_version 2');

-- --- A wrong answer with the real content (DQ-DEC-015) --------------------------
select public.start_lesson_attempt('budgeting-101', 'en') -> 'attempt' ->> 'id' as attempt2 \gset

select isnt(:'attempt2'::uuid, :'attempt1'::uuid, 'a retry after completion is a new attempt');

select public.submit_answer(:'attempt2', 'b1010000-0000-4000-8000-000000000001', :w1, 1)::text
  as wrong_result \gset

select is((:'wrong_result')::jsonb ->> 'is_correct', 'false',
  'a non-correct option on question 1 is evaluated as incorrect');

select is((:'wrong_result')::jsonb ->> 'attempt_ended', 'false',
  'an incorrect answer no longer ends the attempt (DQ-DEC-015)');

select ok(
  strpos((:'wrong_result')::jsonb ->> 'explanation', 'lease') > 0,
  'the incorrect result carries the English explanation for question 1');

-- =============================================================================
-- D. Withdrawn content is unreachable
-- =============================================================================
reset role;
select set_config('request.jwt.claims', '', true);
update public.lessons set is_published = false where id = 'budgeting-101';
select dq_test.act_as(:'learner_a');

select is(public.get_lesson_content('budgeting-101', 'es') ->> 'status', 'lesson_unavailable',
  'an unpublished lesson is not delivered');

select is(public.start_lesson_attempt('budgeting-101', 'es') ->> 'status', 'lesson_unavailable',
  'an unpublished lesson cannot be started');

select is((select count(*)::integer from public.lessons), 0,
  'an unpublished lesson is not readable directly');

reset role;
select set_config('request.jwt.claims', '', true);
update public.lessons set is_published = true where id = 'budgeting-101';
update public.units set is_published = false where id = 'budgeting';
select dq_test.act_as(:'learner_a');

select is(public.get_lesson_content('budgeting-101', 'es') ->> 'status', 'lesson_unavailable',
  'a published lesson in an unpublished unit is not delivered');

select is((select count(*)::integer from public.lessons), 0,
  'a published lesson in an unpublished unit is not readable directly');

select * from finish();
rollback;
