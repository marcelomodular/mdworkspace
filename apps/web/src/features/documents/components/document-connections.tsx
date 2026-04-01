import Link from "next/link";
import type {
  DocumentBacklink,
  DocumentOutgoingLink,
} from "@/server/services/document-service";

type DocumentConnectionsProps = {
  workspaceSlug: string;
  outgoingLinks: DocumentOutgoingLink[];
  backlinks: DocumentBacklink[];
};

export function DocumentConnections({
  workspaceSlug,
  outgoingLinks,
  backlinks,
}: DocumentConnectionsProps) {
  return (
    <section className="grid gap-4 xl:grid-cols-2">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
        <div className="text-[11px] uppercase tracking-widest text-gray-600">outgoing links</div>

        {outgoingLinks.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-gray-800 px-3 py-4 text-sm text-gray-600">
            Nenhum link ainda.
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {outgoingLinks.map((link) => {
              const label = link.targetTitle ?? link.displayText ?? link.rawTarget;

              return (
                <div
                  key={link.id}
                  className="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2"
                >
                  {link.targetSlug ? (
                    <Link
                      href={`/w/${workspaceSlug}/notes/${link.targetSlug}`}
                      className="text-sm font-medium text-gray-300 hover:underline"
                    >
                      {label}
                    </Link>
                  ) : (
                    <div className="text-sm font-medium text-gray-100">{label}</div>
                  )}

                  <div className="mt-1 text-xs text-gray-600">[[{link.rawTarget}]]</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
        <div className="text-[11px] uppercase tracking-widest text-gray-600">backlinks</div>

        {backlinks.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-gray-800 px-3 py-4 text-sm text-gray-600">
            Nenhum backlink ainda.
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {backlinks.map((link) => (
              <div
                key={link.id}
                className="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2"
              >
                <Link
                  href={`/w/${workspaceSlug}/notes/${link.sourceSlug}`}
                  className="text-sm font-medium text-gray-300 hover:underline"
                >
                  {link.sourceTitle}
                </Link>
                <div className="mt-1 text-xs text-gray-600">
                  {link.displayText ? `Link salvo como ${link.displayText}.` : `Referência para [[${link.rawTarget}]].`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
