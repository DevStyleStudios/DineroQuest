-- =============================================================================
-- Energy tests (DQ-DEC-015).
--
-- Covers the scope-change record's pgTAP plan: refill arithmetic at its
-- boundaries through the private function that takes the time as a parameter;
-- cost 1 and 2; never negative; the gate on start, resume, and submit; free
-- idempotent repeats; completion at 0; refill lifting the gate; and that no
-- client role can write energy or reach the private helpers. Cross-learner
-- isolation of learner_energy is in 02_rls_negative.
--
-- Same role discipline as 03_controlled_operations: identifiers are resolved
-- from dq_test as the owning role; after act_as() nothing touches dq_test, and
-- the return to the owner is a direct `reset role` plus a claims reset.
--
-- Every operation reads now(), which is constant inside this one transaction, so
-- a stored computed_at set relative to now() gives an exact, repeatable refill.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(39);

select dq_test.learner_a() as learner_a \gset

-- =============================================================================
-- A. Refill arithmetic (owner; the helpers are private)
-- =============================================================================
select is(
  (select balance || '|' || (computed_at = '2026-01-01 05:00+00')
     from private.energy_settled(25, '2026-01-01 00:00+00', '2026-01-01 05:00+00')),
  '25|true',
  'a full pool stays at 25 and its clock is the settlement time'
);

select is(
  (select balance || '|' || (computed_at = '2026-01-01 00:00+00')
     from private.energy_settled(0, '2026-01-01 00:00+00', '2026-01-01 00:29:59+00')),
  '0|true',
  'nothing refills before 30 minutes have passed'
);

select is(
  (select balance || '|' || (computed_at = '2026-01-01 00:30+00')
     from private.energy_settled(0, '2026-01-01 00:00+00', '2026-01-01 00:30+00')),
  '1|true',
  'one unit refills at exactly 30 minutes'
);

select is(
  (select balance || '|' || (computed_at = '2026-01-01 01:00+00')
     from private.energy_settled(10, '2026-01-01 00:00+00', '2026-01-01 01:15+00')),
  '12|true',
  'two units after 75 minutes; the 15 minutes already waited carry over'
);

select is(
  (select balance || '|' || (computed_at = '2026-01-01 12:30+00')
     from private.energy_settled(0, '2026-01-01 00:00+00', '2026-01-01 12:30+00')),
  '25|true',
  'an empty pool is full after 12.5 hours'
);

select is(
  (select balance from private.energy_settled(0, '2026-01-01 00:00+00', '2026-01-10 00:00+00')),
  25,
  'refill never passes 25'
);

select is(
  (select balance || '|' || (computed_at = '2026-01-01 00:00+00')
     from private.energy_settled(5, '2026-01-01 00:00+00', '2025-12-31 23:00+00')),
  '5|true',
  'a time earlier than the last settlement refills nothing'
);

select is(
  private.energy_json(24, '2026-01-01 00:00+00', '2026-01-01 00:10+00') ->> 'next_refill_at',
  to_jsonb('2026-01-01 00:30+00'::timestamptz) #>> '{}',
  'below 25, the next unit is due 30 minutes after the last settlement'
);

select ok(
  (private.energy_json(25, '2026-01-01 00:00+00', '2026-01-01 00:10+00') -> 'next_refill_at') = 'null'::jsonb,
  'at 25 there is no next refill'
);

select throws_ok(
  format('insert into public.learner_energy (user_id, balance) values (%L, -1)', :'learner_a'),
  '23514', null,
  'the balance can never be stored below 0'
);

-- =============================================================================
-- Arrange curriculum and the learner (owner)
-- =============================================================================
select dq_test.create_user(:'learner_a', 'learner-a@dineroquest.invalid');
insert into public.profiles (id, display_name, language) values (:'learner_a', 'Ana', 'es');

insert into public.units (id, slug, order_index, title_es, title_en,
                          description_es, description_en, is_published)
values ('u1', 'u1', 0, 'Unidad', 'Unit', 'd', 'd', true);

insert into public.lessons (id, unit_id, order_index, title_es, title_en,
                            description_es, description_en, estimated_minutes, is_published)
values ('l1', 'u1', 0, 'Leccion', 'Lesson', 'd', 'd', 5, true),
       ('l2', 'u1', 1, 'Leccion 2', 'Lesson 2', 'd', 'd', 5, true);

-- l1: q1 correct 0, q2 correct 1. l2: one question, correct 0.
insert into public.questions (id, lesson_id, order_index, prompt_es, prompt_en,
                              options_es, options_en, correct_option_index,
                              explanation_es, explanation_en)
