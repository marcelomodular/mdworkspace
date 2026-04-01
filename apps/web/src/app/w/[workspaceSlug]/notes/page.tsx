import Link from "next/link";
import { CreateDocumentForm } from "@/features/documents/components/create-document-form";
import { listDocuments } from "@/features/documents/server/list-documents";

export const revalidate = 60;

export default async function NotesPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  let documents: Awaited<ReturnType<typeof listDocuments>> = [];
  let loadError: string | null = null;

  try {
    documents = await listDocuments(workspaceSlug);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Não foi possível carregar os documents.";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-100">Notes</h1>
          <p className="mt-1 text-sm text-gray-500">
            {documents.length} documento{documents.length !== 1 ? "s" : ""} nesta workspace.
          </p>
        </div>
        <div className="w-full max-w-xs">
          {loadError ? null : <CreateDocumentForm workspaceSlug={workspaceSlug} />}
        </div>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
          <div className="font-medium text-gray-300">Banco não disponível.</div>
          <div className="mt-1 text-gray-500">{loadError}</div>
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-800 p-8 text-center text-sm text-gray-500">
          Nenhuma note ainda. Crie a primeira.
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((document) => (
            <Link
              key={document.id}
              href={`/w/${workspaceSlug}/notes/${document.slug}`}
              prefetch
              className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 hover:border-gray-700"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-100 truncate">{document.title}</div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                  <span>/{document.slug}</span>
                  <span className="text-gray-700">·</span>
                  <span>{document.type}</span>
                  {document.status && (
                    <>
                      <span className="text-gray-700">·</span>
                      <span>{document.status}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="ml-4 text-xs text-gray-600 whitespace-nowrap">
                {document.updatedAt.toLocaleDateString("pt-BR")}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
