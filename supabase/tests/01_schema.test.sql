-- =============================================================================
-- Schema and Slice 01 boundary assertions.
-- Covers 11_TEST_STRATEGY.md section 4.3 items 2, 3, 5, 7.
--
-- STATUS: NEVER EXECUTED. See supabase/tests/00_helpers.sql.
-- DQ-DEC-015: learner_energy, the round key, and the private schema added.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(56);

-- --- Tables that must exist -------------------------------------------------
select has_table('public', 'profiles',           'profiles exists');
select has_table('public', 'policy_acceptances', 'policy_acceptances exists');
select has_table('public', 'units',              'units exists');
select has_table('public', 'lessons',            'lessons exists');
select has_table('public', 'questions',          'questions exists');
select has_table('public', 'lesson_attempts',    'lesson_attempts exists');
select has_table('public', 'attempt_answers',    'attempt_answers exists');
select has_table('public', 'lesson_progress',    'lesson_progress exists');
select has_table('public', 'learner_energy',     'learner_energy exists (DQ-DEC-015)');

-- --- Tables that must NOT exist (DQ-DEC-006 boundary) -----------------------
select hasnt_table('public', 'activity_days',    'activity_days not created: streaks outside Slice 01');
select hasnt_table('public', 'support_requests', 'support_requests not created: DQ-CAP-042 outside Slice 01');
select hasnt_table('public', 'badges',           'badges not created: DQ-CAP-029 deferred');
select hasnt_table('public', 'user_badges',      'user_badges not created: DQ-CAP-029 deferred');

-- --- Columns that must NOT exist (DQ-DEC-006 boundary) ----------------------
select has_column('public', 'profiles', 'xp',
  'profiles.xp exists: XP is beta-critical (DQ-DEC-022, DQ-DEC-023)');
select hasnt_column('public', 'profiles', 'mistake_allowance_remaining',
  'profiles.mistake_allowance_remaining not created: energy lives in learner_energy (DQ-DEC-015)');
select hasnt_column('public', 'profiles', 'current_streak',
  'profiles.current_streak not created: streaks outside Slice 01');
select hasnt_column('public', 'profiles', 'longest_streak',
  'profiles.longest_streak not created');
select hasnt_column('public', 'profiles', 'last_activity_date',
  'profiles.last_activity_date not created');
select hasnt_column('public', 'profiles', 'timezone',
  'profiles.timezone not created: DQ-CAP-045 deferred');
select hasnt_column('public', 'profiles', 'current_level',
  'profiles.current_level not created: DQ-CAP-025 deferred');
select hasnt_column('public', 'profiles', 'leaderboard_enabled',
  'profiles.leaderboard_enabled not created: DQ-CAP-031 deferred');
select has_column('public', 'lesson_attempts', 'xp_awarded',
  'lesson_attempts.xp_awarded exists: the stored award (DQ-CAP-024)');

-- --- Functions that must NOT exist ------------------------------------------
select hasnt_function('public', 'restore_mistake_allowance',
  'restore_mistake_allowance absent: refill is time-based inside the operations, never a client call (DQ-DEC-015)');
select hasnt_function('public', 'delete_own_account',
  'delete_own_account absent: DQ-CAP-009 outside Slice 01');
select hasnt_function('public', 'submit_support_request',
  'submit_support_request absent: DQ-CAP-042 outside Slice 01');

-- --- RLS enabled AND forced on every table (07 section 12.12) ---------------
select is((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  true, 'profiles has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.profiles'::regclass),
  true, 'profiles forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.policy_acceptances'::regclass),
  true, 'policy_acceptances has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.policy_acceptances'::regclass),
  true, 'policy_acceptances forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.units'::regclass),
  true, 'units has RLS enabled');
select is((select relrowsecurity from pg_class where oid = 'public.lessons'::regclass),
  true, 'lessons has RLS enabled');
select is((select relrowsecurity from pg_class where oid = 'public.questions'::regclass),
  true, 'questions has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.questions'::regclass),
  true, 'questions forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.lesson_attempts'::regclass),
  true, 'lesson_attempts has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.lesson_attempts'::regclass),
  true, 'lesson_attempts forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.attempt_answers'::regclass),
  true, 'attempt_answers has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.attempt_answers'::regclass),
  true, 'attempt_answers forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.lesson_progress'::regclass),
  true, 'lesson_progress has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.lesson_progress'::regclass),
  true, 'lesson_progress forces RLS');
