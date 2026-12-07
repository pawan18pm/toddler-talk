-- toddler talk: the private "audio" bucket.
-- Files live at families/{family_id}/{recording_id}.m4a|.mp4|.webm.
-- The bucket itself refuses anything that isn't audio/mp4 or audio/webm, or is over 3 MB.
-- Nothing here is public: audio is played through signed links that expire within an hour.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 3145728, array['audio/mp4', 'audio/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Read (also needed to make a signed link): parents, any file in their family's folder;
-- family members, only the file behind an answer shared with the circle.
create policy "audio: read own family or shared"
  on storage.objects for select to authenticated
  using (bucket_id = 'audio' and private.can_read_audio(name));

-- Upload, replace and delete: parents only, in their own family's folder only.
create policy "audio: parents upload to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'audio' and private.can_write_audio(name));

create policy "audio: parents replace in own folder"
  on storage.objects for update to authenticated
  using (bucket_id = 'audio' and private.can_write_audio(name))
  with check (bucket_id = 'audio' and private.can_write_audio(name));

create policy "audio: parents delete in own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'audio' and private.can_write_audio(name));
