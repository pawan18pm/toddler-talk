-- Storage isolation for the private "audio" bucket:
-- family B can't list, upload to, replace or delete family A's files;
-- a 'family' member reads only the file behind a shared answer.
-- (File type and the 3 MB limit are enforced by the bucket itself, checked in 01.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

-- ---------------------------------------------------------------------------
-- Fixtures (as the owner)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'asha@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'grandma@example.test'),
  ('33333333-3333-3333-3333-333333333333', 'bilal@example.test');

insert into public.families (id) values
  ('a0000000-0000-0000-0000-000000000000'),
  ('b0000000-0000-0000-0000-000000000000');

insert into public.family_members (id, family_id, user_id, role, display_name, relationship) values
  ('a1000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'parent', 'Asha', null),
  ('a2000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'family', 'Grandma Jo', 'grandparent'),
  ('b1000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333', 'parent', 'Bilal', null);

insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values
  ('ad000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000001-0000-0000-0000-000000000000.m4a', 'audio/mp4', 30000, 400000, 'a1000000-0000-0000-0000-000000000000', now()),
  ('ad000002-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000002-0000-0000-0000-000000000000.m4a', 'audio/mp4', 30000, 400000, 'a1000000-0000-0000-0000-000000000000', now());

insert into public.answers (id, family_id, recording_id, question_id, question_text, asked_on, shared_with_circle_at) values
  ('ae000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'ad000001-0000-0000-0000-000000000000', 'Q16', 'What makes you happy?', '2026-12-01', now()),
  ('ae000002-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'ad000002-0000-0000-0000-000000000000', 'Q16', 'What makes you happy?', '2026-12-02', null);

-- Family A's two files (ad000001 is behind the shared answer).
insert into storage.objects (bucket_id, name) values
  ('audio', 'families/a0000000-0000-0000-0000-000000000000/ad000001-0000-0000-0000-000000000000.m4a'),
  ('audio', 'families/a0000000-0000-0000-0000-000000000000/ad000002-0000-0000-0000-000000000000.m4a');

-- ---------------------------------------------------------------------------
-- 1. Bilal (family B)
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}', true);
set local role authenticated;

select is_empty($$ select 1 from storage.objects where bucket_id = 'audio' $$, 'B: cannot list or read any of A''s audio');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/a0000000-0000-0000-0000-000000000000/bd000009-0000-0000-0000-000000000000.m4a') $$, '42501', null, 'B: cannot upload into A''s folder');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'somewhere-else/bd000009-0000-0000-0000-000000000000.m4a') $$, '42501', null, 'B: cannot upload outside a family folder');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/b0000000-0000-0000-0000-000000000000/notes.txt') $$, '42501', null, 'B: cannot upload a non-audio file name, even in own folder');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/b0000000-0000-0000-0000-000000000000/bd000001-0000-0000-0000-000000000000.webm') $$, 'B: can upload into own folder');

-- Try to replace and delete A's files. Whether this is refused by RLS (0 rows)
-- or by Supabase's own guard (an error), A's files must still be there after.
do $$
begin
  begin
    update storage.objects set name = 'families/b0000000-0000-0000-0000-000000000000/stolen.m4a'
     where name like 'families/a0000000-0000-0000-0000-000000000000/%';
  exception when others then null;
  end;
  begin
    delete from storage.objects where name like 'families/a0000000-0000-0000-0000-000000000000/%';
  exception when others then null;
  end;
end $$;

select is_empty($$ update storage.objects set metadata = '{}' where name like 'families/a0000000-0000-0000-0000-000000000000/%' returning 1 $$, 'B: update reaches none of A''s files');

reset role;
select is(
  (select count(*) from storage.objects where name like 'families/a0000000-0000-0000-0000-000000000000/%'),
  2::bigint, 'A''s files are untouched after B''s replace and delete attempts');

-- ---------------------------------------------------------------------------
-- 2. Grandma Jo ('family' role in A)
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
set local role authenticated;

select results_eq(
  $$ select name from storage.objects where bucket_id = 'audio' $$,
  $$ values ('families/a0000000-0000-0000-0000-000000000000/ad000001-0000-0000-0000-000000000000.m4a'::text) $$,
  'family member can read only the audio behind the shared answer');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/a0000000-0000-0000-0000-000000000000/a2000009-0000-0000-0000-000000000000.m4a') $$, '42501', null, 'family member cannot upload audio');
select is_empty($$ update storage.objects set metadata = '{}' where bucket_id = 'audio' returning 1 $$, 'family member cannot change audio files');

-- ---------------------------------------------------------------------------
-- 3. Asha (parent of A)
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select is((select count(*) from storage.objects where bucket_id = 'audio'), 2::bigint, 'parent sees both own files and none of B''s');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/a0000000-0000-0000-0000-000000000000/ad000003-0000-0000-0000-000000000000.webm') $$, 'parent can upload into own folder');

-- ---------------------------------------------------------------------------
-- 4. Signed out
-- ---------------------------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;

select is_empty($$ select 1 from storage.objects where bucket_id = 'audio' $$, 'signed out: cannot see any audio');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('audio', 'families/a0000000-0000-0000-0000-000000000000/ad000009-0000-0000-0000-000000000000.m4a') $$, '42501', null, 'signed out: cannot upload audio');

select * from finish();
rollback;
