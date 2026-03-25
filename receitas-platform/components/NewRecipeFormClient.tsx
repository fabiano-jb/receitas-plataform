"use client";

import { createClient } from "@/lib/supabase/client";
import type { Difficulty } from "@/lib/recipes";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const difficulties: Difficulty[] = ["Fácil", "Médio", "Difícil"];
const categories = ["Vegano", "Sobremesa", "Rápido", "Massa", "Veggie", "Outros"];

const BUCKET = "recipe-images";

export default function NewRecipeFormClient() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cookTimeMinutes, setCookTimeMinutes] = useState<number>(30);
  const [difficulty, setDifficulty] = useState<Difficulty>("Fácil");
  const [category, setCategory] = useState<string>("Outros");

  const [ingredients, setIngredients] = useState<string[]>([""]);
  const [instructions, setInstructions] = useState<string[]>([""]);

  const [ingredientDraft, setIngredientDraft] = useState("");
  const [instructionDraft, setInstructionDraft] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!imageFile) return;

    const url = URL.createObjectURL(imageFile);
    setImagePreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const canSubmit = useMemo(() => {
    if (title.trim().length < 3) return false;
    if (description.trim().length < 10) return false;
    if (!cookTimeMinutes || cookTimeMinutes <= 0) return false;
    if (ingredients.filter((i) => i.trim().length > 0).length < 1) return false;
    if (instructions.filter((s) => s.trim().length > 0).length < 1) return false;
    return true;
  }, [title, description, cookTimeMinutes, ingredients, instructions]);

  function commitIngredientDraft() {
    const v = ingredientDraft.trim();
    if (!v) return;
    setIngredients((prev) => [...prev.filter(Boolean), v]);
    setIngredientDraft("");
  }

  function commitInstructionDraft() {
    const v = instructionDraft.trim();
    if (!v) return;
    setInstructions((prev) => [...prev.filter(Boolean), v]);
    setInstructionDraft("");
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Nova receita</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Publicação salva no Supabase (tabela <code className="text-zinc-500">recipes</code>
              ). Imagem opcional no bucket <code className="text-zinc-500">{BUCKET}</code>.
            </p>
          </div>
        </div>

        {errorMsg ? (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        ) : null}

        <form
          className="mt-6 space-y-7"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!canSubmit) return;
            setErrorMsg(null);
            setLoading(true);

            try {
              const supabase = createClient();
              const {
                data: { user },
                error: userError
              } = await supabase.auth.getUser();

              if (userError || !user) {
                setErrorMsg("Faça login para publicar uma receita.");
                setLoading(false);
                return;
              }

              const { data: profile } = await supabase
                .from("profiles")
                .select("username, full_name")
                .eq("id", user.id)
                .maybeSingle();

              const authorName =
                profile?.username?.trim() ||
                profile?.full_name?.trim() ||
                user.email?.split("@")[0] ||
                "Usuário";

              const ingList = ingredients.map((i) => i.trim()).filter(Boolean);
              const instList = instructions.map((s) => s.trim()).filter(Boolean);

              let imageUrl: string | null = null;

              if (imageFile) {
                const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
                const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
                const path = `${user.id}/${safeName}`;

                const { error: upError } = await supabase.storage
                  .from(BUCKET)
                  .upload(path, imageFile, { upsert: false, contentType: imageFile.type });

                if (upError) {
                  setErrorMsg(`Upload da imagem: ${upError.message}`);
                  setLoading(false);
                  return;
                }

                const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
                imageUrl = pub.publicUrl;
              }

              const { data: inserted, error: insertError } = await supabase
                .from("recipes")
                .insert({
                  author_id: user.id,
                  author_name: authorName,
                  title: title.trim(),
                  description: description.trim(),
                  ingredients: ingList,
                  cook_time_minutes: cookTimeMinutes,
                  difficulty,
                  category: category.trim(),
                  instructions: instList,
                  image_url: imageUrl
                })
                .select("id")
                .single();

              if (insertError) {
                setErrorMsg(insertError.message);
                setLoading(false);
                return;
              }

              router.push(`/receita/${inserted.id}`);
              router.refresh();
            } catch (err) {
              setErrorMsg(err instanceof Error ? err.message : "Erro ao publicar.");
            } finally {
              setLoading(false);
            }
          }}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Título</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Ex: Lasanha de Abobrinha"
                className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Tempo de cozimento (min)</label>
              <input
                type="number"
                value={cookTimeMinutes}
                onChange={(e) => setCookTimeMinutes(Number(e.target.value))}
                required
                min={1}
                className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Dificuldade</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Categoria</label>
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

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              placeholder="Conte em poucas linhas o que torna essa receita especial..."
              className="w-full resize-y rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs text-zinc-400">Foto do prato (opcional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setImageFile(file);
                }}
                className="block w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border file:border-white/10 file:bg-white/5 file:px-3 file:py-2 file:text-sm file:text-zinc-100"
              />
              <div className="text-xs text-zinc-500">
                Arquivo enviado para{" "}
                <code className="text-zinc-600">{BUCKET}/{"{seu_id}"}/...</code>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-3">
                {imagePreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreviewUrl}
                    alt="Prévia da receita"
                    className="h-56 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center rounded-xl bg-white/5 text-sm text-zinc-500">
                    Selecione uma imagem
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">Ingredientes</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Adicione uma linha por ingrediente.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                value={ingredientDraft}
                onChange={(e) => setIngredientDraft(e.target.value)}
                placeholder="Ex: 1 cebola picada"
                className="flex-1 rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
              <button
                type="button"
                onClick={commitIngredientDraft}
                className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                Adicionar
              </button>
            </div>

            <div className="space-y-2">
              {ingredients
                .map((value, idx) => ({ value, idx }))
                .filter(({ value }) => value.trim().length > 0)
                .map(({ value, idx }) => (
                  <div
                    key={`${idx}-${value}`}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2"
                  >
                    <input
                      value={value}
                      onChange={(e) => {
                        const next = e.target.value;
                        setIngredients((prev) =>
                          prev.map((v, i) => (i === idx ? next : v))
                        );
                      }}
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIngredients((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="rounded-lg bg-white/5 px-2 py-1 text-xs text-zinc-200 hover:bg-white/10"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              {ingredients.filter((i) => i.trim().length > 0).length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-zinc-950/20 p-4 text-sm text-zinc-500">
                  Nenhum ingrediente ainda.
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-white">Passo a passo</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Uma instrução por linha.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                value={instructionDraft}
                onChange={(e) => setInstructionDraft(e.target.value)}
                placeholder="Ex: Cozinhe por 10 minutos em fogo baixo..."
                className="flex-1 rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
              <button
                type="button"
                onClick={commitInstructionDraft}
                className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                Adicionar
              </button>
            </div>

            <div className="space-y-2">
              {instructions
                .map((value, idx) => ({ value, idx }))
                .filter(({ value }) => value.trim().length > 0)
                .map(({ value, idx }) => (
                  <div
                    key={`${idx}-${value}`}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2"
                  >
                    <input
                      value={value}
                      onChange={(e) => {
                        const next = e.target.value;
                        setInstructions((prev) =>
                          prev.map((v, i) => (i === idx ? next : v))
                        );
                      }}
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInstructions((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="rounded-lg bg-white/5 px-2 py-1 text-xs text-zinc-200 hover:bg-white/10"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              {instructions.filter((s) => s.trim().length > 0).length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-zinc-950/20 p-4 text-sm text-zinc-500">
                  Nenhum passo ainda.
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="rounded-xl bg-amber-500/90 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Enviando..." : "Publicar receita"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
