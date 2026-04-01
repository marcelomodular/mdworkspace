import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/documents/server/create-document-action", () => ({
  createDocumentAction: async () => ({
    error: null,
  }),
}));

import { CreateDocumentForm } from "./create-document-form";

describe("CreateDocumentForm", () => {
  it("leva metadata estruturada e presets rápidos para a criação de notes", () => {
    const html = renderToStaticMarkup(<CreateDocumentForm workspaceSlug="produto-core" />);

    expect(html).toContain("Nova note");
    expect(html).toContain("metadata estruturada");
    expect(html).toContain("Presets rápidos");
    expect(html).toContain("Task pronta pro board");
    expect(html).toContain("Project em backlog");
    expect(html).toContain("Meeting fora do board");
    expect(html).toContain("Event fora do board");
    expect(html).toContain("Tipo");
    expect(html).toContain("Status");
    expect(html).toContain("Tags");
    expect(html).toContain("Responsável");
    expect(html).toContain("Início");
    expect(html).toContain("Entrega");
    expect(html).toContain('name="type"');
    expect(html).toContain('name="status"');
    expect(html).toContain('name="tags"');
    expect(html).toContain('name="assignee"');
    expect(html).toContain('name="start"');
    expect(html).toContain('name="due"');
    expect(html.match(/type=\"date\"/g)?.length ?? 0).toBe(2);
  });
});