select is((select relrowsecurity from pg_class where oid = 'public.learner_energy'::regclass),
  true, 'learner_energy has RLS enabled');
select is((select relforcerowsecurity from pg_class where oid = 'public.learner_energy'::regclass),
  true, 'learner_energy forces RLS');

-- --- The answer key has no client-reachable policy (07 section 7.2 layer 1) -
select is(
  (select count(*)::integer from pg_policies where schemaname = 'public' and tablename = 'questions'),
  0,
  'questions has zero policies: the answer key is unreachable by any client role'
);

-- --- No client write policy on any learner-data table -----------------------
select is(
  (select count(*)::integer from pg_policies
    where schemaname = 'public'
      and tablename in ('lesson_attempts', 'attempt_answers', 'lesson_progress', 'learner_energy')
      and cmd <> 'SELECT'),
  0,
  'attempts, answers, progress and energy have no client write policy'
);

select is(
  (select count(*)::integer from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and cmd = 'INSERT'),
  0,
  'profiles has no INSERT policy: rows come only from create_own_profile'
);

-- --- Column-level grant on profiles (07 section 6.2 rule 3) -----------------
select is(
  (select count(*)::integer
     from information_schema.column_privileges
    where table_schema = 'public' and table_name = 'profiles'
      and grantee = 'authenticated' and privilege_type = 'UPDATE'
      and column_name not in ('display_name', 'language')),
  0,
  'authenticated may UPDATE only display_name and language on profiles'
);

-- --- Idempotency constraints (07 section 7.3) -------------------------------
select col_is_pk('public', 'attempt_answers', array['attempt_id', 'question_id', 'round'],
  'attempt_answers PK is (attempt_id, question_id, round): a repeat of a round cannot duplicate (DQ-DEC-015)');
select col_is_pk('public', 'policy_acceptances', array['user_id', 'policy_type', 'policy_version'],
  'policy_acceptances composite key prevents a duplicate consent record');
select col_is_unique('public', 'lesson_attempts', array['completion_idempotency_key'],
  'completion_idempotency_key is unique: completion cannot apply twice');
select col_is_pk('public', 'lesson_progress', array['user_id', 'lesson_id'],
  'lesson_progress PK is (user_id, lesson_id)');

-- --- Attempt model --------------------------------------------------------
select col_is_null('public', 'lesson_attempts', 'threshold_met',
  'threshold_met is nullable: not-yet-evaluated differs from evaluated-and-not-met');
select is(
  (select count(*)::integer from pg_constraint
    where conrelid = 'public.lesson_attempts'::regclass
      and conname in ('lesson_attempts_one_allowance_per_attempt', 'lesson_attempts_counts_within_total')),
  0,
  'the one-mistake constraints are gone: a wrong answer no longer ends the attempt (DQ-DEC-015)'
);

-- --- Controlled operations are SECURITY DEFINER with a pinned search_path ---
select is(
  (select count(*)::integer from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('create_own_profile','get_lesson_content','start_lesson_attempt',
                        'submit_answer','complete_lesson_attempt','get_attempt_status','get_energy')
      and p.prosecdef),
  7,
  'all seven controlled operations are SECURITY DEFINER'
);

select is(
  (select count(*)::integer from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('create_own_profile','get_lesson_content','start_lesson_attempt',
                        'submit_answer','complete_lesson_attempt','get_attempt_status','get_energy')
      and exists (select 1 from unnest(coalesce(p.proconfig, array[]::text[])) c
                   where c like 'search_path=%')),
  7,
  'all seven controlled operations pin search_path'
);

-- --- Anonymous callers may not execute any controlled operation -------------
select is(
  (select count(*)::integer from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('create_own_profile','get_lesson_content','start_lesson_attempt',
                        'submit_answer','complete_lesson_attempt','get_attempt_status','get_energy')
      and has_function_privilege('anon', p.oid, 'EXECUTE')),
  0,
  'anon may not execute any controlled operation'
);

-- --- The private schema is unreachable by any client role (DQ-DEC-015) -----
select is(has_schema_privilege('authenticated', 'private', 'USAGE'), false,
  'authenticated has no USAGE on private: the refill helpers that take a time are server-only');
select is(has_schema_privilege('anon', 'private', 'USAGE'), false,
  'anon has no USAGE on private');

select * from finish();
rollback;
