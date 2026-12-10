-- 🔒 Explicit table permissions for signed-in users and the server role.
--
-- Why: the local Supabase in Docker grants every new table to `authenticated`
-- and `service_role` by default, and the earlier migrations only took some of
-- that away. The live Mumbai project does not grant by default, so a signed-in
-- parent could not read or write any table and back-up failed (10 Dec 2026).
--
-- This grants exactly what the local stack had (and the 143 checks passed
-- against), no more. Row Level Security still decides WHICH rows each family
-- can touch; these lines only decide which kinds of action are possible at all.
-- `anon` (signed-out visitors) gets nothing, as before.

-- Signed-in users: full read/write, row access limited by RLS policies.
grant select, insert, update, delete on
  public.children,
  public.recordings,
  public.answers,
  public.answer_children,
  public.daily_questions,
  public.invites,
  public.share_links,
  public.reactions,
  public.starred_questions,
  public.push_subscriptions
to authenticated;

-- Signed-in users: read only. Families and members are created by
-- create_my_family(); the column-level UPDATE grants in 20261206000002_rls.sql stay.
grant select on public.families, public.family_members, public.questions to authenticated;

-- Signed-in users: add and read, never change or delete.
grant select, insert on public.events, public.feedback to authenticated;

-- public.notifications_sent: no access for signed-in users (server only).

-- Server role (Edge Functions and scheduled jobs only; never in the app).
grant select, insert, update, delete on all tables in schema public to service_role;
