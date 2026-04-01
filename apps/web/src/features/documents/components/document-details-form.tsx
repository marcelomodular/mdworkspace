"use client";

import { useActionState } from "react";
import {
  updateDocumentMetadataAction,
  type UpdateDocumentMetadataActionState,
} from "@/features/documents/server/update-document-metadata-action";

const initialState: UpdateDocumentMetadataActionState = {
  error: null,
};

type DocumentDetailsFormProps = {
  workspaceSlug: string;
  docSlug: string;
  defaultTitle: string;
  defaultSlug: string;
};

export function DocumentDetailsForm({
  workspaceSlug,
  docSlug,
  defaultTitle,
  defaultSlug,
}: DocumentDetailsFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateDocumentMetadataAction,
    initialState,
  );

  return (
    <form action={formAction} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
      <input type="hidden" name="workspaceSlug" value={workspaceSlug} />
      <input type="hidden" name="docSlug" value={docSlug} />

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
        <div className="flex-1">
          <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-100">
            Título
          </label>
          <input
            id="title"
            name="title"
            defaultValue={defaultTitle}
            placeholder="Ex: Roadmap do MVP"
            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
            required
          />
        </div>

        <div className="flex-1">
          <label htmlFor="slug" className="mb-2 block text-sm font-medium text-gray-100">
            Slug
          </label>
          <input
            id="slug"
            name="slug"
            defaultValue={defaultSlug}
            placeholder="roadmap-do-mvp"
            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100 hover:border-gray-600 disabled:opacity-50"
        >
          {isPending ? "Salvando..." : "Salvar"}
        </button>
      </div>

      <div className="mt-2 text-xs text-gray-600">URL normalizada automaticamente.</div>

      {state.error ? (
        <div className="mt-3 rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-gray-400">
          {state.error}
        </div>
      ) : null}
    </form>
  );
}
