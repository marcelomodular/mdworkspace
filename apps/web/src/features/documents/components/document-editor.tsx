"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { documentStatusValues, documentTypeValues } from "@workspace-md/shared";
import {
  updateDocumentAction,
  type UpdateDocumentActionState,
} from "@/features/documents/server/update-document-action";
import {
  applyDocumentBodyMarkdown,
  applyDocumentMetadataFormValues,
  applyDocumentMetadataPreset,
  documentMetadataPresets,
  getDocumentBodyMarkdown,
  getDocumentMetadataFormValues,
  getDocumentMetadataSummary,
  getDocumentMetadataTagList,
  hasActiveDocumentMetadata,
  type DocumentMetadataFormValues,
  type DocumentMetadataPreset,
} from "@/features/documents/lib/document-metadata-form";
import {
  AUTOSAVE_DELAY_MS,
  confirmAutosaveSnapshot,
  getAutosaveMessage,
  getAutosaveStatus,
  shouldAutosave,
  type AutosaveStatus,
} from "./document-autosave";

const DocumentPreview = dynamic(() => import("./document-preview"), {
  loading: () => (
    <div className="h-48 animate-pulse rounded-lg border border-dashed border-gray-800 bg-gray-900/50" />
  ),
});

const initialState: UpdateDocumentActionState = {
  error: null,
  successMessage: null,
};

type DocumentEditorProps = {
  workspaceSlug: string;
  docSlug: string;
  defaultValue?: string;
  initialShowRawMarkdown?: boolean;
};

function getAutosaveTone(status: AutosaveStatus) {
  switch (status) {
    case "error":
      return "text-gray-500";
    case "saving":
      return "text-gray-400";
    case "dirty":
      return "text-gray-400";
    case "saved":
    default:
      return "text-gray-500";
  }
}

function getMetadataFieldClassName() {
  return "mt-2 w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600";
}

function getOptionButtonClassName(active: boolean) {
  return [
    "rounded-md border px-2.5 py-1 text-xs font-medium transition",
    active
      ? "border-gray-600 bg-gray-800 text-gray-100"
      : "border-gray-800 bg-gray-900 text-gray-500 hover:border-gray-700 hover:text-gray-300",
  ].join(" ");
}

function getRawMarkdownToggleButtonClassName(active: boolean) {
  return [
    "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition",
    active
      ? "border-gray-600 bg-gray-800 text-gray-100"
      : "border-gray-800 bg-gray-900 text-gray-500 hover:border-gray-700",
  ].join(" ");
}

function getPresetButtonClassName() {
  return "rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-left transition hover:border-gray-700";
}

function getRawMarkdownStatusClassName(active: boolean) {
  return [
    "rounded-md border px-2 py-0.5 text-[11px] uppercase tracking-wider",
    active
      ? "border-gray-700 bg-gray-900 text-gray-400"
      : "border-gray-800 bg-gray-950 text-gray-600",
  ].join(" ");
}

function getRawMarkdownSwitchTrackClassName(active: boolean) {
  return [
    "flex h-5 w-9 items-center rounded-full p-0.5 transition",
    active ? "bg-gray-700" : "bg-gray-900 border border-gray-800",
  ].join(" ");
}

function getRawMarkdownSwitchThumbClassName(active: boolean) {
  return [
    "h-4 w-4 rounded-full transition",
    active ? "translate-x-4 bg-gray-400" : "translate-x-0 bg-gray-600",
  ].join(" ");
}

function normalizeDateInputValue(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }

  return "";
}

