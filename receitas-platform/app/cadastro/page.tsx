"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CadastroPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  return (
    <section className="mx-auto w-full max-w-md px-4 py-10">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-xl font-semibold text-white">Criar conta</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Os dados vão para o Auth do Supabase e para a tabela{" "}
          <code className="text-zinc-500">profiles</code>.
        </p>

        {errorMsg ? (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {errorMsg}
          </div>
        ) : null}
        {infoMsg ? (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            {infoMsg}
          </div>
        ) : null}

        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setErrorMsg(null);
            setInfoMsg(null);
            setLoading(true);
            try {
              const supabase = createClient();
              const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password: senha,
                options: {
                  data: {
                    username: username.trim(),
                    full_name: fullName.trim()
                  }
                }
              });

              if (error) {
                setErrorMsg(error.message);
                return;
              }

              if (data.user && data.session) {
                const { error: profileError } = await supabase.from("profiles").upsert(
                  {
                    id: data.user.id,
                    username: username.trim(),
                    full_name: fullName.trim()
                  },
                  { onConflict: "id" }
                );
                if (profileError) {
                  setErrorMsg(
                    `Conta criada, mas perfil: ${profileError.message}. Confira as políticas RLS da tabela profiles.`
                  );
                  return;
                }
                router.push("/");
                router.refresh();
                return;
              }

              setInfoMsg(
                "Conta criada. Se o projeto exige confirmação por e-mail, abra a mensagem enviada pelo Supabase antes de entrar."
              );
            } catch (err) {
              setErrorMsg(
                err instanceof Error
                  ? err.message
                  : "Verifique NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local"
              );
            } finally {
              setLoading(false);
            }
          }}
        >
          <div>
            <label className="mb-2 block text-xs text-zinc-400">Nome de usuário</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={2}
              autoComplete="username"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              placeholder="apelido único"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-zinc-400">Nome completo</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
              autoComplete="name"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              placeholder="Seu nome"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-zinc-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              placeholder="voce@email.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-zinc-400">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-500/90 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Criando..." : "Criar conta"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-zinc-400">
          Já tem conta?{" "}
          <Link href="/login" className="text-amber-400 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </section>
  );
}
