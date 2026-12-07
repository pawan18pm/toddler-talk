-- toddler talk: tables, types and data rules.
-- Source: docs/04-engineering/data-model.md (approved 6 Dec 2026).
-- Row Level Security and policies are in the next migration; storage in the one after.

-- ---------------------------------------------------------------------------
-- Types (enums). An enum only accepts the listed words, so a typo can't get in.
-- ---------------------------------------------------------------------------
create type public.plan_status       as enum ('none', 'trial', 'yearly', 'weekly', 'grace', 'ended');
create type public.plan_choice       as enum ('yearly', 'weekly');
create type public.member_role       as enum ('parent', 'family');
create type public.relationship      as enum ('grandparent', 'aunt_uncle', 'friend');
create type public.invite_status     as enum ('invited', 'accepted', 'revoked');
create type public.pal               as enum ('bloop', 'tri', 'squish', 'arch');
create type public.age_band          as enum ('1-2', '2-3', '3-4', '4-5');
create type public.question_kind     as enum ('open', 'pick_one');
create type public.daily_source      as enum ('daily', 'swap', 'starred', 'reask');
create type public.daily_status      as enum ('waiting', 'answered', 'skipped');
create type public.transcript_status as enum ('pending', 'done', 'failed', 'edited');
create type public.reaction_kind     as enum ('heart');
create type public.notification_kind as enum ('daily', 'reask', 'trial_day5', 'winback', 'payment');

-- ---------------------------------------------------------------------------
-- families: one per household. Holds the plan and the nudge.
-- ---------------------------------------------------------------------------
create table public.families (
  id                         uuid primary key default gen_random_uuid(),
  created_at                 timestamptz not null default now(),
  time_zone                  text not null default 'Asia/Kolkata' check (char_length(time_zone) <= 64),
  nudge_time                 time,                -- null = no nudge ("Skip for now")
  nudge_moments              text[] not null default '{}'
                               check (nudge_moments <@ array['dinner', 'bath', 'car', 'bedtime']),
  plan_status                public.plan_status not null default 'none',
  plan_period_end            timestamptz,
  trial_used                 boolean not null default false,
  plan_change_at_period_end  public.plan_choice,
  deletion_scheduled_for     timestamptz,
  tester_day_offset          integer not null default 0 check (tester_day_offset between 0 and 800),
  is_tester_family           boolean not null default false
);

-- ---------------------------------------------------------------------------
-- family_members: links a signed-in user to a family, with a role.
-- ---------------------------------------------------------------------------
create table public.family_members (
  id            uuid primary key default gen_random_uuid(),
  family_id     uuid not null references public.families (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  role          public.member_role not null,
  display_name  text not null check (char_length(display_name) between 1 and 40),
  relationship  public.relationship,
  joined_at     timestamptz not null default now(),
  removed_at    timestamptz,
  -- relationship is only for the 'family' role
  check (role = 'family' or relationship is null)
);
-- One user belongs to one family (for now): at most one active membership each.
create unique index family_members_one_active_family
  on public.family_members (user_id) where removed_at is null;
create index family_members_family_id on public.family_members (family_id);

-- ---------------------------------------------------------------------------
-- invites: a partner or family member who hasn't joined yet.
-- ---------------------------------------------------------------------------
create table public.invites (
  id            uuid primary key default gen_random_uuid(),
  family_id     uuid not null references public.families (id) on delete cascade,
  role          public.member_role not null,
  name          text not null check (char_length(name) between 1 and 40),
  relationship  public.relationship,
  email         text check (char_length(email) <= 254),
  token_hash    text not null unique check (char_length(token_hash) = 64),  -- SHA-256 hex
  status        public.invite_status not null default 'invited',
  invited_by    uuid not null references public.family_members (id) on delete cascade,
  created_at    timestamptz not null default now(),
  accepted_at   timestamptz,
  check (role = 'family' or relationship is null),
  check (role = 'family' or email is not null)   -- a partner needs the email they were invited with
);
create index invites_family_id on public.invites (family_id);

-- ---------------------------------------------------------------------------
-- children
-- ---------------------------------------------------------------------------
create table public.children (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  birthday    date not null,
  pal         public.pal not null,
  created_at  timestamptz not null default now(),
  removed_at  timestamptz       -- soft remove: answers stay
);
-- Two children in a family can't share a pal (removed children don't count).
create unique index children_one_pal_per_family
  on public.children (family_id, pal) where removed_at is null;
