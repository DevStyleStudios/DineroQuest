-- =============================================================================
-- XP tests (DQ-CAP-024; rule DQ-DEC-023: 10 for a lesson's first completion, 0 after).
--
-- Criteria 1–3 and 5 of DQ-CAP-024 at the database: awarded only by
-- complete_lesson_attempt; no client write path or amount parameter; a replay or a
-- second key never awards twice; a repeat completion awards 0; the status read
-- reports the stored figure; another learner's total is neither changed nor visible.
--
-- Same role discipline as 03 and 05: identifiers resolved as the owner; after
-- act_as() nothing touches dq_test; back to the owner with `reset role` plus a
-- claims reset.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

select dq_test.learner_a() as learner_a \gset
select dq_test.learner_b() as learner_b \gset

-- =============================================================================
-- Arrange (owner)
-- =============================================================================
select dq_test.create_user(:'learner_a', 'learner-a@dineroquest.invalid');
select dq_test.create_user(:'learner_b', 'learner-b@dineroquest.invalid');
insert into public.profiles (id, display_name, language)
values (:'learner_a', 'Ana', 'es'), (:'learner_b', 'Beto', 'en');

insert into public.units (id, slug, order_index, title_es, title_en,
                          description_es, description_en, is_published)
values ('xu', 'xu', 0, 'Unidad', 'Unit', 'd', 'd', true);

insert into public.lessons (id, unit_id, order_index, title_es, title_en,
                            description_es, description_en, estimated_minutes, is_published)
values ('x1', 'xu', 0, 'L1', 'L1', 'd', 'd', 5, true),
       ('x2', 'xu', 1, 'L2', 'L2', 'd', 'd', 5, true),
       ('x3', 'xu', 2, 'L3', 'L3', 'd', 'd', 5, true);

-- One question per lesson, correct option 0; x3 has two questions.
insert into public.questions (id, lesson_id, order_index, prompt_es, prompt_en,
                              options_es, options_en, correct_option_index,
                              explanation_es, explanation_en)
values ('bbbbbbbb-0000-0000-0000-000000000001', 'x1', 0, 'p', 'p',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e', 'e'),
       ('bbbbbbbb-0000-0000-0000-000000000002', 'x2', 0, 'p', 'p',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e', 'e'),
       ('bbbbbbbb-0000-0000-0000-000000000003', 'x3', 0, 'p', 'p',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e', 'e'),
       ('bbbbbbbb-0000-0000-0000-000000000004', 'x3', 1, 'p', 'p',
        '["si","no"]'::jsonb, '["yes","no"]'::jsonb, 0, 'e', 'e');

select has_column('public', 'profiles', 'xp', 'profiles.xp exists (DQ-CAP-024)');
select col_default_is('public', 'profiles', 'xp', '0', 'profiles.xp defaults to 0');
select has_column('public', 'lesson_attempts', 'xp_awarded', 'lesson_attempts.xp_awarded exists');

create temporary table t_ids (name text primary key, id uuid);
grant select, insert on t_ids to authenticated;

-- =============================================================================
-- First completion, replays, repeat completion (authenticated as A)
-- =============================================================================
select dq_test.act_as(:'learner_a');

select is((select xp from public.profiles where id = :'learner_a'), 0, 'a new account has 0 XP');

insert into t_ids select 'a1', (public.start_lesson_attempt('x1', 'es') -> 'attempt' ->> 'id')::uuid;
select is(public.submit_answer((select id from t_ids where name = 'a1'),
                            'bbbbbbbb-0000-0000-0000-000000000001', 0, 1) ->> 'is_correct', 'true', 'arrange: a1 answered correctly');

insert into t_ids values ('k1', gen_random_uuid());

select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a1'),
                                 (select id from t_ids where name = 'k1')) ->> 'xp_awarded',
  '10', 'the first completion of a lesson awards 10'
);
select is((select xp from public.profiles where id = :'learner_a'), 10, 'the total is 10');

select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a1'),
                                 (select id from t_ids where name = 'k1')) ->> 'repeat',
  'true', 'a replay with the same key is recognised as a repeat'
);
select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a1'),
                                 (select id from t_ids where name = 'k1')) ->> 'xp_awarded',
  '10', 'a replay returns the stored award, not a new one'
);
select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a1'), gen_random_uuid()) ->> 'xp_total',
  '10', 'a second key for the same attempt does not award again'
);
select is((select xp from public.profiles where id = :'learner_a'), 10, 'after three replays the total is still 10');