values ('aaaaaaaa-0000-0000-0000-000000000001', 'l1', 0, 'p1', 'p1',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e1', 'e1'),
       ('aaaaaaaa-0000-0000-0000-000000000002', 'l1', 1, 'p2', 'p2',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 1, 'e2', 'e2'),
       ('aaaaaaaa-0000-0000-0000-000000000003', 'l2', 0, 'p3', 'p3',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e3', 'e3');

-- =============================================================================
-- B. Spending and the gate (authenticated)
-- =============================================================================
select dq_test.act_as(:'learner_a');

select is(current_user::text, 'authenticated',
  'CONTROL: the operations below are called as the real authenticated role');

select is(
  public.get_energy() -> 'energy' ->> 'balance', '25',
  'a new account starts with 25'
);

select ok(
  (public.get_energy() -> 'energy' -> 'next_refill_at') = 'null'::jsonb,
  'a full account has no refill due'
);

select is(
  (select count(*)::integer from public.learner_energy),
  0,
  'reading energy writes nothing: no row exists until energy is spent'
);

create temporary table t_a (attempt_id uuid);
insert into t_a select (public.start_lesson_attempt('l1', 'es') -> 'attempt' ->> 'id')::uuid;

select is(
  public.get_energy() -> 'energy' ->> 'balance', '25',
  'starting a lesson costs nothing'
);

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000001', 0, 1)
    -> 'energy' ->> 'balance',
  '24',
  'a correct answer costs 1, and the reply carries the new balance'
);

select is(
  public.get_energy() -> 'energy' ->> 'next_refill_at',
  to_jsonb(now() + interval '30 minutes') #>> '{}',
  'spending from a full pool starts the refill clock at that moment'
);

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 0, 1)
    -> 'energy' ->> 'balance',
  '22',
  'a wrong answer costs 2'
);

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 0, 1)
    ->> 'status',
  'already_answered',
  'a repeat of a recorded round returns its stored result'
);

select is(
  public.get_energy() -> 'energy' ->> 'balance', '22',
  'a repeat spends nothing'
);

-- --- At 0 ----------------------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '', true);
update public.learner_energy set balance = 0, computed_at = now() where user_id = :'learner_a';
select dq_test.act_as(:'learner_a');

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 1, 2)
    ->> 'status',
  'out_of_energy',
  'at 0, an answer is refused'
);

select is(
  (select count(*)::integer from public.attempt_answers where attempt_id = (select attempt_id from t_a)),
  2,
  'a refused answer records nothing'
);

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 1, 2)
    -> 'energy' ->> 'next_refill_at',
  to_jsonb(now() + interval '30 minutes') #>> '{}',
  'the refusal carries the time the next unit is due'
);

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000001', 0, 1)
    ->> 'status',
  'already_answered',
  'at 0, a repeat of a recorded round still reconciles to its result'
);

select is(
  public.start_lesson_attempt('l1', 'es') ->> 'status',
  'out_of_energy',
  'at 0, an attempt with a question left cannot be resumed'
);

select is(
  public.start_lesson_attempt('l2', 'es') ->> 'status',
  'out_of_energy',
  'at 0, a new attempt cannot be started'
);

select is(
  (select count(*)::integer from public.lesson_attempts where lesson_id = 'l2'),
  0,
  'a refused start creates no attempt'
);

-- --- Refill lifts the gate -------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '', true);
update public.learner_energy
   set balance = 0, computed_at = now() - interval '61 minutes'
 where user_id = :'learner_a';
select dq_test.act_as(:'learner_a');

select is(
  public.get_energy() -> 'energy' ->> 'balance', '2',
  'after 61 minutes at 0, two units have refilled'
);

select is(
  public.get_energy() -> 'energy' ->> 'next_refill_at',
  to_jsonb(now() - interval '61 minutes' + interval '90 minutes') #>> '{}',
  'the minute already waited toward the third unit carries over'
);

select is(
  public.start_lesson_attempt('l1', 'es') ->> 'status',
  'resumed',
  'once energy returns, the attempt resumes'
);

select is(
  public.start_lesson_attempt('l1', 'es') -> 'attempt' -> 'next' ->> 'question_id',
  'aaaaaaaa-0000-0000-0000-000000000002',
  'it resumes at the same question'
);

-- --- A wrong answer with 1 left -------------------------------------------------
reset role;
select set_config('request.jwt.claims', '', true);
update public.learner_energy set balance = 1, computed_at = now() where user_id = :'learner_a';
select dq_test.act_as(:'learner_a');

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 0, 2)
    ->> 'status',
  'ok',
  'a wrong answer with 1 left is recorded, not refused'
);

select is(
  public.get_energy() -> 'energy' ->> 'balance', '0',
  'and the balance stops at 0'
);

-- --- Completion at 0 -------------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '', true);
update public.learner_energy set balance = 1, computed_at = now() where user_id = :'learner_a';
select dq_test.act_as(:'learner_a');

select is(
  public.submit_answer((select attempt_id from t_a), 'aaaaaaaa-0000-0000-0000-000000000002', 1, 3)
    ->> 'is_final_question',
  'true',
  'the last missed question answered correctly with the last unit is the final one'
);

select is(
  public.start_lesson_attempt('l1', 'es') ->> 'status',
  'resumed',
  'at 0, an attempt with nothing left to answer still resumes'
);

select is(
  public.complete_lesson_attempt((select attempt_id from t_a), gen_random_uuid()) ->> 'status',
  'completed',
  'completing costs nothing and is allowed at 0'
);

-- =============================================================================
-- C. No client write path, no client reach into private
-- =============================================================================
select throws_ok(
  format('update public.learner_energy set balance = 25 where user_id = %L', :'learner_a'),
  '42501', null,
  'a learner cannot write their own energy'
);

select throws_ok(
  'select * from private.energy_settled(0, now() - interval ''1 day'', now())',
  '42501', null,
  'a learner cannot reach the private refill helpers'
);

reset role;
select set_config('request.jwt.claims', '', true);

select is(
  (select balance from public.learner_energy where user_id = :'learner_a'),
  0,
  'CONTROL: the denied writes changed nothing'
);

select * from finish();
rollback;