export function DocumentEditor({
  workspaceSlug,
  docSlug,
  defaultValue = "",
  initialShowRawMarkdown = false,
}: DocumentEditorProps) {
  const [state, formAction, isPending] = useActionState(updateDocumentAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [draftValue, setDraftValue] = useState(defaultValue);
  const [lastSavedValue, setLastSavedValue] = useState(defaultValue);
  const [submittedValue, setSubmittedValue] = useState<string | null>(null);
  const [showRawMarkdown, setShowRawMarkdown] = useState(initialShowRawMarkdown);

  useEffect(() => {
    setDraftValue(defaultValue);
    setLastSavedValue(defaultValue);
    setSubmittedValue(null);
    setShowRawMarkdown(initialShowRawMarkdown);
  }, [defaultValue, workspaceSlug, docSlug, initialShowRawMarkdown]);

  useEffect(() => {
    if (!state.successMessage || submittedValue === null) {
      return;
    }

    setLastSavedValue((currentValue) =>
      confirmAutosaveSnapshot({
        lastSavedValue: currentValue,
        submittedValue,
        successMessage: state.successMessage,
      }),
    );
    setSubmittedValue(null);
  }, [state.successMessage, submittedValue]);

  useEffect(() => {
    if (
      !shouldAutosave({
        draftValue,
        lastSavedValue,
        submittedValue,
        isPending,
      })
    ) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSubmittedValue(draftValue);
      formRef.current?.requestSubmit();
    }, AUTOSAVE_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [draftValue, lastSavedValue, submittedValue, isPending]);

  const autosaveStatus = getAutosaveStatus({
    draftValue,
    lastSavedValue,
    isPending,
    error: state.error,
  });
  const autosaveMessage = getAutosaveMessage(autosaveStatus);
  const metadataValues = getDocumentMetadataFormValues(draftValue);
  const metadataSummary = getDocumentMetadataSummary(metadataValues);
  const activeTags = getDocumentMetadataTagList(metadataValues.tags);
  const hasActiveMetadata = hasActiveDocumentMetadata(metadataValues);
  const bodyMarkdown = getDocumentBodyMarkdown(draftValue);

  function updateMetadataValues(nextValues: Partial<DocumentMetadataFormValues>) {
    setDraftValue((currentValue) =>
      applyDocumentMetadataFormValues(currentValue, {
        ...getDocumentMetadataFormValues(currentValue),
        ...nextValues,
      }),
    );
  }

  function applyMetadataPreset(preset: DocumentMetadataPreset) {
    setDraftValue((currentValue) =>
      applyDocumentMetadataFormValues(
        currentValue,
        applyDocumentMetadataPreset(getDocumentMetadataFormValues(currentValue), preset),
      ),
    );
  }

  function updateBodyMarkdown(nextBody: string) {
    setDraftValue((currentValue) => applyDocumentBodyMarkdown(currentValue, nextBody));
  }

  function resetMetadata() {
    updateMetadataValues({
      type: "note",
      status: "",
      tags: "",
      assignee: "",
      start: "",
      due: "",
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <form
        ref={formRef}
        action={formAction}
        onSubmitCapture={() => setSubmittedValue(draftValue)}
        className="overflow-hidden rounded-2xl border border-border bg-panel"
      >
        <input type="hidden" name="workspaceSlug" value={workspaceSlug} />
        <input type="hidden" name="docSlug" value={docSlug} />
        <input type="hidden" name="contentMd" value={draftValue} />

        <div className="flex items-center justify-between gap-4 border-b border-gray-800 px-4 py-3">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-gray-600">editor</div>
            <div className={`mt-0.5 text-xs ${getAutosaveTone(autosaveStatus)}`}>
              {autosaveMessage}
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-100 hover:border-gray-600 disabled:opacity-50"
          >
            {isPending ? "Salvando..." : "Salvar"}
          </button>
        </div>

        {state.error && autosaveStatus === "error" ? (
          <div className="border-b border-gray-800 bg-gray-900 px-4 py-3 text-sm text-gray-400">
            {state.error}
          </div>
        ) : null}

        <section className="border-b border-gray-800 bg-gray-900/20 px-4 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-gray-600">metadata</div>
              <div className="mt-0.5 text-xs text-gray-600">
                Edite sem mexer no YAML.
              </div>
            </div>

            {hasActiveMetadata ? (
              <button
                type="button"
                onClick={resetMetadata}
                className="rounded-md border border-gray-800 px-2.5 py-1 text-xs text-gray-500 hover:border-gray-700"
              >
                Limpar
              </button>
            ) : null}
          </div>

          <div className="mt-3 rounded-lg border border-gray-800 bg-gray-900/50 p-2">
            <div className="text-[11px] uppercase tracking-widest text-gray-600">presets</div>
            <div className="mt-2 grid gap-1.5 grid-cols-2 xl:grid-cols-4">
              {documentMetadataPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyMetadataPreset(preset.id)}
                  className={getPresetButtonClassName()}
                >
                  <div className="text-xs font-medium text-gray-100">{preset.title}</div>
                  <div className="mt-0.5 text-[11px] text-gray-500">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {hasActiveMetadata ? (
            <div className="mt-3 rounded-lg border border-gray-800 bg-gray-900/50 p-2">
              <div className="text-[11px] uppercase tracking-widest text-gray-600">resumo</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {metadataSummary.map((item) => (
                  <span
                    key={`${item.label}:${item.value}`}
                    className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400"
                  >
                    <span className="mr-1 text-gray-600">{item.label}</span>
                    <span className="text-gray-300">{item.value}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-3 space-y-3">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-gray-600">tipo</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {documentTypeValues.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={metadataValues.type === value}
                    onClick={() => updateMetadataValues({ type: value })}
                    className={getOptionButtonClassName(metadataValues.type === value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-widest text-gray-600">status</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={metadataValues.status === ""}
                  onClick={() => updateMetadataValues({ status: "" })}
                  className={getOptionButtonClassName(metadataValues.status === "")}
                >
                  —
                </button>
                {documentStatusValues.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={metadataValues.status === value}
                    onClick={() => updateMetadataValues({ status: value })}
                    className={getOptionButtonClassName(metadataValues.status === value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-2 md:grid-cols-2">
            <label className="block text-sm text-gray-400">
              <span className="text-[11px] uppercase tracking-widest text-gray-600">Tags</span>
              <input
                value={metadataValues.tags}
                onChange={(event) => updateMetadataValues({ tags: event.target.value })}
                placeholder="product, roadmap"
                className="mt-1.5 w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
              />
            </label>

            <label className="block text-sm text-gray-400">
              <span className="text-[11px] uppercase tracking-widest text-gray-600">Responsável</span>
              <input
                value={metadataValues.assignee}
                onChange={(event) => updateMetadataValues({ assignee: event.target.value })}
                placeholder="Ex: Ana"
                className="mt-1.5 w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
              />
            </label>

            <label className="block text-sm text-gray-400">
              <span className="text-[11px] uppercase tracking-widest text-gray-600">Início</span>
              <input
                type="date"
                value={normalizeDateInputValue(metadataValues.start)}
                onChange={(event) => updateMetadataValues({ start: event.target.value })}
                className="mt-1.5 w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none"
              />
            </label>

            <label className="block text-sm text-gray-400">
              <span className="text-[11px] uppercase tracking-widest text-gray-600">Entrega</span>
              <input
                type="date"
                value={normalizeDateInputValue(metadataValues.due)}
                onChange={(event) => updateMetadataValues({ due: event.target.value })}
                className="mt-1.5 w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none"
              />
            </label>
          </div>

          {activeTags.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}
        </section>

        <div className="border-b border-gray-800 px-4 py-3">
          <div className="text-[11px] uppercase tracking-widest text-gray-600">corpo</div>
        </div>

        <textarea
          value={bodyMarkdown}
          onChange={(event) => updateBodyMarkdown(event.target.value)}
          className="min-h-[320px] w-full resize-none border-0 bg-gray-900 p-4 font-mono text-sm leading-6 text-gray-100 outline-none"
        />

        <section className="border-t border-gray-800 bg-gray-900/20">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="text-[11px] uppercase tracking-widest text-gray-600">avançado</div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={getRawMarkdownStatusClassName(showRawMarkdown)}>
                {showRawMarkdown ? "markdown visível" : "markdown oculto"}
              </span>

              <button
                type="button"
                aria-pressed={showRawMarkdown}
                onClick={() => setShowRawMarkdown((currentValue) => !currentValue)}
                className={getRawMarkdownToggleButtonClassName(showRawMarkdown)}
              >
                <span className={getRawMarkdownSwitchTrackClassName(showRawMarkdown)}>
                  <span className={getRawMarkdownSwitchThumbClassName(showRawMarkdown)} />
                </span>
                <span>{showRawMarkdown ? "Ocultar" : "Mostrar"}</span>
              </button>
            </div>
          </div>

          {showRawMarkdown ? (
            <>
              <div className="border-t border-gray-800 px-4 py-3">
                <div className="text-[11px] uppercase tracking-widest text-gray-600">markdown bruto</div>
              </div>

              <textarea
                value={draftValue}
                onChange={(event) => setDraftValue(event.target.value)}
                className="min-h-[200px] w-full resize-none border-0 bg-gray-900/50 p-4 font-mono text-sm leading-6 text-gray-100 outline-none"
              />
            </>
          ) : (
            <div className="border-t border-gray-800 px-4 pb-4">
              <div className="rounded-lg border border-dashed border-gray-800 bg-gray-900/30 px-3 py-2 text-xs text-gray-600">
                Ligue o modo avançado para ver o markdown completo com frontmatter.
              </div>
            </div>
          )}
        </section>
      </form>

      <DocumentPreview contentMd={draftValue} />
    </div>
  );
}
