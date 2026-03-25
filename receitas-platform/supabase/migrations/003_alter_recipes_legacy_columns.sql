-- 003_alter_recipes_legacy_columns.sql
-- Use this ONLY if you already applied an older 001_init_schema.sql that had
-- prep_time_minutes and no author_name / category / cook_time_minutes.
-- If starting fresh, run 001 only (it already defines the current shape).

alter table public.recipes add column if not exists author_name text;
alter table public.recipes add column if not exists category text;
alter table public.recipes add column if not exists cook_time_minutes integer;

-- Backfill from legacy column if it exists
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'recipes'
      and column_name = 'prep_time_minutes'
  ) then
    execute $u$
      update public.recipes
      set cook_time_minutes = prep_time_minutes
      where cook_time_minutes is null;
    $u$;
  end if;
end $$;

-- Default display name when missing (ajuste depois na app / manualmente)
update public.recipes
set author_name = 'Usuário'
where author_name is null or trim(author_name) = '';

update public.recipes
set category = 'Outros'
where category is null or trim(category) = '';

update public.recipes
set cook_time_minutes = 1
where cook_time_minutes is null or cook_time_minutes <= 0;

alter table public.recipes alter column author_name set not null;
alter table public.recipes alter column category set not null;
alter table public.recipes alter column cook_time_minutes set not null;

alter table public.recipes drop constraint if exists recipes_cook_time_minutes_pos;
alter table public.recipes
  add constraint recipes_cook_time_minutes_pos check (cook_time_minutes > 0);

alter table public.recipes drop column if exists prep_time_minutes;

create index if not exists recipes_category_idx on public.recipes(category);
