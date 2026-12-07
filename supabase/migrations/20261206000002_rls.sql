-- toddler talk: who can see what (Row Level Security).
-- Source: "Who can see what" in docs/04-engineering/data-model.md.
--
-- Roles:
--   parent  : full access to their own family's rows (record, share, invite).
--   family  : reads child names and only answers shared with the circle; creates their own hearts.
--   anyone else (another family, or not signed in): nothing.
-- Server-only work (accepting invites, Grandma's link page, jobs) runs in Edge Functions
-- with the service role, which bypasses RLS and never ships in the app.

-- ---------------------------------------------------------------------------
-- 1. Helper functions, in a "private" schema the API doesn't expose.
--    They're SECURITY DEFINER so a policy on family_members can look up
--    family_members without looping back into its own policy.
--    Every check ignores removed members, so removal takes effect at once.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- My active membership id (null if not signed in or removed).
create function private.my_member_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.id from public.family_members m
  where m.user_id = auth.uid() and m.removed_at is null
  limit 1
$$;

-- My family id (any role).
create function private.my_family_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.family_id from public.family_members m
  where m.user_id = auth.uid() and m.removed_at is null
  limit 1
$$;

-- Am I an active parent in this family?
create function private.is_parent(fid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.family_members m
    where m.user_id = auth.uid() and m.removed_at is null
      and m.role = 'parent' and m.family_id = fid
  )
$$;

-- Am I an active member (parent or family) of this family?
create function private.is_member(fid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.family_members m
    where m.user_id = auth.uid() and m.removed_at is null and m.family_id = fid
  )
$$;

create function private.child_family(cid uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select c.family_id from public.children c where c.id = cid
$$;

create function private.answer_family(aid uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select a.family_id from public.answers a where a.id = aid
$$;

create function private.member_family(mid uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.family_id from public.family_members m where m.id = mid
$$;

-- Is this answer shared with the circle, and am I in its family?
create function private.can_see_shared_answer(aid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.answers a
    where a.id = aid and a.shared_with_circle_at is not null and private.is_member(a.family_id)
  )
$$;

-- Is this recording behind an answer that's shared with my family's circle?
create function private.can_see_shared_recording(rid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.answers a
    where a.recording_id = rid and a.shared_with_circle_at is not null and private.is_member(a.family_id)
  )
$$;

-- Can I play this audio file? Parents: any file in their family's folder.
-- Family members: only the file behind an answer shared with the circle.
create function private.can_read_audio(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select
    (split_part(object_name, '/', 1) = 'families'
       and split_part(object_name, '/', 2) = (select private.my_family_id())::text
       and private.is_parent(private.my_family_id()))
    or exists (
      select 1 from public.recordings r
      join public.answers a on a.recording_id = r.id
      where r.storage_path = object_name
        and a.shared_with_circle_at is not null
        and private.is_member(r.family_id)
    )
$$;

-- Can I write (upload, replace, delete) this audio file? Parents only, own folder only.
create function private.can_write_audio(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(object_name, '/', 1) = 'families'
     and split_part(object_name, '/', 2) = (select private.my_family_id())::text
     and private.is_parent(private.my_family_id())
     and object_name ~ '^families/[0-9a-f-]{36}/[0-9a-f-]{36}\.(m4a|mp4|webm)$'
$$;

revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- ---------------------------------------------------------------------------
-- 2. RLS on for every table. With RLS on and no matching policy, a row is invisible.
-- ---------------------------------------------------------------------------
alter table public.families           enable row level security;
alter table public.family_members     enable row level security;
alter table public.invites            enable row level security;
alter table public.children           enable row level security;
alter table public.questions          enable row level security;
alter table public.daily_questions    enable row level security;
alter table public.starred_questions  enable row level security;
alter table public.recordings         enable row level security;
alter table public.answers            enable row level security;
alter table public.answer_children    enable row level security;
alter table public.share_links        enable row level security;
alter table public.reactions          enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notifications_sent enable row level security;
alter table public.events             enable row level security;
alter table public.feedback           enable row level security;

-- ---------------------------------------------------------------------------
-- 3. Table privileges. Signed-out visitors (anon) get nothing at all;
--    Grandma's link goes through an Edge Function instead.
--    Some columns are server-only: a parent can't give themselves a paid plan,
--    the tester menu, or move a row into another family.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon;

revoke insert, update, delete on public.families from authenticated;
grant update (time_zone, nudge_time, nudge_moments, plan_change_at_period_end, deletion_scheduled_for)
  on public.families to authenticated;

revoke insert, update, delete on public.family_members from authenticated;
grant update (display_name, relationship, removed_at) on public.family_members to authenticated;

revoke insert, update, delete on public.questions from authenticated;
revoke all on public.notifications_sent from authenticated;
revoke update, delete on public.events from authenticated;
revoke update, delete on public.feedback from authenticated;

-- ---------------------------------------------------------------------------
-- 4. Policies.
--    "using" decides which existing rows you can see/change;
--    "with check" decides what a new or changed row is allowed to look like.
--    (select ...) around helpers lets Postgres work them out once per query.
-- ---------------------------------------------------------------------------

-- families: parents read and update their own family. Created by create_my_family().
create policy "parents read own family" on public.families
  for select to authenticated using ((select private.is_parent(id)));
create policy "parents update own family" on public.families
  for update to authenticated
  using ((select private.is_parent(id))) with check ((select private.is_parent(id)));

-- family_members: you see your own row; parents see and edit everyone in their family.
-- New members join only through the invite Edge Function.
create policy "members read self, parents read family" on public.family_members
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_parent(family_id)));
create policy "parents update family members" on public.family_members
  for update to authenticated
  using ((select private.is_parent(family_id))) with check ((select private.is_parent(family_id)));

-- invites: parents only, own family; the inviter must be themselves.
create policy "parents read invites" on public.invites
  for select to authenticated using ((select private.is_parent(family_id)));
create policy "parents create invites" on public.invites
  for insert to authenticated
  with check ((select private.is_parent(family_id)) and invited_by = (select private.my_member_id()));
create policy "parents update invites" on public.invites
  for update to authenticated
  using ((select private.is_parent(family_id)))
  with check ((select private.is_parent(family_id)) and private.member_family(invited_by) = family_id);
create policy "parents delete invites" on public.invites
  for delete to authenticated using ((select private.is_parent(family_id)));

-- children: parents only, own family. Family members get names via circle_children().
create policy "parents read children" on public.children
  for select to authenticated using ((select private.is_parent(family_id)));
create policy "parents add children" on public.children
  for insert to authenticated with check ((select private.is_parent(family_id)));
create policy "parents update children" on public.children
  for update to authenticated
  using ((select private.is_parent(family_id))) with check ((select private.is_parent(family_id)));
create policy "parents delete children" on public.children
  for delete to authenticated using ((select private.is_parent(family_id)));

-- questions: any signed-in person reads active questions. Nobody writes from the app.
create policy "signed-in read active questions" on public.questions
  for select to authenticated using (active);

-- daily_questions and starred_questions: parents, through the child's family.
create policy "parents read daily questions" on public.daily_questions
  for select to authenticated using (private.is_parent(private.child_family(child_id)));
create policy "parents add daily questions" on public.daily_questions
  for insert to authenticated
  with check (private.is_parent(private.child_family(child_id))
              and (reask_of_answer_id is null
                   or private.answer_family(reask_of_answer_id) = private.child_family(child_id)));
create policy "parents update daily questions" on public.daily_questions
  for update to authenticated
  using (private.is_parent(private.child_family(child_id)))
  with check (private.is_parent(private.child_family(child_id))
              and (reask_of_answer_id is null
                   or private.answer_family(reask_of_answer_id) = private.child_family(child_id)));
create policy "parents delete daily questions" on public.daily_questions
  for delete to authenticated using (private.is_parent(private.child_family(child_id)));

create policy "parents read starred" on public.starred_questions
  for select to authenticated using (private.is_parent(private.child_family(child_id)));
create policy "parents star" on public.starred_questions
  for insert to authenticated with check (private.is_parent(private.child_family(child_id)));
create policy "parents unstar" on public.starred_questions
  for delete to authenticated using (private.is_parent(private.child_family(child_id)));

-- recordings: parents, own family, recorded by someone in that family.
-- Family members can read the details of a recording behind a shared answer (to play it).
create policy "parents read recordings, circle reads shared" on public.recordings
  for select to authenticated
  using ((select private.is_parent(family_id)) or private.can_see_shared_recording(id));
create policy "parents add recordings" on public.recordings
  for insert to authenticated
  with check ((select private.is_parent(family_id)) and private.member_family(recorded_by) = family_id);
create policy "parents update recordings" on public.recordings
  for update to authenticated
  using ((select private.is_parent(family_id)))
  with check ((select private.is_parent(family_id)) and private.member_family(recorded_by) = family_id);
create policy "parents delete recordings" on public.recordings
  for delete to authenticated using ((select private.is_parent(family_id)));

-- answers: parents, own family. Family members read only answers shared with the circle.
create policy "parents read answers, circle reads shared" on public.answers
  for select to authenticated
  using ((select private.is_parent(family_id))
         or (shared_with_circle_at is not null and (select private.is_member(family_id))));
create policy "parents add answers" on public.answers
  for insert to authenticated with check ((select private.is_parent(family_id)));
create policy "parents update answers" on public.answers
  for update to authenticated
  using ((select private.is_parent(family_id))) with check ((select private.is_parent(family_id)));
create policy "parents delete answers" on public.answers
  for delete to authenticated using ((select private.is_parent(family_id)));

-- answer_children: parents tag their own answers to their own children.
-- Family members can see which child a shared answer is about.
create policy "parents read tags, circle reads shared" on public.answer_children
  for select to authenticated
  using (private.is_parent(private.answer_family(answer_id)) or private.can_see_shared_answer(answer_id));
create policy "parents add tags" on public.answer_children
  for insert to authenticated
  with check (private.is_parent(private.answer_family(answer_id))
              and private.child_family(child_id) = private.answer_family(answer_id));
create policy "parents update tags" on public.answer_children
  for update to authenticated
  using (private.is_parent(private.answer_family(answer_id)))
  with check (private.is_parent(private.answer_family(answer_id))
              and private.child_family(child_id) = private.answer_family(answer_id));
create policy "parents delete tags" on public.answer_children
  for delete to authenticated using (private.is_parent(private.answer_family(answer_id)));

-- share_links: parents create and switch off links to their own answers.
-- A link sent to a person must go to someone in the same family.
create policy "parents read links" on public.share_links
  for select to authenticated using (private.is_parent(private.answer_family(answer_id)));
create policy "parents create links" on public.share_links
  for insert to authenticated
  with check (private.is_parent(private.answer_family(answer_id))
              and created_by = (select private.my_member_id())
              and (recipient_member_id is null
                   or private.member_family(recipient_member_id) = private.answer_family(answer_id)));
create policy "parents switch off links" on public.share_links
  for update to authenticated
  using (private.is_parent(private.answer_family(answer_id)))
  with check (private.is_parent(private.answer_family(answer_id))
              and (recipient_member_id is null
                   or private.member_family(recipient_member_id) = private.answer_family(answer_id)));

-- reactions: parents read all hearts on their answers; family members add and read their own,
-- only on answers shared with them. Hearts from Grandma's link come through the server.
create policy "parents read hearts, members read own" on public.reactions
  for select to authenticated
  using (private.is_parent(private.answer_family(answer_id))
         or member_id = (select private.my_member_id()));
create policy "members heart shared answers" on public.reactions
  for insert to authenticated
  with check (member_id = (select private.my_member_id())
              and share_link_id is null
              and private.can_see_shared_answer(answer_id));

-- push_subscriptions: your own browsers only.
create policy "own push subscriptions" on public.push_subscriptions
  for all to authenticated
  using (member_id = (select private.my_member_id()))
  with check (member_id = (select private.my_member_id()));

-- notifications_sent: server only (no policies, no grants).

-- events: you can log events for yourself and your own family; nobody reads them from the app.
create policy "log own events" on public.events
  for insert to authenticated
  with check (member_id = (select private.my_member_id()) and family_id = (select private.my_family_id()));

-- feedback: you can send feedback and read what you sent.
create policy "send own feedback" on public.feedback
  for insert to authenticated with check (member_id = (select private.my_member_id()));
create policy "read own feedback" on public.feedback
  for select to authenticated using (member_id = (select private.my_member_id()));

-- ---------------------------------------------------------------------------
-- 5. Two app functions (called with supabase.rpc).
-- ---------------------------------------------------------------------------

-- Creates a family with the caller as its first parent. Needed because nobody
-- can insert into families directly. Fails if the caller already has a family.
create function public.create_my_family(display_name text, time_zone text default 'Asia/Kolkata')
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  new_family uuid;
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if exists (select 1 from public.family_members m where m.user_id = auth.uid() and m.removed_at is null) then
    raise exception 'already in a family' using errcode = '23505';
  end if;
  insert into public.families (time_zone) values (create_my_family.time_zone) returning id into new_family;
  insert into public.family_members (family_id, user_id, role, display_name)
    values (new_family, auth.uid(), 'parent', create_my_family.display_name);
  return new_family;
end $$;

-- Child names (and pals) for anyone in the family, including the 'family' role,
-- without exposing birthdays.
create function public.circle_children()
returns table (id uuid, name text, pal public.pal)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.pal from public.children c
  where c.family_id = private.my_family_id() and c.removed_at is null
  order by c.created_at
$$;

revoke all on function public.create_my_family(text, text) from public, anon;
revoke all on function public.circle_children() from public, anon;
grant execute on function public.create_my_family(text, text) to authenticated;
grant execute on function public.circle_children() to authenticated;
