-- =============================================================================
-- DineroQuest migration 202609100001 — identity and consent
--
-- Creates: public.profiles, public.policy_acceptances
-- Authority: 07_DATABASE_AND_PRIVACY.md sections 5.1, 5.9, 6.1, 6.2, 12
-- Slice boundary: DQ-DEC-006
--
-- Row-level security is enabled AND forced in this same migration, per
-- 07 section 12.12: "A table that exists for even one migration without RLS is
-- a window."
--
-- DELIBERATE OMISSIONS from the 07 section 5.1 column list, each required by
-- DQ-DEC-006 ("no account-level allowance ... no XP schema or logic, no stored
-- timezone, streaks"):
--   xp                          -- XP is not in Slice 01
--   mistake_allowance_remaining -- the allowance is per attempt, not per account
--   current_streak              -- streaks are not in Slice 01
--   longest_streak              -- streaks are not in Slice 01
--   last_activity_date          -- streaks are not in Slice 01
--   timezone                    -- DQ-CAP-045 deferred; never created
--   current_level               -- DQ-CAP-025 deferred
--   leaderboard_enabled         -- DQ-CAP-031 deferred
-- Adding any of them later requires a new migration reviewed against 07.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Shared trigger function for updated_at maintenance.
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Maintains updated_at on row modification. SECURITY INVOKER; no privilege escalation.';

-- -----------------------------------------------------------------------------
-- profiles — one row per account, created by create_own_profile (DQ-DEC-006).
-- -----------------------------------------------------------------------------
create table public.profiles (
  id            uuid        primary key references auth.users (id) on delete cascade,
  display_name  text        not null,
  language      text        not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint profiles_display_name_length
    check (char_length(display_name) between 1 and 50),
  constraint profiles_language_supported
    check (language in ('es', 'en'))
);

comment on table public.profiles is
  'Learner profile. IDENTITY and PERSONAL data only. Email lives in auth.users and is never joined into a client-readable projection (07 section 5.1).';
comment on column public.profiles.display_name is
  'PERSONAL. How the learner is addressed within their own session. Never exposed to another learner; never machine-translated.';
comment on column public.profiles.language is
  'PERSONAL. Authoritative language preference (DQ-CAP-001).';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

-- Authenticated learners read only their own row (07 section 6.1).
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Authenticated learners update only their own row. The column-level grant
-- below — not this predicate — is what prevents writes to other columns
-- (07 section 6.2 rule 3).
create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No INSERT policy: rows are created only by create_own_profile, which is
-- SECURITY DEFINER and validates ownership itself (DQ-DEC-006).
-- No DELETE policy: account deletion (DQ-CAP-009) is outside Slice 01.

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, language) on table public.profiles to authenticated;

-- -----------------------------------------------------------------------------
-- policy_acceptances — consent record attributable to a policy version.
-- DQ-CAP-011. Composite primary key makes a retried registration incapable of
-- creating a duplicate consent record (07 sections 5.9 and 7.3).
-- -----------------------------------------------------------------------------
create table public.policy_acceptances (
  user_id        uuid        not null references public.profiles (id) on delete cascade,
  policy_type    text        not null,
  policy_version text        not null,
  accepted_at    timestamptz not null default now(),
  constraint policy_acceptances_pkey
    primary key (user_id, policy_type, policy_version),
  constraint policy_acceptances_type_supported
    check (policy_type in ('privacy', 'terms')),
  constraint policy_acceptances_version_present
    check (char_length(policy_version) between 1 and 100)
);

comment on table public.policy_acceptances is
  'CONSENT. Records which exact policy version the learner accepted (DQ-CAP-011). Slice 01 development uses the internal placeholder versions approved by DQ-DEC-006; those are not eligible for external beta or release.';

alter table public.policy_acceptances enable row level security;
alter table public.policy_acceptances force row level security;

create policy policy_acceptances_select_own
  on public.policy_acceptances
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy policy_acceptances_insert_own
  on public.policy_acceptances
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on table public.policy_acceptances from anon, authenticated;
grant select, insert on table public.policy_acceptances to authenticated;
