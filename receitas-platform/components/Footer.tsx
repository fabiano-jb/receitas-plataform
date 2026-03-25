export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-zinc-950/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 text-xs text-zinc-400">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} Receitas. UI inicial.</span>
          <span className="text-zinc-500">
            Próximo passo: integrar Supabase (depois desta fase de design).
          </span>
        </div>
      </div>
    </footer>
  );
}

