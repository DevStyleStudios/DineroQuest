-- =============================================================================
-- RLS negative tests — each asserts that an action FAILS TO TAKE EFFECT.
--
-- Covers the applicable subset of 07_DATABASE_AND_PRIVACY.md section 6.3.
-- Tests 7, 8, 9, 15 and 19 from that list are NOT APPLICABLE in Slice 01
-- because the column, function, or table they attack does not exist. Their
-- non-existence is asserted in 01_schema.test.sql, which is a stronger
-- guarantee than a denial. They must be added when the objects are.
--
-- ROLE DISCIPLINE — read before editing. Everything between the "Act as
-- Learner A" banner and the `reset role` below runs as the real `authenticated`
-- role, and everything after `act_as_anon()` runs as the real `anon` role.
-- Neither role has USAGE on the dq_test schema, and neither may be granted it:
-- a client that could reach the test helpers would not be a realistic client,
-- and these tests exist to prove what a real client cannot do. So the two
-- learner identifiers are resolved from dq_test ONCE, as the owning role, into
-- psql variables that are plain literals by the time the role changes; and the
-- owning role is restored with a direct `reset role`, not with
-- dq_test.act_as_owner(). Do not add a dq_test call inside an impersonated
-- block, and do not weaken the role switch to make one work.
--
-- STATUS: EXECUTED 2026-09-19 against a local Supabase stack rebuilt from zero
-- by `supabase db reset`; all 21 assertions passed. That run is local only.
-- See DQ-AI-005 in docs/supporting/AI_EXECUTION_LOG.md for what it does and
-- does not prove. No capability status was changed by it: DQ-CAP-032 and
-- DQ-CAP-034 remain owner-review items.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(27);

-- Resolve the fixed learner identifiers while still the owning role. After the
-- role switch these are plain literals, so no dq_test lookup happens again.
select dq_test.learner_a() as learner_a,
       dq_test.learner_b() as learner_b \gset

-- --- Arrange, as the owning role (bypasses RLS) -----------------------------
select dq_test.act_as_owner();
select dq_test.create_user(:'learner_a', 'learner-a@dineroquest.invalid');
select dq_test.create_user(:'learner_b', 'learner-b@dineroquest.invalid');

insert into public.profiles (id, display_name, language)
values (:'learner_a', 'Learner A', 'es'),
       (:'learner_b', 'Learner B', 'en');

insert into public.policy_acceptances (user_id, policy_type, policy_version)
values (:'learner_b', 'privacy', 'DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY');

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
values ('44444444-4444-4444-4444-444444444444', :'learner_b', 'l-pub', 1, 'en', 1);

insert into public.attempt_answers (attempt_id, question_id, selected_option_index, is_correct)
values ('44444444-4444-4444-4444-444444444444',
        '33333333-3333-3333-3333-333333333333', 1, true);

insert into public.lesson_progress (user_id, lesson_id, best_correct_answers, attempt_count)
values (:'learner_b', 'l-pub', 1, 1);

-- DQ-DEC-015: Learner B has spent energy.
insert into public.learner_energy (user_id, balance, computed_at)
values (:'learner_b', 7, now());

-- =============================================================================
-- Act as Learner A. Every assertion below must show a denial.
-- No dq_test reference may appear until the `reset role` further down.
-- =============================================================================
select dq_test.act_as(:'learner_a');

-- Positive control. If this fails, the denials below prove nothing, because a
-- broken grant would deny everything.
select is(
  (select count(*)::integer from public.profiles where id = :'learner_a'),
  1,
  'CONTROL: Learner A can read their own profile'
);

-- Role control. If this fails, every denial below is meaningless, because it
-- would have been produced by a privileged role rather than a real client.
select is(
  current_user::text,
  'authenticated',
  'CONTROL: the denials below are produced as the real authenticated role'
);

