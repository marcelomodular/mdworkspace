import { notFound } from "next/navigation";
import { DocumentConnections } from "@/features/documents/components/document-connections";
import { DocumentDetailsForm } from "@/features/documents/components/document-details-form";
import { DocumentEditor } from "@/features/documents/components/document-editor";
import { getDocument } from "@/features/documents/server/get-document";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string; docSlug: string }>;
}) {
  const { workspaceSlug, docSlug } = await params;

  let document: Awaited<ReturnType<typeof getDocument>> = null;
  let loadError: string | null = null;

  try {
    document = await getDocument(workspaceSlug, docSlug);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Não foi possível carregar o document.";
  }

  if (!loadError && !document) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-gray-600">document</div>
        <h1 className="mt-1 text-xl font-semibold text-gray-100">{document?.title ?? docSlug}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {loadError
            ? "Falha ao carregar o conteúdo real deste document."
            : `Document real da workspace ${workspaceSlug}.`}
        </p>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
          <div className="font-medium text-gray-300">Banco não disponível.</div>
          <div className="mt-1 text-gray-500">{loadError}</div>
        </div>
      ) : (
        <>
          <DocumentDetailsForm
            workspaceSlug={workspaceSlug}
            docSlug={docSlug}
            defaultTitle={document?.title ?? docSlug}
            defaultSlug={document?.slug ?? docSlug}
          />
          <DocumentConnections
            workspaceSlug={workspaceSlug}
            outgoingLinks={document?.outgoingLinks ?? []}
            backlinks={document?.backlinks ?? []}
          />
          <DocumentEditor
            workspaceSlug={workspaceSlug}
            docSlug={docSlug}
            defaultValue={document?.contentMd}
          />
        </>
      )}
    </div>
  );
}
