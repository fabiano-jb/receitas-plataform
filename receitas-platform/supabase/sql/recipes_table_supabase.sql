-- Cole no SQL Editor do Supabase (depois de existir public.profiles e o enum recipe_difficulty).
-- Colunas pedidas:
-- id | criado em | nome de usuário | título | descrição | ingredientes | tempo de cozimento
-- | dificuldade | categoria | instruções
-- + author_id (FK ao perfil) + image_url opcional + updated_at (atualização automática via trigger do 001).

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

create index if not exists recipes_author_id_idx on public.recipes(author_id);
create index if not exists recipes_created_at_idx on public.recipes(created_at desc);
create index if not exists recipes_category_idx on public.recipes(category);
create index if not exists recipes_difficulty_idx on public.recipes(difficulty);
