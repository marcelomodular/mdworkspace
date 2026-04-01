import { buildDocumentProjection, parseFrontmatter } from "@workspace-md/markdown-core";
import { describe, expect, it } from "vitest";
import {
  applyDocumentBodyMarkdown,
  applyDocumentMetadataFormValues,
  applyDocumentMetadataPreset,
  buildDocumentCreationMarkdown,
  coerceDocumentMetadataFormValues,
  getDocumentBodyMarkdown,
  getDocumentMetadataFormValues,
  getDocumentMetadataSummary,
  getDocumentMetadataTagList,
  hasActiveDocumentMetadata,
} from "./document-metadata-form";

describe("document metadata form helpers", () => {
  it("lê o markdown e normaliza os campos editáveis do formulário", () => {
    expect(
      getDocumentMetadataFormValues(`---
type: task
status: doing
tags:
  - product
  - roadmap
assignee: Ana
start: 2026-03-10
due: 2026-03-15
priority: high
---

# Roadmap`),
    ).toEqual({
      type: "task",
      status: "doing",
      tags: "product, roadmap",
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });
  });

  it("retorna defaults quando a note não tem frontmatter estruturado", () => {
    expect(getDocumentMetadataFormValues("# Nota solta")).toEqual({
      type: "note",
      status: "",
      tags: "",
      assignee: "",
      start: "",
      due: "",
    });
  });

  it("expõe só o corpo editável quando o frontmatter está oculto", () => {
    expect(
      getDocumentBodyMarkdown(`---
type: task
status: doing
priority: high
---

# Planejamento

Texto livre.`),
    ).toBe("# Planejamento\n\nTexto livre.");

    expect(getDocumentBodyMarkdown("# Nota solta")).toBe("# Nota solta");
  });

  it("reescreve o corpo preservando frontmatter e chaves customizadas", () => {
    const updated = applyDocumentBodyMarkdown(
      `---
type: task
status: todo
priority: high
---

# Planejamento

Texto livre.`,
      "# Novo corpo\n\nAgora sem YAML visível.",
    );

    const parsed = parseFrontmatter(updated);
    const projection = buildDocumentProjection(parsed.frontmatter);

    expect(parsed.frontmatter.priority).toBe("high");
    expect(projection).toMatchObject({
      type: "task",
      status: "todo",
    });
    expect(parsed.content).toBe("# Novo corpo\n\nAgora sem YAML visível.");
  });

  it("reescreve o frontmatter preservando body e chaves customizadas", () => {
    const updated = applyDocumentMetadataFormValues(
      `---
type: task
status: todo
priority: high
---

# Planejamento

Texto livre.`,
      {
        type: "meeting",
        status: "doing",
        tags: "ops, planning",
        assignee: "Ana",
        start: "2026-03-10",
        due: "2026-03-12",
      },
    );

    const parsed = parseFrontmatter(updated);
    const projection = buildDocumentProjection(parsed.frontmatter);

    expect(parsed.frontmatter.priority).toBe("high");
    expect(parsed.content).toBe("# Planejamento\n\nTexto livre.");
    expect(projection).toMatchObject({
      type: "meeting",
      status: "doing",
      tags: ["ops", "planning"],
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-12",
    });
  });

  it("remove campos estruturados vazios e volta type implícito para note", () => {
    const updated = applyDocumentMetadataFormValues(
      `---
type: task
status: blocked
tags:
  - ops
assignee: Bob
start: 2026-03-11
due: 2026-03-20
priority: high
---

# Follow-up`,
      {
        type: "note",
        status: "",
        tags: "",
        assignee: "",
        start: "",
        due: "",
      },
    );

    const parsed = parseFrontmatter(updated);
    const projection = buildDocumentProjection(parsed.frontmatter);

    expect(parsed.frontmatter).toEqual({ priority: "high" });
    expect(projection).toMatchObject({
      type: "note",
      status: null,
      tags: [],
      assignee: null,
      start: null,
      due: null,
    });
    expect(parsed.content).toBe("# Follow-up");
  });

  it("normaliza tags para preview sem duplicatas e sem vazios", () => {
    expect(getDocumentMetadataTagList(" product, roadmap, product, , ops ")).toEqual([
      "product",
      "roadmap",
      "ops",
    ]);
  });

  it("detecta quando existe metadata ativa além do default vazio", () => {
    expect(
      hasActiveDocumentMetadata({
        type: "note",
        status: "",
        tags: "",
        assignee: "",
        start: "",
        due: "",
      }),
    ).toBe(false);

    expect(
      hasActiveDocumentMetadata({
        type: "task",
        status: "doing",
        tags: "product",
        assignee: "Ana",
        start: "2026-03-10",
        due: "",
      }),
    ).toBe(true);
  });

  it("coage valores vindos de formData com defaults e validação de enums", () => {
    expect(
      coerceDocumentMetadataFormValues({
        type: "weird",
        status: "hack",
        tags: " product, roadmap ",
        assignee: " Ana ",
        start: " 2026-03-10 ",
        due: " 2026-03-15 ",
      }),
    ).toEqual({
      type: "note",
      status: "",
      tags: "product, roadmap",
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });
  });

  it("gera um resumo visual apenas com os campos ativos", () => {
    expect(
      getDocumentMetadataSummary({
        type: "task",
        status: "doing",
        tags: "product, roadmap",
        assignee: "Ana",
        start: "2026-03-10",
        due: "2026-03-15",
      }),
    ).toEqual([
      { label: "tipo", value: "task" },
      { label: "status", value: "doing" },
      { label: "responsável", value: "Ana" },
      { label: "início", value: "2026-03-10" },
      { label: "entrega", value: "2026-03-15" },
      { label: "tag", value: "product" },
      { label: "tag", value: "roadmap" },
    ]);
  });

  it("aplica preset de task ou project sem perder datas, tags e responsável", () => {
    expect(
      applyDocumentMetadataPreset(
        {
          type: "note",
          status: "",
          tags: "product, roadmap",
          assignee: "Ana",
          start: "2026-03-10",
          due: "2026-03-15",
        },
        "task",
      ),
    ).toEqual({
      type: "task",
      status: "todo",
      tags: "product, roadmap",
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });

    expect(
      applyDocumentMetadataPreset(
        {
          type: "task",
          status: "doing",
          tags: "ops",
          assignee: "Bob",
          start: "2026-03-11",
          due: "2026-03-20",
        },
        "project",
      ),
    ).toEqual({
      type: "project",
      status: "doing",
      tags: "ops",
      assignee: "Bob",
      start: "2026-03-11",
      due: "2026-03-20",
    });
  });

  it("aplica preset de meeting ou event limpando status de board e preservando calendário", () => {
    expect(
      applyDocumentMetadataPreset(
        {
          type: "task",
          status: "blocked",
          tags: "sync",
          assignee: "Ana",
          start: "2026-03-12",
          due: "2026-03-12",
        },
        "meeting",
      ),
    ).toEqual({
      type: "meeting",
      status: "",
      tags: "sync",
      assignee: "Ana",
      start: "2026-03-12",
      due: "2026-03-12",
    });

    expect(
      applyDocumentMetadataPreset(
        {
          type: "project",
          status: "backlog",
          tags: "launch",
          assignee: "Marcos",
          start: "2026-03-20",
          due: "2026-03-21",
        },
        "event",
      ),
    ).toEqual({
      type: "event",
      status: "",
      tags: "launch",
      assignee: "Marcos",
      start: "2026-03-20",
      due: "2026-03-21",
    });
  });

  it("gera markdown inicial para criação preservando heading e metadata estruturada", () => {
    const markdown = buildDocumentCreationMarkdown("Roadmap do MVP", {
      type: "task",
      status: "todo",
      tags: "product, roadmap",
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });

    const parsed = parseFrontmatter(markdown);
    const projection = buildDocumentProjection(parsed.frontmatter);

    expect(parsed.content).toBe("# Roadmap do MVP");
    expect(projection).toMatchObject({
      type: "task",
      status: "todo",
      tags: ["product", "roadmap"],
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });
  });
});
