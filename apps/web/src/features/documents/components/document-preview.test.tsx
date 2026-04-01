import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DocumentPreview } from "./document-preview";

describe("DocumentPreview", () => {
  it("renderiza markdown com resumo de frontmatter e wikilinks", () => {
    const html = renderToStaticMarkup(
      <DocumentPreview
        contentMd={`---
type: project
status: doing
tags:
  - product
  - roadmap
assignee: Ana
---

# Roadmap do MVP

- [x] Entrevistas
- [ ] Wireframes

Veja [[decisions-log|Decisões]] e [site](https://example.com).`}
      />,
    );

    expect(html).toContain("preview markdown");
    expect(html).toContain("Roadmap do MVP");
    expect(html).toContain("project");
    expect(html).toContain("doing");
    expect(html).toContain("product");
    expect(html).toContain("roadmap");
    expect(html).toContain("Ana");
    expect(html).toContain("Links detectados");
    expect(html).toContain("Decisões");
    expect(html).not.toContain("type: project");
  });

  it("renderiza datas vindas do frontmatter yaml não-string", () => {
    const html = renderToStaticMarkup(
      <DocumentPreview
        contentMd={`---
start: 2026-03-10
due: 2026-03-15
---

# Agenda`}
      />,
    );

    expect(html).toContain("início");
    expect(html).toContain("2026-03-10");
    expect(html).toContain("entrega");
    expect(html).toContain("2026-03-15");
  });

  it("mostra estado vazio quando o corpo markdown não tem conteúdo renderizável", () => {
    const html = renderToStaticMarkup(
      <DocumentPreview
        contentMd={`---
type: note
---
`}
      />,
    );

    expect(html).toContain("Nada para pré-visualizar ainda.");
    expect(html).toContain("note");
  });

  it("renderiza bloco de código sem aninhar tags pre", () => {
    const html = renderToStaticMarkup(
      <DocumentPreview
        contentMd={`# Snippet

\`\`\`ts
const total = 1 + 1;
\`\`\``}
      />,
    );

    expect(html.match(/<pre/g)?.length ?? 0).toBe(1);
    expect(html).toContain("const total = 1 + 1;");
  });
});
