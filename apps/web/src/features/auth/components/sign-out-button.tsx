"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setIsPending(true);
    setError(null);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError(result.error.message ?? "Não foi possível encerrar a sessão agora.");
        return;
      }

      router.push("/login");
      router.refresh();
    } catch (currentError) {
      setError(
        currentError instanceof Error
          ? currentError.message
          : "Não foi possível encerrar a sessão agora.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="inline">
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isPending}
        className="rounded-lg border border-gray-800 px-3 py-1.5 text-xs text-gray-500 hover:border-gray-700 hover:text-gray-300 disabled:opacity-50"
      >
        {isPending ? "Saindo..." : "Sair"}
      </button>

      {error ? <div className="mt-1 text-xs text-gray-500">{error}</div> : null}
    </div>
  );
}