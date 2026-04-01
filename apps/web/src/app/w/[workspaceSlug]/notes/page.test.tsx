import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/documents/components/create-document-form", () => ({
  CreateDocumentForm: ({ workspaceSlug }: { workspaceSlug: string }) => (
    <div>create-form:{workspaceSlug}</div>
  ),
}));

vi.mock("@/features/documents/server/list-documents", () => ({
  listDocuments: vi.fn(),
}));

import { listDocuments } from "@/features/documents/server/list-documents";
import NotesPage from "./page";

describe("NotesPage", () => {
  it("mostra chips de type, status e tag na lista principal de notes", async () => {
    vi.mocked(listDocuments).mockResolvedValue([
      {
        id: "doc_1",
        title: "Roadmap",
        slug: "roadmap",
        excerpt: "Plano do MVP",
        type: "task",
        status: "todo",
        tags: ["product", "roadmap"],
        startAt: null,
        dueAt: null,
        createdAt: new Date("2026-03-09T18:00:00.000Z"),
        updatedAt: new Date("2026-03-09T18:30:00.000Z"),
      },
    ]);

    const html = renderToStaticMarkup(
      await NotesPage({ params: Promise.resolve({ workspaceSlug: "produto-core" }) }),
    );

    expect(html).toContain("Roadmap");
    expect(html).toContain("task");
    expect(html).toContain("todo");
    expect(html).toContain("#product");
    expect(html).toContain("#roadmap");
    expect(html).toContain("/w/produto-core/notes/roadmap");
  });
});
