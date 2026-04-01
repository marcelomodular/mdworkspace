import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DocumentConnections } from "./document-connections";

describe("DocumentConnections", () => {
  it("renderiza links resolvidos, links pendentes e backlinks", () => {
    const html = renderToStaticMarkup(
      <DocumentConnections
        workspaceSlug="produto-core"
        outgoingLinks={[
          {
            id: "link_1",
            rawTarget: "decisions-log",
            displayText: "Decisões",
            positionStart: 12,
            positionEnd: 37,
            targetDocumentId: "doc_2",
            targetSlug: "decisions-log",
            targetTitle: "Decisions Log",
          },
          {
            id: "link_2",
            rawTarget: "ideias-soltas",
            displayText: null,
            positionStart: 55,
            positionEnd: 71,
            targetDocumentId: null,
            targetSlug: null,
            targetTitle: null,
          },
        ]}
        backlinks={[
          {
            id: "link_3",
            sourceDocumentId: "doc_3",
            sourceSlug: "kickoff",
            sourceTitle: "Kickoff do MVP",
            rawTarget: "roadmap",
            displayText: "Roadmap",
            positionStart: 8,
            positionEnd: 19,
          },
        ]}
      />,
    );

    expect(html).toContain("Conexões da note");
    expect(html).toContain("Links salvos");
    expect(html).toContain("Backlinks");
    expect(html).toContain("Decisions Log");
    expect(html).toContain("/w/produto-core/notes/decisions-log");
    expect(html).toContain("ideias-soltas");
    expect(html).toContain("Ainda sem destino");
    expect(html).toContain("Kickoff do MVP");
    expect(html).toContain("/w/produto-core/notes/kickoff");
  });

  it("mostra estados vazios quando ainda não existem conexões persistidas", () => {
    const html = renderToStaticMarkup(
      <DocumentConnections workspaceSlug="produto-core" outgoingLinks={[]} backlinks={[]} />,
    );

    expect(html).toContain("Nenhum link salvo nesta note ainda.");
    expect(html).toContain("Nenhum backlink apontando para esta note ainda.");
  });
});
