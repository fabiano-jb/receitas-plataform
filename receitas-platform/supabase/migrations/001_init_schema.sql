-- 001_init_schema.sql
-- Base database setup for recipes platform (Auth + Profiles + Recipes + RLS).

-- Extensions used in this project.
create extension if not exists pgcrypto;

-- Profiles linked 1:1 with Supabase Auth users.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row when a new auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Controlled enum for recipe difficulty.
do $$
begin
  if not exists (select 1 from pg_type where typname = 'recipe_difficulty') then
    create type public.recipe_difficulty as enum ('Fácil', 'Médio', 'Difícil');
  end if;
end $$;

-- Receitas: id, criado em, autor (id + nome), título, descrição, ingredientes,
-- tempo de cozimento, dificuldade, categoria, instruções; image_url opcional.
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  ingredients jsonb not null default '[]'::jsonb,
  cook_time_minutes integer not null check (cook_time_minutes > 0),
  difficulty public.recipe_difficulty not null,
  category text not null,
  instructions jsonb not null default '[]'::jsonb,
  image_url text,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists recipes_set_updated_at on public.recipes;
create trigger recipes_set_updated_at
before update on public.recipes
for each row execute function public.set_updated_at();

-- Performance indexes for common filters and sorting.
create index if not exists recipes_author_id_idx on public.recipes(author_id);
create index if not exists recipes_created_at_idx on public.recipes(created_at desc);
create index if not exists recipes_category_idx on public.recipes(category);
create index if not exists recipes_difficulty_idx on public.recipes(difficulty);

-- Enable row level security.
alter table public.profiles enable row level security;
alter table public.recipes enable row level security;

-- profiles policies
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- recipes policies
drop policy if exists "recipes_select_public" on public.recipes;
create policy "recipes_select_public"
on public.recipes
for select
to anon, authenticated
using (true);

drop policy if exists "recipes_insert_authenticated_own" on public.recipes;
create policy "recipes_insert_authenticated_own"
on public.recipes
for insert
to authenticated
with check (auth.uid() = author_id);

drop policy if exists "recipes_update_own" on public.recipes;
create policy "recipes_update_own"
on public.recipes
for update
to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);

drop policy if exists "recipes_delete_own" on public.recipes;
create policy "recipes_delete_own"
on public.recipes
for delete
to authenticated
using (auth.uid() = author_id);

