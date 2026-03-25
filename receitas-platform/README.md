# Receitas Platform

Plataforma de receitas em Next.js (App Router) com Supabase (Auth, Postgres, Storage).

## Variáveis de ambiente

1. Copie `.env.example` para `.env.local` na raiz do projeto.
2. Preencha com **Project URL** e **anon key** (Supabase → Project Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Rode `npm run dev`.

## App (integração)

- **Cliente browser:** `lib/supabase/client.ts`
- **Server Components / rotas:** `lib/supabase/server.ts`
- **Sessão + proteção de `/receitas/nova`:** `middleware.ts` + `lib/supabase/middleware.ts`
- **Cadastro:** cria usuário no Auth e faz `upsert` em `profiles` (`username`, `full_name`) — alinhe as colunas ao seu schema no Supabase.
- **Nova receita:** `insert` em `recipes` e upload opcional no bucket `recipe-images` em `{user_id}/{arquivo}`.
- **Home / detalhe:** leitura de `recipes` via anon (requer RLS de leitura pública nas receitas).

## Banco de dados (Supabase)

Os scripts SQL para setup do banco e storage estão em:

- `supabase/migrations/001_init_schema.sql`
- `supabase/migrations/002_storage_recipe_images.sql`
- `supabase/migrations/003_alter_recipes_legacy_columns.sql` (só se já rodou uma versão antiga de `recipes` com `prep_time_minutes`)
- `supabase/sql/recipes_table_supabase.sql` (só a tabela `recipes`, para colar no Supabase)

### Ordem de execução (SQL Editor do Supabase)

1. Execute `001_init_schema.sql`
2. Execute `002_storage_recipe_images.sql`
3. Só se necessário: `003_alter_recipes_legacy_columns.sql`

### O que está configurado

- Tabela `profiles` vinculada ao `auth.users`
- Trigger para criar profile automaticamente no cadastro
- Tabela `recipes`: `id`, `created_at`, `author_id`, `author_name` (nome de exibição), `title`, `description`, `ingredients` (jsonb), `cook_time_minutes`, `difficulty`, `category`, `instructions` (jsonb), `image_url` opcional, `updated_at`
- Apenas 2 tabelas no banco: `profiles` e `recipes`
- Índices para feed, categoria, dificuldade e data
- RLS com políticas:
  - leitura pública de receitas
  - insert/update/delete somente do autor
  - leitura e edição de perfil pelo próprio usuário autenticado
- Bucket `recipe-images` público para leitura
- Policies de storage com escrita apenas na pasta do próprio usuário (`auth.uid()/...`)

