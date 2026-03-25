import Link from "next/link";
import type { Recipe } from "../lib/recipes";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/7 hover:border-white/15">
      <Link href={`/receita/${encodeURIComponent(recipe.id)}`}>
        <div className="relative h-40 w-full overflow-hidden">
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
          <div className="absolute left-3 top-3 rounded-xl bg-zinc-950/60 px-3 py-1 text-xs text-zinc-200 ring-1 ring-white/10">
            {recipe.category}
          </div>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="line-clamp-2 text-base font-semibold text-white">
            {recipe.title}
          </h3>
          <p className="line-clamp-2 text-sm text-zinc-300">
            {recipe.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-300 ring-1 ring-white/10">
              {recipe.difficulty}
            </span>
            <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-300 ring-1 ring-white/10">
              {recipe.cookTimeMinutes} min
            </span>
            <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-300 ring-1 ring-white/10">
              por {recipe.authorName}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