select is(
  public.get_attempt_status((select id from t_ids where name = 'a1')) ->> 'xp_awarded',
  '10', 'the status read reports the stored award (reconciliation, criterion 5)'
);
select is(
  public.get_attempt_status((select id from t_ids where name = 'a1')) ->> 'xp_total',
  '10', 'the status read reports the authoritative total'
);

insert into t_ids select 'a2', (public.start_lesson_attempt('x1', 'es') -> 'attempt' ->> 'id')::uuid;
select is(public.submit_answer((select id from t_ids where name = 'a2'),
                            'bbbbbbbb-0000-0000-0000-000000000001', 0, 1) ->> 'is_correct', 'true', 'arrange: a2 answered correctly');
select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a2'), gen_random_uuid()) ->> 'xp_awarded',
  '0', 'completing the same lesson again awards 0'
);
select is((select xp from public.profiles where id = :'learner_a'), 10, 'a repeat completion leaves the total at 10');

insert into t_ids select 'a3', (public.start_lesson_attempt('x2', 'es') -> 'attempt' ->> 'id')::uuid;
select is(public.submit_answer((select id from t_ids where name = 'a3'),
                            'bbbbbbbb-0000-0000-0000-000000000002', 0, 1) ->> 'is_correct', 'true', 'arrange: a3 answered correctly');
select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a3'), gen_random_uuid()) ->> 'xp_total',
  '20', 'the first completion of another lesson brings the total to 20'
);

insert into t_ids select 'a4', (public.start_lesson_attempt('x3', 'es') -> 'attempt' ->> 'id')::uuid;
select is(public.submit_answer((select id from t_ids where name = 'a4'),
                            'bbbbbbbb-0000-0000-0000-000000000003', 0, 1) ->> 'is_correct', 'true', 'arrange: a4 answered correctly');
select is(
  public.complete_lesson_attempt((select id from t_ids where name = 'a4'), gen_random_uuid()) ->> 'status',
  'attempt_incomplete', 'an unfinished attempt cannot complete'
);
select is((select xp from public.profiles where id = :'learner_a'), 20, 'an unfinished attempt awards nothing');

-- =============================================================================
-- No client write path (criterion 2)
-- =============================================================================
select throws_ok(
  format('update public.profiles set xp = 999 where id = %L', :'learner_a'),
  '42501', null, 'a learner cannot write their own XP total'
);
select throws_ok(
  'update public.lesson_attempts set xp_awarded = 999',
  '42501', null, 'a learner cannot write an attempt''s award'
);
select throws_ok(
  'select private.xp_first_completion()',
  '42501', null, 'a learner cannot reach the private award helper'
);
select is(
  (select count(*)::integer from public.profiles where id = :'learner_b'),
  0, 'a learner cannot see another learner''s profile or total'
);

reset role;
select set_config('request.jwt.claims', '', true);

-- =============================================================================
-- Consistency and isolation (owner)
-- =============================================================================
select is(
  (select xp from public.profiles where id = :'learner_a'),
  (select sum(xp_awarded)::integer from public.lesson_attempts where user_id = :'learner_a'),
  'the total equals the sum of stored awards'
);
select is((select xp from public.profiles where id = :'learner_b'), 0, 'another learner''s total is untouched');
select is(
  (select count(*)::integer from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname ~ 'xp'),
  0, 'no public function takes or sets an XP amount'
);
select is(
  (select count(*)::integer from information_schema.column_privileges
    where table_schema = 'public' and grantee in ('authenticated', 'anon')
      and privilege_type in ('UPDATE', 'INSERT')
      and ((table_name = 'profiles' and column_name = 'xp')
        or (table_name = 'lesson_attempts' and column_name = 'xp_awarded'))),
  0, 'no client role holds an insert or update grant on an XP column'
);

select * from finish();
rollback;
