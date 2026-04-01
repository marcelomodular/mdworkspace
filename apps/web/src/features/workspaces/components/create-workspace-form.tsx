"use client";

import { useActionState } from "react";
import {
  createWorkspaceAction,
  type CreateWorkspaceActionState,
} from "@/features/workspaces/server/create-workspace-action";

const initialState: CreateWorkspaceActionState = {
  error: null,
};

export function CreateWorkspaceForm() {
  const [state, formAction, isPending] = useActionState(
    createWorkspaceAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-100">
          Nome da workspace
        </label>
        <input
          id="name"
          name="name"
          placeholder="Ex: Produto Core"
          className="w-full rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-100">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          placeholder="O que esse espaço organiza?"
          className="w-full resize-none rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
        />
      </div>

      {state.error ? (
        <div className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-400">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100 hover:border-gray-600 disabled:opacity-50"
      >
        {isPending ? "Criando workspace..." : "Criar workspace"}
      </button>
    </form>
  );
}
