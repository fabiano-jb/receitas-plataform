-- 002_storage_recipe_images.sql
-- Creates public read bucket for recipe images with authenticated write access.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipe-images',
  'recipe-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for recipe images.
drop policy if exists "recipe_images_public_read" on storage.objects;
create policy "recipe_images_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'recipe-images');

-- Authenticated users can upload into their own folder prefix: auth.uid()/...
drop policy if exists "recipe_images_insert_own_folder" on storage.objects;
create policy "recipe_images_insert_own_folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'recipe-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Authenticated users can update their own folder files.
drop policy if exists "recipe_images_update_own_folder" on storage.objects;
create policy "recipe_images_update_own_folder"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'recipe-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'recipe-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Authenticated users can delete their own folder files.
drop policy if exists "recipe_images_delete_own_folder" on storage.objects;
create policy "recipe_images_delete_own_folder"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'recipe-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

