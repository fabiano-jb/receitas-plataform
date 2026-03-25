export type Difficulty = "Fácil" | "Médio" | "Difícil";

/** Formato usado na UI (cards, feed, detalhe). */
export type Recipe = {
  id: string;
  authorName: string;
  title: string;
  description: string;
  cookTimeMinutes: number;
  difficulty: Difficulty;
  category: string;
  imageUrl?: string | null;
  ingredients: string[];
  instructions: string[];
};

/** Linha retornada do Supabase (public.recipes). */
export type RecipeRow = {
  id: string;
  created_at: string;
  author_id: string;
  author_name: string;
  title: string;
  description: string;
  ingredients: unknown;
  cook_time_minutes: number;
  difficulty: string;
  category: string;
  instructions: unknown;
  image_url: string | null;
  updated_at: string;
};

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

function asDifficulty(v: string): Difficulty {
  if (v === "Fácil" || v === "Médio" || v === "Difícil") return v;
  return "Médio";
}

export function recipeRowToRecipe(row: RecipeRow): Recipe {
  return {
    id: row.id,
    authorName: row.author_name,
    title: row.title,
    description: row.description,
    cookTimeMinutes: row.cook_time_minutes,
    difficulty: asDifficulty(row.difficulty),
    category: row.category,
    imageUrl: row.image_url,
    ingredients: asStringArray(row.ingredients),
    instructions: asStringArray(row.instructions)
  };
}

export function recipeRowsToRecipes(rows: RecipeRow[] | null): Recipe[] {
  if (!rows?.length) return [];
  return rows.map(recipeRowToRecipe);
}
