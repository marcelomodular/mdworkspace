"use client";

import { useActionState, useState } from "react";
import { documentStatusValues, documentTypeValues } from "@workspace-md/shared";
import {
  applyDocumentMetadataPreset,
  defaultDocumentMetadataFormValues,
  documentMetadataPresets,
  type DocumentMetadataFormValues,
  type DocumentMetadataPreset,
} from "@/features/documents/lib/document-metadata-form";
import {
  createDocumentAction,
  type CreateDocumentActionState,
} from "@/features/documents/server/create-document-action";

const initialState: CreateDocumentActionState = {
  error: null,
};

export function CreateDocumentForm({ workspaceSlug }: { workspaceSlug: string }) {
  const [state, formAction, isPending] = useActionState(createDocumentAction, initialState);
  const [metadataValues, setMetadataValues] = useState<DocumentMetadataFormValues>({
    ...defaultDocumentMetadataFormValues,
  });

  function updateMetadataValues(nextValues: Partial<DocumentMetadataFormValues>) {
    setMetadataValues((currentValue) => ({
      ...currentValue,
      ...nextValues,
    }));
  }

  function applyMetadataQuickPreset(preset: DocumentMetadataPreset) {
    setMetadataValues((currentValue) => applyDocumentMetadataPreset(currentValue, preset));
  }

  function resetMetadata() {
    setMetadataValues({
      ...defaultDocumentMetadataFormValues,
    });
  }

  const hasActiveMetadata = metadataValues.type !== "note" || metadataValues.status !== "" ||
    metadataValues.tags !== "" || metadataValues.assignee !== "" ||
    metadataValues.start !== "" || metadataValues.due !== "";

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="workspaceSlug" value={workspaceSlug} />
      <input type="hidden" name="type" value={metadataValues.type} />
      <input type="hidden" name="status" value={metadataValues.status} />
      <input type="hidden" name="tags" value={metadataValues.tags} />
      <input type="hidden" name="assignee" value={metadataValues.assignee} />
      <input type="hidden" name="start" value={metadataValues.start} />
      <input type="hidden" name="due" value={metadataValues.due} />

      <input
        name="title"
        placeholder="Nova note..."
        className="w-full rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
        required
      />

      {/* Type + Status quick picks */}
      <div className="flex flex-wrap gap-2">
        {documentTypeValues.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => updateMetadataValues({ type: value })}
            className={`rounded-md border px-2.5 py-1 text-xs transition ${
              metadataValues.type === value
                ? "border-gray-600 bg-gray-800 text-gray-100"
                : "border-gray-800 bg-gray-900 text-gray-500 hover:border-gray-700"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateMetadataValues({ status: "" })}
          className={`rounded-md border px-2.5 py-1 text-xs transition ${
            metadataValues.status === ""
              ? "border-gray-600 bg-gray-800 text-gray-100"
              : "border-gray-800 bg-gray-900 text-gray-500 hover:border-gray-700"
          }`}
        >
          sem status
        </button>
        {documentStatusValues.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => updateMetadataValues({ status: value })}
            className={`rounded-md border px-2.5 py-1 text-xs transition ${
              metadataValues.status === value
                ? "border-gray-600 bg-gray-800 text-gray-100"
                : "border-gray-800 bg-gray-900 text-gray-500 hover:border-gray-700"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      {hasActiveMetadata ? (
        <button
          type="button"
          onClick={resetMetadata}
          className="text-xs text-gray-600 hover:text-gray-400"
        >
          Limpar metadata
        </button>
      ) : null}

      {state.error ? (
        <div className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-gray-400">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100 hover:border-gray-600 disabled:opacity-50"
      >
        {isPending ? "Criando..." : "Criar note"}
      </button>
    </form>
  );
}
