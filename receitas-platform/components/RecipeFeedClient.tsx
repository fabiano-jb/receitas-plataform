"use client";

import { useMemo, useState } from "react";
import type { Difficulty, Recipe } from "../lib/recipes";
import RecipeCard from "./RecipeCard";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export default function RecipeFeedClient({ recipes }: { recipes: Recipe[] }) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"Todas" | Difficulty>("Todas");
  const [category, setCategory] = useState<string>("Todas");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const r of recipes) unique.add(r.category);
    return ["Todas", ...Array.from(unique)];
  }, [recipes]);

  const difficulties = useMemo(() => {
    const diffs = Array.from(new Set(recipes.map((r) => r.difficulty))) as Difficulty[];
    const order: Difficulty[] = ["Fácil", "Médio", "Difícil"];
    return ["Todas", ...order.filter((d) => diffs.includes(d))] as const;
  }, [recipes]);

  const filtered = useMemo(() => {
    const q = normalize(query);

    return recipes.filter((r) => {
      const matchesQuery =
        q.length === 0
          ? true
          : normalize(r.title).includes(q) ||
            normalize(r.description).includes(q) ||
            r.ingredients.some((i) => normalize(i).includes(q));

      const matchesDifficulty =
        difficulty === "Todas" ? true : r.difficulty === difficulty;

      const matchesCategory = category === "Todas" ? true : r.category === category;

      return matchesQuery && matchesDifficulty && matchesCategory;
    });
  }, [recipes, query, difficulty, category]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Explore receitas</h1>
            <p className="text-sm text-zinc-400">
              Busque por título ou ingredientes e filtre por dificuldade e categoria.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDifficulty("Todas");
                setCategory("Todas");
              }}
              className="rounded-xl border border-white/10 bg-zinc-900/40 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900/70"
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <label className="mb-2 block text-xs text-zinc-400">Busca</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex: coco, lentilha, salada..."
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-2 block text-xs text-zinc-400">
              Dificuldade
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="mb-2 block text-xs text-zinc-400">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-zinc-400">
          {filtered.length} resultado{filtered.length === 1 ? "" : "s"}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
          <div className="text-base font-semibold text-white">Nada encontrado</div>
          <div className="mt-1 text-sm text-zinc-400">
            Tente ajustar a busca ou os filtros.
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </section>
  );
}

