import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/documents/server/update-document-action", () => ({
  updateDocumentAction: async () => ({
    error: null,
    successMessage: null,
  }),
}));

import { DocumentEditor } from "./document-editor";

const defaultMarkdown = `---
type: task
status: doing
tags:
  - product
  - roadmap
assignee: Ana
start: 2026-03-10
due: 2026-03-15
---

# Roadmap`;

describe("DocumentEditor", () => {
  it("renderiza presets rápidos e o toggle refinado com markdown bruto oculto por padrão", () => {
    const html = renderToStaticMarkup(
      <DocumentEditor workspaceSlug="demo" docSlug="roadmap" defaultValue={defaultMarkdown} />,
    );

    expect(html).toContain("metadata estruturada");
    expect(html).toContain("Presets rápidos");
    expect(html).toContain("Task pronta pro board");
    expect(html).toContain("Project em backlog");
    expect(html).toContain("Meeting fora do board");
    expect(html).toContain("Event fora do board");
    expect(html).toContain("Corpo da note");
    expect(html).toContain("Frontmatter YAML oculto por padrão");
    expect(html).toContain("Modo avançado");
    expect(html).toContain("Markdown bruto oculto");
    expect(html).toContain("Mostrar markdown bruto");
    expect(html).toContain("Abra este modo só quando precisar revisar o frontmatter ou editar o arquivo inteiro.");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('name="contentMd"');
    expect(html.match(/<textarea/g)?.length ?? 0).toBe(1);
    expect(html.match(/type=\"date\"/g)?.length ?? 0).toBe(2);
    expect(html).not.toContain("Ocultar markdown bruto");
  });

  it("renderiza o estado visual aberto quando o markdown bruto começa visível", () => {
    const html = renderToStaticMarkup(
      <DocumentEditor
        workspaceSlug="demo"
        docSlug="roadmap"
        defaultValue={defaultMarkdown}
        initialShowRawMarkdown={true}
      />,
    );

    expect(html).toContain("Markdown bruto visível");
    expect(html).toContain("Ocultar markdown bruto");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Modo avançado para revisar ou editar o markdown completo com frontmatter.");
    expect(html).toContain("Markdown bruto");
    expect(html.match(/<textarea/g)?.length ?? 0).toBe(2);
  });
});