create index children_family_id on public.children (family_id);

-- ---------------------------------------------------------------------------
-- questions: the bank, loaded by supabase/seed.sql. Not personal data.
-- ---------------------------------------------------------------------------
create table public.questions (
  id             text primary key check (id ~ '^Q[0-9]{2,3}$'),
  age_band       public.age_band not null,
  host_pal       public.pal not null,
  kind           public.question_kind not null,
  text           text not null,
  choices        text[],
  follow_up_tip  text not null,
  is_reask       boolean not null default false,
  needs_sibling  boolean not null default false,
  active         boolean not null default true,
  -- pick-one questions have exactly two choices; open questions have none
  check ((kind = 'pick_one' and cardinality(choices) = 2) or (kind = 'open' and choices is null))
);

-- ---------------------------------------------------------------------------
-- recordings: the audio file's details. id is made on the phone.
-- ---------------------------------------------------------------------------
create table public.recordings (
  id               uuid primary key,
  family_id        uuid not null references public.families (id) on delete cascade,
  storage_path     text not null unique,
  mime_type        text not null check (mime_type in ('audio/mp4', 'audio/webm')),
  duration_ms      integer not null check (duration_ms between 0 and 125000),     -- 2 min 5 s
  size_bytes       integer not null check (size_bytes between 1 and 3145728),    -- 3 MB
  recorded_by      uuid not null references public.family_members (id),
  recorded_at      timestamptz not null,
  was_interrupted  boolean not null default false,
  -- the file must live in this family's folder: families/{family_id}/{id}.m4a|.mp4|.webm
  check (storage_path ~ ('^families/' || family_id::text || '/' || id::text || '\.(m4a|mp4|webm)$')),
  unique (id, family_id)   -- lets answers point at (recording, family) together
);

-- ---------------------------------------------------------------------------
-- answers: a kept take, shown in the Little Book.
-- ---------------------------------------------------------------------------
create table public.answers (
  id                     uuid primary key default gen_random_uuid(),
  family_id              uuid not null references public.families (id) on delete cascade,
  recording_id           uuid not null unique,
  question_id            text not null references public.questions (id),
  question_text          text not null,          -- snapshot, so editing the bank never changes memories
  asked_on               date not null,
  transcript             text check (char_length(transcript) <= 2000),
  transcript_status      public.transcript_status not null default 'pending',
  picked_choice          text,
  is_favourite           boolean not null default false,
  reask_of_answer_id     uuid,
  shared_with_circle_at  timestamptz,
  created_at             timestamptz not null default now(),
  unique (id, family_id),
  -- the recording must belong to the same family as the answer
  foreign key (recording_id, family_id) references public.recordings (id, family_id),
  -- a then-and-now pair must stay inside one family
  foreign key (reask_of_answer_id, family_id) references public.answers (id, family_id)
);
create index answers_family_id on public.answers (family_id);

-- A pick-one answer must match one of the question's choices.
create function public.answers_check_picked_choice() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.picked_choice is not null and not exists (
    select 1 from public.questions q
    where q.id = new.question_id and new.picked_choice = any (q.choices)
  ) then
    raise exception 'picked_choice "%" is not one of the choices for %', new.picked_choice, new.question_id
      using errcode = '23514';
  end if;
  return new;
end $$;
create trigger answers_check_picked_choice
  before insert or update of picked_choice, question_id on public.answers
  for each row execute function public.answers_check_picked_choice();

-- ---------------------------------------------------------------------------
-- answer_children: which children appear in an answer, with their age then.
-- ---------------------------------------------------------------------------
create table public.answer_children (
  answer_id             uuid not null references public.answers (id) on delete cascade,
  child_id              uuid not null references public.children (id) on delete restrict,  -- never lose answers
  age_months_at_answer  integer not null check (age_months_at_answer between 0 and 96),
  primary key (answer_id, child_id)
);
create index answer_children_child_id on public.answer_children (child_id);

-- ---------------------------------------------------------------------------
-- daily_questions: exactly one per child per day.
-- ---------------------------------------------------------------------------
create table public.daily_questions (
  id                  uuid primary key default gen_random_uuid(),
  child_id            uuid not null references public.children (id) on delete cascade,
  for_date            date not null,
  question_id         text not null references public.questions (id),
  source              public.daily_source not null default 'daily',
  status              public.daily_status not null default 'waiting',
  reask_of_answer_id  uuid references public.answers (id) on delete set null,
  snoozed_from        date,
  unique (child_id, for_date)
);

