import { recipeRowToRecipe, type RecipeRow } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

export default async function ReceitaPage({
  params
}: {
  params: { id: string };
}) {
  const id = decodeURIComponent(params.id ?? "");
  let recipe = null as ReturnType<typeof recipeRowToRecipe> | null;
  let notFound = false;

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      notFound = true;
    } else if (data) {
      recipe = recipeRowToRecipe(data as RecipeRow);
    } else {
      notFound = true;
    }
  } catch {
    notFound = true;
  }

  if (notFound || !recipe) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
          <div className="text-xl font-semibold text-white">Receita não encontrada</div>
          <div className="mt-1 text-sm text-zinc-400">ID: {id || "(vazio)"}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <div className="relative h-56 w-full">
          {recipe.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={recipe.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-amber-500/20 via-rose-500/10 to-emerald-500/15" />
          )}
          <div className="absolute left-4 top-4 rounded-2xl bg-zinc-950/60 px-4 py-2 text-xs text-zinc-100 ring-1 ring-white/10">
            {recipe.category}
          </div>
        </div>

        <div className="space-y-6 p-6 md:p-8">
          <div>
            <h1 className="text-2xl font-semibold text-white">{recipe.title}</h1>
            <p className="mt-2 text-sm text-zinc-300">{recipe.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/5 px-3 py-1 text-zinc-200 ring-1 ring-white/10">
                {recipe.difficulty}
              </span>
              <span className="rounded-full bg-white/5 px-3 py-1 text-zinc-200 ring-1 ring-white/10">
                {recipe.cookTimeMinutes} min
              </span>
              <span className="rounded-full bg-white/5 px-3 py-1 text-zinc-200 ring-1 ring-white/10">
                por {recipe.authorName}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-zinc-950/30 p-5">
              <h2 className="text-base font-semibold text-white">Ingredientes</h2>
              <ul className="mt-3 space-y-2">
                {recipe.ingredients.map((ing, i) => (
                  <li key={`${ing}-${i}`} className="text-sm text-zinc-200">
                    <span className="mr-2 text-zinc-500">•</span>
                    {ing}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-950/30 p-5">
              <h2 className="text-base font-semibold text-white">Passo a passo</h2>
              <ol className="mt-3 space-y-3">
                {recipe.instructions.map((step, i) => (
                  <li key={`${step}-${i}`} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-xs font-semibold text-amber-200 ring-1 ring-white/10">
                      {i + 1}
                    </div>
                    <div className="text-sm text-zinc-200">{step}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
