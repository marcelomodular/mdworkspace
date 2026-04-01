import Link from "next/link";
import type { WorkspaceSummary } from "@/server/repositories/workspace-repository";

export function WorkspaceList({
  workspaces,
}: {
  workspaces: WorkspaceSummary[];
}) {
  if (workspaces.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
        Nenhuma workspace criada ainda.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {workspaces.map((workspace) => (
        <Link
          key={workspace.id}
          href={`/w/${workspace.slug}`}
          className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 hover:border-gray-700"
        >
          <div>
            <div className="text-sm font-medium text-gray-100">{workspace.name}</div>
            <div className="mt-0.5 text-xs text-gray-500">/{workspace.slug}</div>
          </div>
          <span className="rounded-md bg-gray-800 px-2 py-1 text-xs text-gray-500">
            {workspace.role}
          </span>
        </Link>
      ))}
    </div>
  );
}
