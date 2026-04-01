import Link from "next/link";
import { CreateWorkspaceForm } from "@/features/workspaces/components/create-workspace-form";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { WorkspaceList } from "@/features/workspaces/components/workspace-list";
import { getSession } from "@/features/auth/server/get-session";
import { listWorkspaces } from "@/features/workspaces/server/list-workspaces";
import type { WorkspaceSummary } from "@/server/repositories/workspace-repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();

  let workspaces: WorkspaceSummary[] = [];
  let loadError: string | null = null;

  if (session) {
    try {
      workspaces = await listWorkspaces();
    } catch (error) {
      loadError =
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as workspaces.";
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 px-6 py-12 text-gray-100">
      <div className="mx-auto max-w-4xl space-y-10">
        {/* Hero */}
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">workspace-md</h1>
          <p className="text-sm text-gray-500">
            Notas, kanban, calendário e graph view derivados do mesmo documento markdown.
          </p>
        </div>

        {/* Auth status */}
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {session ? (
            <>
              <span className="rounded-lg bg-gray-900 px-3 py-1.5">{session.user.name}</span>
              <span>{session.user.email}</span>
              <SignOutButton />
            </>
          ) : (
            <>
              <span className="rounded-lg bg-gray-900 px-3 py-1.5">visitante</span>
              <Link
                href="/login"
                className="rounded-lg border border-gray-800 px-3 py-1.5 text-gray-100 hover:border-gray-700"
              >
                Entrar
              </Link>
            </>
          )}
        </div>

        {/* Workspaces */}
        <div className="space-y-4">
          <h2 className="text-xs font-medium uppercase tracking-widest text-gray-600">Suas workspaces</h2>

          {!session ? (
            <div className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
              Faça login para listar e abrir suas workspaces reais.
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
              <div className="font-medium text-gray-300">Banco não disponível.</div>
              <div className="mt-1">Rode <code className="text-gray-300">pnpm db:up</code> e depois <code className="text-gray-300">pnpm db:migrate</code>.</div>
            </div>
          ) : workspaces.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
              Nenhuma workspace ainda.
            </div>
          ) : (
            <WorkspaceList workspaces={workspaces} />
          )}
        </div>

        {/* Create workspace */}
        {session && (
          <div className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-widest text-gray-600">Nova workspace</h2>
            <CreateWorkspaceForm />
          </div>
        )}

        {/* Roadmap */}
        <div className="space-y-2 rounded-xl border border-gray-800 p-5">
          <h2 className="text-xs font-medium uppercase tracking-widest text-gray-600">Próximos blocos</h2>
          <ul className="space-y-1 text-sm text-gray-500">
            <li>persistência de edição dos documents</li>
            <li>pipeline markdown + wikilinks</li>
            <li>board/calendar derivados do mesmo conteúdo</li>
            <li>explorer e quick switcher</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