-- ---------------------------------------------------------------------------
-- starred_questions: "Questions for Maya", per child.
-- ---------------------------------------------------------------------------
create table public.starred_questions (
  child_id     uuid not null references public.children (id) on delete cascade,
  question_id  text not null references public.questions (id),
  created_at   timestamptz not null default now(),
  primary key (child_id, question_id)
);

-- ---------------------------------------------------------------------------
-- share_links: one memory per link. Only the token's SHA-256 hash is stored.
-- ---------------------------------------------------------------------------
create table public.share_links (
  id                   uuid primary key default gen_random_uuid(),
  answer_id            uuid not null references public.answers (id) on delete cascade,
  token_hash           text not null unique check (char_length(token_hash) = 64),
  recipient_member_id  uuid references public.family_members (id) on delete set null,
  created_by           uuid not null references public.family_members (id),
  created_at           timestamptz not null default now(),
  switched_off_at      timestamptz,
  first_opened_at      timestamptz,
  unique (id, answer_id)   -- lets reactions point at (link, answer) together
);
create index share_links_answer_id on public.share_links (answer_id);
create index share_links_recipient on public.share_links (recipient_member_id);

-- Removing a family member also switches off links sent to them (decision 20).
create function public.switch_off_links_of_removed_member() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.removed_at is not null and old.removed_at is null then
    update public.share_links
       set switched_off_at = coalesce(switched_off_at, now())
     where recipient_member_id = new.id;
  end if;
  return new;
end $$;
create trigger family_members_switch_off_links
  after update of removed_at on public.family_members
  for each row execute function public.switch_off_links_of_removed_member();

-- ---------------------------------------------------------------------------
-- reactions: one heart per link or per member per answer.
-- ---------------------------------------------------------------------------
create table public.reactions (
  id             uuid primary key default gen_random_uuid(),
  answer_id      uuid not null references public.answers (id) on delete cascade,
  share_link_id  uuid,
  member_id      uuid references public.family_members (id) on delete cascade,
  kind           public.reaction_kind not null default 'heart',
  created_at     timestamptz not null default now(),
  check (num_nonnulls(share_link_id, member_id) = 1),   -- from a link OR from the app, not both
  foreign key (share_link_id, answer_id) references public.share_links (id, answer_id) on delete cascade,
  unique (answer_id, share_link_id),
  unique (answer_id, member_id)
);

-- ---------------------------------------------------------------------------
-- push_subscriptions: web only, one per browser.
-- ---------------------------------------------------------------------------
create table public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.family_members (id) on delete cascade,
  endpoint    text not null unique check (char_length(endpoint) <= 1000),
  p256dh      text not null check (char_length(p256dh) <= 200),
  auth        text not null check (char_length(auth) <= 100),
  user_agent  text check (char_length(user_agent) <= 300),
  created_at  timestamptz not null default now(),
  failed_at   timestamptz
);

-- ---------------------------------------------------------------------------
-- notifications_sent: makes "one nudge a day" impossible to break.
-- ---------------------------------------------------------------------------
create table public.notifications_sent (
  family_id  uuid not null references public.families (id) on delete cascade,
  kind       public.notification_kind not null,
  for_date   date not null,
  sent_at    timestamptz not null default now(),
  primary key (family_id, kind, for_date)
);

-- ---------------------------------------------------------------------------
-- events: for metrics.md. Never child names, birthdays or transcripts in props.
-- ---------------------------------------------------------------------------
create table public.events (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid references public.families (id) on delete cascade,
  member_id  uuid references public.family_members (id) on delete cascade,
  name       text not null check (name ~ '^[a-z0-9_]{1,64}$'),
  props      jsonb not null default '{}' check (jsonb_typeof(props) = 'object'),
  at         timestamptz not null default now()
);
create index events_family_id on public.events (family_id);

-- ---------------------------------------------------------------------------
-- feedback
-- ---------------------------------------------------------------------------
create table public.feedback (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.family_members (id) on delete cascade,
  screen      text not null check (char_length(screen) <= 80),
  text        text not null check (char_length(text) between 1 and 2000),
  created_at  timestamptz not null default now()
);
