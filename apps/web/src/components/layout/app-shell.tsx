import type { ReactNode } from "react";
import Link from "next/link";

const links = [
  { label: "Overview", segment: "" },
  { label: "Notes", segment: "notes" },
  { label: "Board", segment: "board" },
  { label: "Calendar", segment: "calendar" },
  { label: "Graph", segment: "graph" },
];

function WorkspaceNav({ workspaceSlug, collapsed }: { workspaceSlug: string; collapsed?: boolean }) {
  return (
    <nav className="flex h-full flex-col py-5">
      <Link
        href="/"
        className={`font-semibold text-gray-100 ${collapsed ? "px-3 text-center" : "px-5"}`}
      >
        {collapsed ? "w" : "workspace-md"}
      </Link>
      <div className={`mt-6 space-y-0.5 ${collapsed ? "px-2" : "px-3"}`}>
        {links.map((link) => {
          const href = link.segment
            ? `/w/${workspaceSlug}/${link.segment}`
            : `/w/${workspaceSlug}`;
          return (
            <Link
              key={link.label}
              href={href}
              prefetch
              className={`block rounded-lg text-sm text-gray-500 hover:bg-gray-900 hover:text-gray-100 ${
                collapsed ? "px-2 py-2 text-center" : "px-3 py-2"
              }`}
            >
              {collapsed ? link.label[0] : link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppShell({
  sidebar,
  header,
  children,
  workspaceSlug,
}: {
  sidebar?: ReactNode;
  header?: string;
  children: ReactNode;
  workspaceSlug?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-950 text-gray-100">
      {/* Mobile header */}
      <header className="flex h-14 items-center justify-between border-b border-gray-800 px-4 lg:hidden">
        <span className="font-semibold text-gray-100">workspace-md</span>
        <nav className="flex gap-1">
          {links.map((link) => {
            const href = workspaceSlug
              ? link.segment
                ? `/w/${workspaceSlug}/${link.segment}`
                : `/w/${workspaceSlug}`
              : "/";
            return (
              <Link
                key={link.label}
                href={href}
                className="rounded-lg px-2.5 py-1.5 text-xs text-gray-500 hover:bg-gray-900 hover:text-gray-100"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="flex flex-1">
        {/* Sidebar desktop */}
        <aside className="hidden w-48 flex-col border-r border-gray-800 lg:flex">
          {workspaceSlug ? (
            <WorkspaceNav workspaceSlug={workspaceSlug} />
          ) : (
            sidebar
          )}
        </aside>

        {/* Main */}
        <main className="flex min-h-screen flex-1 flex-col">
          {header && (
            <header className="border-b border-gray-800 px-6 py-4 text-xs text-gray-500">
              {header}
            </header>
          )}
          <div className="flex-1 p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

export { WorkspaceNav };
