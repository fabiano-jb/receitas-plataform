import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-16 text-center text-sm text-zinc-400">
          Carregando login…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
