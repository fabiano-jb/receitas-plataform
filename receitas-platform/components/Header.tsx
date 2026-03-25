import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  let email: string | null = null;
  try {
    const supabase = createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    email = user?.email ?? null;
  } catch {
    /* env ausente em dev */
  }

  return (
    <header className="border-b border-white/10 bg-zinc-950/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500/30 to-rose-500/30 ring-1 ring-white/10" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-white">Receitas</div>
            <div className="text-xs text-zinc-400">Compartilhe suas criações</div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center justify-end gap-2 text-sm md:gap-4">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/5 hover:text-white"
          >
            Início
          </Link>
          <Link
            href="/receitas/nova"
            className="rounded-lg bg-white/10 px-3 py-2 text-zinc-50 hover:bg-white/15"
          >
            Nova receita
          </Link>
          {email ? (
            <>
              <span className="hidden max-w-[10rem] truncate text-xs text-zinc-400 md:inline">
                {email}
              </span>
              <LogoutButton />
            </>
          ) : (
            <div className="flex gap-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/cadastro"
                className="rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                Cadastro
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
