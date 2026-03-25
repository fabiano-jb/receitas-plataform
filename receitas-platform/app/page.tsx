import RecipeFeedClient from "@/components/RecipeFeedClient";
import { recipeRowsToRecipes, type RecipeRow } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  let recipes = [] as ReturnType<typeof recipeRowsToRecipes>;
  let loadError: string | null = null;

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      loadError = error.message;
    } else {
      recipes = recipeRowsToRecipes((data ?? []) as RecipeRow[]);
    }
  } catch (e) {
    loadError =
      e instanceof Error
        ? e.message
        : "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local";
  }

  if (loadError) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-100">
          <p className="font-semibold text-white">Não foi possível carregar as receitas</p>
          <p className="mt-2 text-zinc-300">{loadError}</p>
        </div>
      </section>
    );
  }

  return <RecipeFeedClient recipes={recipes} />;
}
