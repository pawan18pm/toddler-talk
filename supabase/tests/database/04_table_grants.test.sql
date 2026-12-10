-- Guard: the exact read/add/change/delete permissions for signed-in users and
-- signed-out visitors. Added 10 Dec 2026 after the live project turned out not
-- to grant tables by default, unlike the local Docker stack. Passes on both only
-- if the grants are written out in a migration, so this gap can't come back.
-- (Only SELECT/INSERT/UPDATE/DELETE are compared: the local stack also hands out
-- housekeeping privileges such as TRUNCATE by default, which the app never uses.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(2);

select is(
  (select string_agg(t || ' ' || p, '; ' order by t)
     from (select table_name::text collate "C" as t,
                  string_agg(privilege_type::text, ',' order by privilege_type::text collate "C") as p
             from information_schema.role_table_grants
            where grantee = 'authenticated' and table_schema = 'public'
              and privilege_type in ('SELECT', 'INSERT', 'UPDATE', 'DELETE')
            group by table_name) g),
  'answer_children DELETE,INSERT,SELECT,UPDATE; answers DELETE,INSERT,SELECT,UPDATE; '
  || 'children DELETE,INSERT,SELECT,UPDATE; daily_questions DELETE,INSERT,SELECT,UPDATE; '
  || 'events INSERT,SELECT; families SELECT; family_members SELECT; feedback INSERT,SELECT; '
  || 'invites DELETE,INSERT,SELECT,UPDATE; push_subscriptions DELETE,INSERT,SELECT,UPDATE; '
  || 'questions SELECT; reactions DELETE,INSERT,SELECT,UPDATE; recordings DELETE,INSERT,SELECT,UPDATE; '
  || 'share_links DELETE,INSERT,SELECT,UPDATE; starred_questions DELETE,INSERT,SELECT,UPDATE',
  'signed-in users have exactly the planned table permissions (rows still limited by RLS; none on notifications_sent)');

select is_empty(
  $$ select table_name from information_schema.role_table_grants
      where grantee = 'anon' and table_schema = 'public' $$,
  'signed-out visitors have no table access at all');

select * from finish();
rollback;
