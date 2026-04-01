import Link from "next/link";

const links = [
  { label: "Overview", segment: "" },
  { label: "Notes", segment: "notes" },
  { label: "Board", segment: "board" },
  { label: "Calendar", segment: "calendar" },
  { label: "Graph", segment: "graph" },
];

export function WorkspaceNav({ workspaceSlug }: { workspaceSlug: string }) {
  return (
    <nav className="flex h-full flex-col p-4">
      <div className="mb-6 text-sm font-semibold tracking-wide text-white">workspace-md</div>
      <div className="space-y-1">
        {links.map((link) => {
          const href = link.segment ? `/w/${workspaceSlug}/${link.segment}` : `/w/${workspaceSlug}`;
          return (
            <Link
              key={link.label}
              href={href}
              className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-background hover:text-white"
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
