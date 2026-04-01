import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/features/auth/components/auth-card";
import { getSession } from "@/features/auth/server/get-session";

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-950 px-6">
      <div className="w-full max-w-md space-y-4">
        <AuthCard />

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex rounded-lg border border-gray-800 px-4 py-2 text-sm text-gray-500 hover:border-gray-700 hover:text-gray-300"
          >
            Voltar
          </Link>
        </div>
      </div>
    </main>
  );
}
