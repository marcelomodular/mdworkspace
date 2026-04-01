import Link from "next/link";

const workspaceSections = [
  { label: "Notes", segment: "notes" },
  { label: "Board", segment: "board" },
  { label: "Calendar", segment: "calendar" },
  { label: "Graph", segment: "graph" },
] as const;

export default async function WorkspaceHomePage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const base = `/w/${workspaceSlug}`;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-100">{workspaceSlug}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Selecione uma seção para começar.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {workspaceSections.map((section) => (
          <Link
            key={section.segment}
            href={`${base}/${section.segment}`}
            prefetch
            className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400 hover:border-gray-700"
          >
            {section.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
