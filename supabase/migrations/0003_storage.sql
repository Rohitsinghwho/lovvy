-- Storage for card photos.
-- A public bucket (so published cards can show images), with size/type limits
-- enforced by Supabase, and RLS so users can only write to their OWN folder.
-- Paths look like: <user_id>/<random>.<ext>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'card-photos',
  'card-photos',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can read objects in this bucket (it backs the public card pages).
create policy "card_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'card-photos');

-- A signed-in user may upload only into a top-level folder named after their id.
create policy "card_photos_owner_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'card-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "card_photos_owner_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'card-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "card_photos_owner_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'card-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
