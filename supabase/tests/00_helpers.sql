-- =============================================================================
-- DineroQuest pgTAP test helpers.
--
-- Run with: supabase test db
--
-- STATUS: WRITTEN BUT NEVER EXECUTED. No Supabase CLI, Docker, or local
-- Postgres was available on the authoring machine. Nothing in supabase/tests/
-- has produced a result, and no assertion below may be cited as evidence.
-- See docs/supporting/MIGRATION_LEDGER.md.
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
