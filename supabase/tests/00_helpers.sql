-- =============================================================================
-- DineroQuest pgTAP test helpers.
--
-- Run with: supabase test db
--
-- OWNER-ONLY BY DESIGN. This schema is reachable only by the owning role.
-- `authenticated` and `anon` have no USAGE on dq_test and must never be granted
-- it: a client able to call these helpers would not be a realistic client, and
-- the RLS and controlled-operation suites exist to prove what a real client
-- cannot do. The consequence for test authors is that a test may not touch
-- dq_test after act_as() or act_as_anon(). Resolve every helper value before
-- the switch (the suites use a psql `\gset` preamble) and return to the owning
-- role with a direct `reset role` plus a claims reset, not act_as_owner().
--
-- STATUS: EXECUTED 2026-09-19 against a local Supabase stack rebuilt from zero
-- by `supabase db reset`. These helpers load and the three suites run; see
-- DQ-AI-005 in docs/supporting/AI_EXECUTION_LOG.md for exactly what that local
-- run does and does not prove. It changed no capability status, and the
-- verification-evidence columns in docs/supporting/MIGRATION_LEDGER.md are the
-- owner's to update, not this file's.
-- =============================================================================

create schema if not exists dq_test;

-- Create an auth user directly. Only the columns Supabase's auth.users defines
-- as NOT NULL without a default are supplied.
create or replace function dq_test.create_user(p_id uuid, p_email text)
returns uuid
language plpgsql
as $$
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values (
    p_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    p_email,
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  )
  on conflict (id) do nothing;
  return p_id;
end;
$$;

-- Assume the identity of a learner for subsequent statements in this
-- transaction: set the authenticated role and the JWT claim auth.uid() reads.
create or replace function dq_test.act_as(p_user_id uuid)
returns void
language plpgsql
as $$
begin
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', p_user_id::text, 'role', 'authenticated')::text,
    true
  );
  perform set_config('role', 'authenticated', true);
end;
$$;

-- Assume the anonymous identity.
create or replace function dq_test.act_as_anon()
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'anon', true);
end;
$$;

-- Return to the owning role so a test can arrange fixtures.
create or replace function dq_test.act_as_owner()
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims', '', true);
  reset role;
end;
$$;

-- Fixed identifiers so tests read clearly.
create or replace function dq_test.learner_a() returns uuid
  language sql immutable as $$ select '11111111-1111-1111-1111-111111111111'::uuid $$;

create or replace function dq_test.learner_b() returns uuid
  language sql immutable as $$ select '22222222-2222-2222-2222-222222222222'::uuid $$;

-- =============================================================================
-- Loader self-check.
--
-- pg_prove treats every file under supabase/tests/ as a test file and fails the
-- whole run when one produces no TAP plan, so before this block `supabase test
-- db` reported "Result: FAIL" and exited 1 even when all three suites passed.
-- This block gives the loader an honest plan: it asserts that the six helpers
-- it just defined are present, which is the one thing this file is responsible
-- for. It deliberately does NOT open a transaction -- 01 to 03 depend on these
-- definitions persisting into their sessions.
-- =============================================================================
create extension if not exists pgtap with schema extensions;
select plan(6);

select has_function('dq_test', 'create_user',  'dq_test.create_user is installed');
select has_function('dq_test', 'act_as',       'dq_test.act_as is installed');
select has_function('dq_test', 'act_as_anon',  'dq_test.act_as_anon is installed');
select has_function('dq_test', 'act_as_owner', 'dq_test.act_as_owner is installed');
select has_function('dq_test', 'learner_a',    'dq_test.learner_a is installed');
select has_function('dq_test', 'learner_b',    'dq_test.learner_b is installed');

select * from finish();
