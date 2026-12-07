-- Family isolation: a parent from family B can't select, insert, update or delete
-- family A's rows in any table; a 'family' member of A sees only shared answers;
-- signed-out visitors see nothing. Plus positive checks, so the tests can't pass
-- just because everything is blocked.
begin;
create extension if not exists pgtap with schema extensions;

select plan(107);

-- ===========================================================================
-- Fixtures (as the database owner, which bypasses RLS)
--   Family A: parent Asha, family member Grandma Jo, child Maya
--             answer ae1 is shared with the circle, answer ae2 is not
--   Family B: parent Bilal, child Zoya
-- ===========================================================================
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

insert into public.children (id, family_id, name, birthday, pal) values
  ('ac000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'Maya', '2023-03-01', 'bloop'),
  ('bc000000-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'Zoya', '2022-05-01', 'tri');

insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values
  ('ad000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000001-0000-0000-0000-000000000000.m4a', 'audio/mp4', 30000, 400000, 'a1000000-0000-0000-0000-000000000000', now()),
  ('ad000002-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000002-0000-0000-0000-000000000000.m4a', 'audio/mp4', 30000, 400000, 'a1000000-0000-0000-0000-000000000000', now()),
  ('bd000001-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'families/b0000000-0000-0000-0000-000000000000/bd000001-0000-0000-0000-000000000000.webm', 'audio/webm', 30000, 400000, 'b1000000-0000-0000-0000-000000000000', now()),
  ('bd000002-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'families/b0000000-0000-0000-0000-000000000000/bd000002-0000-0000-0000-000000000000.webm', 'audio/webm', 30000, 400000, 'b1000000-0000-0000-0000-000000000000', now());

insert into public.answers (id, family_id, recording_id, question_id, question_text, asked_on, picked_choice, shared_with_circle_at) values
  ('ae000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'ad000001-0000-0000-0000-000000000000', 'Q01', 'Is teddy sleepy or hungry?', '2026-12-01', 'Sleepy', now()),
  ('ae000002-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'ad000002-0000-0000-0000-000000000000', 'Q16', 'What makes you happy?', '2026-12-02', null, null),
  ('be000001-0000-0000-0000-000000000000', 'b0000000-0000-0000-0000-000000000000', 'bd000001-0000-0000-0000-000000000000', 'Q16', 'What makes you happy?', '2026-12-02', null, null);

insert into public.answer_children (answer_id, child_id, age_months_at_answer) values
  ('ae000001-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 45),
  ('ae000002-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 45),
  ('be000001-0000-0000-0000-000000000000', 'bc000000-0000-0000-0000-000000000000', 55);

insert into public.daily_questions (id, child_id, for_date, question_id) values
  ('aa000001-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', '2026-12-06', 'Q20');

insert into public.starred_questions (child_id, question_id) values
  ('ac000000-0000-0000-0000-000000000000', 'Q35');

insert into public.invites (id, family_id, role, name, relationship, token_hash, invited_by) values
  ('af000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'family', 'Uncle Raj', 'aunt_uncle', repeat('a', 64), 'a1000000-0000-0000-0000-000000000000');

insert into public.share_links (id, answer_id, token_hash, recipient_member_id, created_by) values
  ('a5000001-0000-0000-0000-000000000000', 'ae000001-0000-0000-0000-000000000000', repeat('b', 64), 'a2000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000');

-- a heart that came in through the share link (no member)
insert into public.reactions (id, answer_id, share_link_id) values
  ('a6000001-0000-0000-0000-000000000000', 'ae000001-0000-0000-0000-000000000000', 'a5000001-0000-0000-0000-000000000000');

insert into public.push_subscriptions (id, member_id, endpoint, p256dh, auth) values
  ('a7000001-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'https://push.example.test/a', 'key', 'secret');

insert into public.notifications_sent (family_id, kind, for_date) values
  ('a0000000-0000-0000-0000-000000000000', 'daily', '2026-12-06');

insert into public.events (id, family_id, member_id, name) values
  ('a8000001-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'answer_saved');

insert into public.feedback (id, member_id, screen, text) values
  ('a9000001-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'today', 'Love it');

-- ===========================================================================
-- 1. Bilal (parent of family B) against family A, table by table
-- ===========================================================================
select set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}', true);
set local role authenticated;

-- families
select is_empty($$ select 1 from public.families where id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select family A');
select throws_ok($$ insert into public.families (time_zone) values ('UTC') $$, '42501', null, 'B: cannot insert families directly');
select is_empty($$ update public.families set nudge_time = '19:00' where id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update family A');
select throws_ok($$ delete from public.families where id = 'a0000000-0000-0000-0000-000000000000' $$, '42501', null, 'B: cannot delete family A');

-- family_members
select is_empty($$ select 1 from public.family_members where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A members');
select throws_ok($$ insert into public.family_members (family_id, user_id, role, display_name) values ('a0000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333', 'parent', 'Sneaky') $$, '42501', null, 'B: cannot join family A');
select is_empty($$ update public.family_members set display_name = 'x' where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A members');
select throws_ok($$ delete from public.family_members where family_id = 'a0000000-0000-0000-0000-000000000000' $$, '42501', null, 'B: cannot delete A members');

-- invites
select is_empty($$ select 1 from public.invites where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A invites');
select throws_ok($$ insert into public.invites (family_id, role, name, relationship, token_hash, invited_by) values ('a0000000-0000-0000-0000-000000000000', 'family', 'X', 'friend', repeat('c', 64), 'b1000000-0000-0000-0000-000000000000') $$, '42501', null, 'B: cannot insert an invite into A');
select is_empty($$ update public.invites set status = 'revoked' where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A invites');
select is_empty($$ delete from public.invites where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A invites');

-- children
select is_empty($$ select 1 from public.children where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A children');
select throws_ok($$ insert into public.children (family_id, name, birthday, pal) values ('a0000000-0000-0000-0000-000000000000', 'X', '2023-01-01', 'arch') $$, '42501', null, 'B: cannot add a child to A');
select is_empty($$ update public.children set name = 'x' where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A children');
select is_empty($$ delete from public.children where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A children');

-- daily_questions
select is_empty($$ select 1 from public.daily_questions where child_id = 'ac000000-0000-0000-0000-000000000000' $$, 'B: cannot select A daily questions');
select throws_ok($$ insert into public.daily_questions (child_id, for_date, question_id) values ('ac000000-0000-0000-0000-000000000000', '2026-12-07', 'Q20') $$, '42501', null, 'B: cannot insert A daily questions');
select is_empty($$ update public.daily_questions set status = 'skipped' where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A daily questions');
select is_empty($$ delete from public.daily_questions where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A daily questions');

-- starred_questions
select is_empty($$ select 1 from public.starred_questions where child_id = 'ac000000-0000-0000-0000-000000000000' $$, 'B: cannot select A starred');
select throws_ok($$ insert into public.starred_questions (child_id, question_id) values ('ac000000-0000-0000-0000-000000000000', 'Q36') $$, '42501', null, 'B: cannot star for an A child');
select is_empty($$ update public.starred_questions set question_id = 'Q36' where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A starred');
select is_empty($$ delete from public.starred_questions where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A starred');

-- recordings
select is_empty($$ select 1 from public.recordings where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A recordings');
select throws_ok($$ insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values ('bd000009-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/bd000009-0000-0000-0000-000000000000.m4a', 'audio/mp4', 1000, 1000, 'b1000000-0000-0000-0000-000000000000', now()) $$, '42501', null, 'B: cannot insert a recording into A');
select is_empty($$ update public.recordings set was_interrupted = true where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A recordings');
select is_empty($$ delete from public.recordings where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A recordings');

-- answers
select is_empty($$ select 1 from public.answers where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A answers');
select throws_ok($$ insert into public.answers (family_id, recording_id, question_id, question_text, asked_on) values ('a0000000-0000-0000-0000-000000000000', 'bd000009-0000-0000-0000-000000000000', 'Q16', 'x', '2026-12-06') $$, '42501', null, 'B: cannot insert an answer into A');
select is_empty($$ update public.answers set shared_with_circle_at = now() where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A answers');
select is_empty($$ delete from public.answers where family_id = 'a0000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A answers');

-- answer_children
select is_empty($$ select 1 from public.answer_children where child_id = 'ac000000-0000-0000-0000-000000000000' $$, 'B: cannot select A answer tags');
select throws_ok($$ insert into public.answer_children (answer_id, child_id, age_months_at_answer) values ('ae000001-0000-0000-0000-000000000000', 'bc000000-0000-0000-0000-000000000000', 55) $$, '42501', null, 'B: cannot tag own child onto an A answer');
select throws_ok($$ insert into public.answer_children (answer_id, child_id, age_months_at_answer) values ('be000001-0000-0000-0000-000000000000', 'ac000000-0000-0000-0000-000000000000', 45) $$, '42501', null, 'B: cannot tag an A child onto own answer');
select is_empty($$ update public.answer_children set age_months_at_answer = 1 where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A answer tags');
select is_empty($$ delete from public.answer_children where child_id = 'ac000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A answer tags');

-- share_links
select is_empty($$ select 1 from public.share_links where answer_id = 'ae000001-0000-0000-0000-000000000000' $$, 'B: cannot select A share links');
select throws_ok($$ insert into public.share_links (answer_id, token_hash, created_by) values ('ae000002-0000-0000-0000-000000000000', repeat('d', 64), 'b1000000-0000-0000-0000-000000000000') $$, '42501', null, 'B: cannot make a link to an A answer');
select is_empty($$ update public.share_links set switched_off_at = now() where answer_id = 'ae000001-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot switch off A links');
select is_empty($$ delete from public.share_links where answer_id = 'ae000001-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A links');

-- reactions
select is_empty($$ select 1 from public.reactions where answer_id = 'ae000001-0000-0000-0000-000000000000' $$, 'B: cannot select A hearts');
select throws_ok($$ insert into public.reactions (answer_id, member_id) values ('ae000001-0000-0000-0000-000000000000', 'b1000000-0000-0000-0000-000000000000') $$, '42501', null, 'B: cannot heart an A answer');
select is_empty($$ update public.reactions set kind = 'heart' where answer_id = 'ae000001-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A hearts');
select is_empty($$ delete from public.reactions where answer_id = 'ae000001-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A hearts');

-- push_subscriptions
select is_empty($$ select 1 from public.push_subscriptions where member_id = 'a1000000-0000-0000-0000-000000000000' $$, 'B: cannot select A push subscriptions');
select throws_ok($$ insert into public.push_subscriptions (member_id, endpoint, p256dh, auth) values ('a1000000-0000-0000-0000-000000000000', 'https://push.example.test/b', 'k', 's') $$, '42501', null, 'B: cannot add a push subscription for an A member');
select is_empty($$ update public.push_subscriptions set failed_at = now() where member_id = 'a1000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot update A push subscriptions');
select is_empty($$ delete from public.push_subscriptions where member_id = 'a1000000-0000-0000-0000-000000000000' returning 1 $$, 'B: cannot delete A push subscriptions');

-- notifications_sent (server only: no access at all from the app)
select throws_ok($$ select 1 from public.notifications_sent $$, '42501', null, 'B: cannot select notifications_sent');
select throws_ok($$ insert into public.notifications_sent (family_id, kind, for_date) values ('a0000000-0000-0000-0000-000000000000', 'reask', '2026-12-06') $$, '42501', null, 'B: cannot insert notifications_sent');
select throws_ok($$ update public.notifications_sent set sent_at = now() $$, '42501', null, 'B: cannot update notifications_sent');
select throws_ok($$ delete from public.notifications_sent $$, '42501', null, 'B: cannot delete notifications_sent');

-- events
select is_empty($$ select 1 from public.events where family_id = 'a0000000-0000-0000-0000-000000000000' $$, 'B: cannot select A events');
select throws_ok($$ insert into public.events (family_id, member_id, name) values ('a0000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', 'fake') $$, '42501', null, 'B: cannot log events as A');
select throws_ok($$ update public.events set name = 'x' $$, '42501', null, 'B: cannot update events');
select throws_ok($$ delete from public.events $$, '42501', null, 'B: cannot delete events');

-- feedback
select is_empty($$ select 1 from public.feedback where member_id = 'a1000000-0000-0000-0000-000000000000' $$, 'B: cannot select A feedback');
select throws_ok($$ insert into public.feedback (member_id, screen, text) values ('a1000000-0000-0000-0000-000000000000', 'today', 'fake') $$, '42501', null, 'B: cannot send feedback as an A member');
select throws_ok($$ update public.feedback set text = 'x' $$, '42501', null, 'B: cannot update feedback');
select throws_ok($$ delete from public.feedback $$, '42501', null, 'B: cannot delete feedback');

-- the circle_children() function only returns B's own children
select results_eq($$ select name from public.circle_children() $$, $$ values ('Zoya') $$, 'B: circle_children() shows only own children');

-- Back to the owner: everything of A's is untouched.
reset role;
select ok(
  (select nudge_time is null from public.families where id = 'a0000000-0000-0000-0000-000000000000')
  and (select count(*) from public.family_members where family_id = 'a0000000-0000-0000-0000-000000000000') = 2
  and (select display_name from public.family_members where id = 'a1000000-0000-0000-0000-000000000000') = 'Asha'
  and (select count(*) from public.children where family_id = 'a0000000-0000-0000-0000-000000000000') = 1
  and (select count(*) from public.answers where family_id = 'a0000000-0000-0000-0000-000000000000') = 2
  and (select shared_with_circle_at is null from public.answers where id = 'ae000002-0000-0000-0000-000000000000')
  and (select switched_off_at is null from public.share_links where id = 'a5000001-0000-0000-0000-000000000000')
  and (select count(*) from public.reactions) = 1
  and (select count(*) from public.notifications_sent) = 1,
  'family A data is unchanged after B''s attempts'
);

-- ===========================================================================
-- 2. Grandma Jo ('family' role in A): shared answers only, own hearts only
-- ===========================================================================
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
set local role authenticated;

select results_eq($$ select id from public.answers $$, $$ values ('ae000001-0000-0000-0000-000000000000'::uuid) $$, 'family member sees only the shared answer');
select is_empty($$ select 1 from public.answers where id = 'ae000002-0000-0000-0000-000000000000' $$, 'family member cannot read the unshared answer');
select results_eq($$ select id from public.recordings $$, $$ values ('ad000001-0000-0000-0000-000000000000'::uuid) $$, 'family member sees only the shared recording');
select results_eq($$ select answer_id from public.answer_children $$, $$ values ('ae000001-0000-0000-0000-000000000000'::uuid) $$, 'family member sees tags of the shared answer only');
select is_empty($$ select 1 from public.children $$, 'family member cannot read the children table (birthdays)');
select results_eq($$ select name from public.circle_children() $$, $$ values ('Maya') $$, 'family member gets child names via circle_children()');
select is_empty($$ select 1 from public.families $$, 'family member cannot read the family row (plan, nudge)');
select results_eq($$ select id from public.family_members $$, $$ values ('a2000000-0000-0000-0000-000000000000'::uuid) $$, 'family member sees only their own member row');
select is_empty($$ select 1 from public.invites $$, 'family member cannot read invites');
select is_empty($$ select 1 from public.share_links $$, 'family member cannot read share links');
select is_empty($$ select 1 from public.daily_questions $$, 'family member cannot read daily questions');
select is_empty($$ update public.answers set shared_with_circle_at = now() where id = 'ae000002-0000-0000-0000-000000000000' returning 1 $$, 'family member cannot share an answer');
select is_empty($$ update public.answers set transcript = 'x' where id = 'ae000001-0000-0000-0000-000000000000' returning 1 $$, 'family member cannot edit a shared answer');
select throws_ok($$ insert into public.answers (family_id, recording_id, question_id, question_text, asked_on) values ('a0000000-0000-0000-0000-000000000000', 'ad000002-0000-0000-0000-000000000000', 'Q16', 'x', '2026-12-06') $$, '42501', null, 'family member cannot create answers');
select throws_ok($$ insert into public.reactions (answer_id, member_id) values ('ae000002-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000') $$, '42501', null, 'family member cannot heart an unshared answer');
select throws_ok($$ insert into public.reactions (answer_id, member_id) values ('ae000001-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000') $$, '42501', null, 'family member cannot heart as someone else');
select lives_ok($$ insert into public.reactions (id, answer_id, member_id) values ('a6000002-0000-0000-0000-000000000000', 'ae000001-0000-0000-0000-000000000000', 'a2000000-0000-0000-0000-000000000000') $$, 'family member can heart a shared answer');
select results_eq($$ select id from public.reactions $$, $$ values ('a6000002-0000-0000-0000-000000000000'::uuid) $$, 'family member reads only their own heart');

-- ===========================================================================
-- 3. Asha (parent of A): full access to her own family, but not server-only columns
-- ===========================================================================
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;

select is((select count(*) from public.answers), 2::bigint, 'parent sees both own answers (and none of B''s)');
select is((select count(*) from public.reactions), 2::bigint, 'parent sees every heart on own answers');
select lives_ok($$ update public.families set nudge_time = '19:30' where id = 'a0000000-0000-0000-0000-000000000000' $$, 'parent can set the nudge time');
select throws_ok($$ update public.families set plan_status = 'yearly' $$, '42501', null, 'parent cannot give themselves a plan (server only)');
select throws_ok($$ update public.families set is_tester_family = true $$, '42501', null, 'parent cannot switch on the tester menu (server only)');
select throws_ok($$ update public.family_members set role = 'parent' where id = 'a2000000-0000-0000-0000-000000000000' $$, '42501', null, 'parent cannot change a member''s role from the app');
select lives_ok($$ insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values ('ad000003-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000003-0000-0000-0000-000000000000.webm', 'audio/webm', 5000, 9000, 'a1000000-0000-0000-0000-000000000000', now()) $$, 'parent can add a recording');
select throws_ok($$ insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values ('ad000004-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/b0000000-0000-0000-0000-000000000000/ad000004-0000-0000-0000-000000000000.webm', 'audio/webm', 5000, 9000, 'a1000000-0000-0000-0000-000000000000', now()) $$, '23514', null, 'a recording path must be in its own family''s folder');
select throws_ok($$ insert into public.recordings (id, family_id, storage_path, mime_type, duration_ms, size_bytes, recorded_by, recorded_at) values ('ad000005-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000000', 'families/a0000000-0000-0000-0000-000000000000/ad000005-0000-0000-0000-000000000000.webm', 'audio/webm', 5000, 4000000, 'a1000000-0000-0000-0000-000000000000', now()) $$, '23514', null, 'a recording over 3 MB is refused');
select throws_ok($$ insert into public.answers (family_id, recording_id, question_id, question_text, asked_on, picked_choice) values ('a0000000-0000-0000-0000-000000000000', 'ad000003-0000-0000-0000-000000000000', 'Q01', 'Is teddy sleepy or hungry?', '2026-12-06', 'Purple') $$, '23514', null, 'a pick-one answer must be one of the choices');
select throws_ok($$ insert into public.answers (family_id, recording_id, question_id, question_text, asked_on) values ('a0000000-0000-0000-0000-000000000000', 'bd000002-0000-0000-0000-000000000000', 'Q16', 'x', '2026-12-06') $$, '23503', null, 'an answer cannot use another family''s recording');
select throws_ok($$ insert into public.children (family_id, name, birthday, pal) values ('a0000000-0000-0000-0000-000000000000', 'Ria', '2024-01-01', 'bloop') $$, '23505', null, 'two children in a family cannot share a pal');
select throws_ok($$ insert into public.daily_questions (child_id, for_date, question_id) values ('ac000000-0000-0000-0000-000000000000', '2026-12-06', 'Q21') $$, '23505', null, 'only one daily question per child per day');

-- Removing Grandma switches off her link and her access at once.
select lives_ok($$ update public.family_members set removed_at = now() where id = 'a2000000-0000-0000-0000-000000000000' $$, 'parent can remove a family member');
select ok((select switched_off_at is not null from public.share_links where id = 'a5000001-0000-0000-0000-000000000000'), 'removing a member switches off links sent to them');

select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
select is_empty($$ select 1 from public.answers $$, 'a removed member can no longer read shared answers');
select is_empty($$ select 1 from public.circle_children() $$, 'a removed member can no longer see child names');

-- ===========================================================================
-- 4. Signed-out visitors (anon): nothing at all
-- ===========================================================================
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;

select throws_ok($$ select 1 from public.answers $$, '42501', null, 'signed out: cannot read answers');
select throws_ok($$ select 1 from public.children $$, '42501', null, 'signed out: cannot read children');
select throws_ok($$ select 1 from public.questions $$, '42501', null, 'signed out: cannot read questions');
select throws_ok($$ select * from public.circle_children() $$, '42501', null, 'signed out: cannot call circle_children()');
select throws_ok($$ select public.create_my_family('x') $$, '42501', null, 'signed out: cannot call create_my_family()');

-- ===========================================================================
-- 5. A brand-new user can create exactly one family through create_my_family()
-- ===========================================================================
reset role;
insert into auth.users (id, email) values ('44444444-4444-4444-4444-444444444444', 'new@example.test');
select set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}', true);
set local role authenticated;

select lives_ok($$ select public.create_my_family('Dev') $$, 'a new user can create their family');
select is((select count(*) from public.families), 1::bigint, 'the new parent sees only their new family');
select throws_ok($$ select public.create_my_family('Dev again') $$, '23505', null, 'a user cannot create a second family');
select is((select count(*) from public.questions), 60::bigint, 'signed-in users can read all 60 questions');

select * from finish();
rollback;