-- 07 section 6.3 test 1
select is(
  (select count(*)::integer from public.profiles where id = :'learner_b'),
  0,
  'NEG 1: Learner A cannot select Learner B profiles row'
);

-- 07 section 6.3 test 2 — no UPDATE privilege exists on lesson_progress at all
select throws_ok(
  format('update public.lesson_progress set attempt_count = 99 where user_id = %L', :'learner_b'),
  '42501',
  null,
  'NEG 2: Learner A cannot update Learner B lesson_progress'
);

-- 07 section 6.3 test 3
select is(
  (select count(*)::integer from public.lesson_attempts where user_id = :'learner_b'),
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
         :'learner_a', 'l-pub'),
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

-- 07 section 6.3 test 12 (the xp_awarded half since DQ-DEC-023)
select throws_ok(
  'update public.lesson_attempts set threshold_met = true',
  '42501',
  null,
  'NEG 12: Learner A cannot update lesson_attempts.threshold_met directly'
);

select throws_ok(
  'update public.lesson_attempts set xp_awarded = 100',
  '42501',
  null,
  'NEG 12b: Learner A cannot update lesson_attempts.xp_awarded directly'
);

-- 07 section 6.3 test 7 (since DQ-DEC-023)
select throws_ok(
  'update public.profiles set xp = 100',
  '42501',
  null,
  'NEG 7: Learner A cannot update their own profiles.xp'
);

-- 07 section 6.3 test 14
select is(
  public.submit_answer(
    '44444444-4444-4444-4444-444444444444',
    '33333333-3333-3333-3333-333333333333',
    0,
    1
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

-- DQ-DEC-015: energy is private to its learner and has no client write path.
select is(
  (select count(*)::integer from public.learner_energy where user_id = :'learner_b'),
  0,
  'NEG E1: Learner A cannot select Learner B learner_energy'
);

select throws_ok(
  format('update public.learner_energy set balance = 25 where user_id = %L', :'learner_b'),
  '42501',
  null,
  'NEG E2: Learner A cannot update Learner B learner_energy'
);

select throws_ok(
  format('insert into public.learner_energy (user_id, balance) values (%L, 25)', :'learner_a'),
  '42501',
  null,
  'NEG E3: Learner A cannot create an energy row for themselves'
);

-- 07 section 6.3 test 20
select is(
  (select count(*)::integer from public.policy_acceptances where user_id = :'learner_b'),
  0,
  'NEG 20: Learner A cannot select Learner B policy_acceptances'
);

-- 07 section 6.3 test 18
select is(
  (select count(*)::integer from public.lessons where id = 'l-unpub'),
  0,
  'NEG 18: an authenticated client cannot select an unpublished lesson'
);

-- Return to the owning role to inspect Learner B's rows. This is done with
-- direct statements because dq_test.act_as_owner() is unreachable from
-- `authenticated` and must stay unreachable. `reset role` undoes the role
-- switch act_as() made; clearing request.jwt.claims undoes the identity it set.
reset role;
select set_config('request.jwt.claims', '', true);

-- Neither of Learner B's rows was altered by anything above.
select is(
  (select attempt_count from public.lesson_progress
    where user_id = :'learner_b' and lesson_id = 'l-pub'),
  1,
  'Learner B lesson_progress is unchanged after every attack above'
);
select is(
  (select threshold_met from public.lesson_attempts
    where id = '44444444-4444-4444-4444-444444444444'),
  null,
  'Learner B attempt threshold_met is still unevaluated after every attack above'
);
select is(
  (select balance from public.learner_energy where user_id = :'learner_b'),
  7,
  'Learner B energy is unchanged after every attack above'
);

-- =============================================================================
-- Anonymous caller. Switched from the owning role; no dq_test reference may
-- appear after this line.
-- =============================================================================
select dq_test.act_as_anon();

-- Role control, for the same reason as the authenticated one above.
select is(
  current_user::text,
  'anon',
  'CONTROL: the denials below are produced as the real anon role'
);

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
