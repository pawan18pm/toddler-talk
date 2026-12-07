-- Guard: fails if any table in the public schema has Row Level Security switched off,
-- so a new table can't slip in unprotected. Also checks the bucket is private.
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

-- Every table from data-model.md exists.
select has_table('public', t, 'table ' || t || ' exists')
from unnest(array[
  'families', 'family_members', 'invites', 'children', 'questions', 'daily_questions',
  'starred_questions', 'recordings', 'answers', 'answer_children', 'share_links',
  'reactions', 'push_subscriptions', 'notifications_sent', 'events', 'feedback'
]) as t;

select is_empty(
  $$ select c.relname
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity $$,
  'every table in public has row level security on'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'storage.objects'::regclass),
  'storage.objects has row level security on'
);

-- The only table with RLS on but no policies is the server-only one.
select results_eq(
  $$ select c.relname::text collate "default"
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'
        and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)
      order by 1 $$,
  $$ values ('notifications_sent'::text) $$,
  'only notifications_sent has no policies (server only)'
);

select is((select public from storage.buckets where id = 'audio'), false, 'audio bucket is private');
select is((select file_size_limit from storage.buckets where id = 'audio'), 3145728::bigint, 'audio bucket max 3 MB');
select is((select allowed_mime_types from storage.buckets where id = 'audio'),
          array['audio/mp4', 'audio/webm'], 'audio bucket takes audio/mp4 and audio/webm only');

select * from finish();
rollback;
