-- =============================================================================
-- DineroQuest migration 202609100002 — curriculum
--
-- Creates: public.units, public.lessons, public.questions
-- Authority: 07_DATABASE_AND_PRIVACY.md sections 5.2, 5.3, 5.4, 6.1, 7.2
--
-- Curriculum is shared published content, not personal data. RLS is still
-- enabled and forced on all three tables (07 section 6), because "RLS enabled
-- with no matching policy denies access, which is the correct failure mode".
--
-- questions is the answer key. It receives NO policy for anon or authenticated,
-- so a direct select returns nothing. It is reachable only through the
-- SECURITY DEFINER projection in migration 202609100004, which never selects
-- correct_option_index (07 section 7.2, layers 1 and 2).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- units
-- -----------------------------------------------------------------------------
create table public.units (
  id              text    primary key,
  slug            text    not null unique,
  order_index     integer not null,
  title_es        text    not null,
  title_en        text    not null,
  description_es  text    not null,
  description_en  text    not null,
  is_published    boolean not null default false,
  content_version integer not null default 1,
  constraint units_order_index_non_negative check (order_index >= 0),
  constraint units_content_version_positive  check (content_version >= 1)
);

comment on table public.units is
  'CURRICULUM. The six MVP subjects are budgeting, credit, banking, taxes, investing, remittances (02_MVP_SCOPE.md section 6). Slice 01 seeds only budgeting; DQ-DEC-006 prohibits fake or empty units.';

alter table public.units enable row level security;
alter table public.units force row level security;

-- Published units are world-readable. Unpublished units are readable by nobody
-- through a client path (07 section 6.1; negative test 17).
create policy units_select_published
  on public.units
  for select
  to anon, authenticated
  using (is_published);

revoke all on table public.units from anon, authenticated;
grant select on table public.units to anon, authenticated;

-- -----------------------------------------------------------------------------
-- lessons
-- -----------------------------------------------------------------------------
create table public.lessons (
  id                text        primary key,
  unit_id           text        not null references public.units (id),
  order_index       integer     not null,
  title_es          text        not null,
  title_en          text        not null,
  description_es    text        not null,
  description_en    text        not null,
  estimated_minutes integer     not null,
  is_published      boolean     not null default false,
  content_version   integer     not null default 1,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint lessons_order_index_non_negative   check (order_index >= 0),
  constraint lessons_estimated_minutes_positive check (estimated_minutes > 0),
  constraint lessons_content_version_positive   check (content_version >= 1)
);

comment on table public.lessons is
  'CURRICULUM. Lesson metadata. content_version is carried onto every attempt so a mid-attempt content change cannot silently rescore it (DQ-CAP-023).';

create index lessons_unit_id_order_idx on public.lessons (unit_id, order_index);

create trigger lessons_set_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

alter table public.lessons enable row level security;
alter table public.lessons force row level security;

-- A lesson is readable only if the lesson AND its parent unit are published.
-- Publication is enforced here, in policy, not in client query construction
-- (07 section 11, threat 14; negative tests 17 and 18).
create policy lessons_select_published
  on public.lessons
  for select
  to anon, authenticated
  using (
    is_published
    and exists (
      select 1
      from public.units u
      where u.id = lessons.unit_id
        and u.is_published
    )
  );

revoke all on table public.lessons from anon, authenticated;
grant select on table public.lessons to anon, authenticated;

-- -----------------------------------------------------------------------------
-- questions — THE ANSWER KEY. No client-role policy exists, by design.
-- -----------------------------------------------------------------------------
create table public.questions (
  id                   uuid    primary key default gen_random_uuid(),
  lesson_id            text    not null references public.lessons (id),
  order_index          integer not null,
  prompt_es            text    not null,
  prompt_en            text    not null,
  options_es           jsonb   not null,
  options_en           jsonb   not null,
  correct_option_index integer not null,
  explanation_es       text    not null,
  explanation_en       text    not null,
  content_version      integer not null default 1,
  constraint questions_order_index_non_negative check (order_index >= 0),
  constraint questions_content_version_positive check (content_version >= 1),
  constraint questions_correct_option_non_negative check (correct_option_index >= 0),
  -- Both languages must be JSON arrays.
  constraint questions_options_es_is_array check (jsonb_typeof(options_es) = 'array'),
  constraint questions_options_en_is_array check (jsonb_typeof(options_en) = 'array'),
  -- At least two options, or the question is not a choice.
  constraint questions_options_min_length check (jsonb_array_length(options_es) >= 2),
  -- Equal length in both languages. A mismatch would make correct_option_index
  -- mean different things in the two languages: a correctness AND fairness
  -- defect (07 section 5.4).
  constraint questions_options_same_length
    check (jsonb_array_length(options_es) = jsonb_array_length(options_en)),
  -- correct_option_index must address a real option.
  constraint questions_correct_option_in_range
    check (correct_option_index < jsonb_array_length(options_es))
);

comment on table public.questions is
  'CURRICULUM including the answer key. No RLS policy exists for anon or authenticated: a direct select returns nothing. Reachable only via get_lesson_content, which never projects correct_option_index (07 section 7.2).';
comment on column public.questions.correct_option_index is
  'NEVER readable by a client, under any projection, view, join, or embedded resource (07 section 6.3, negative tests 5 and 6).';

create unique index questions_lesson_order_idx
  on public.questions (lesson_id, order_index);

alter table public.questions enable row level security;
alter table public.questions force row level security;

-- Intentionally NO policy for anon or authenticated. Do not add one.
revoke all on table public.questions from anon, authenticated;
