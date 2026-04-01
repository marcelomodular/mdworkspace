import { describe, expect, it, vi } from "vitest";
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../lib/app-error";
import {
  createDocument,
  getWorkspaceBoard,
  getWorkspaceCalendar,
  getWorkspaceGraph,
  getWorkspaceDocument,
  listWorkspaceDocuments,
  slugifyDocumentTitle,
  updateWorkspaceDocumentContent,
  updateWorkspaceDocumentMetadata,
} from "./document-service";

function createRepositoryStub(overrides?: Record<string, unknown>) {
  return {
    findAccessibleWorkspaceBySlug: vi.fn(async () => ({
      id: "ws_1",
      slug: "produto-core",
      name: "Produto Core",
    })),
    listByWorkspaceId: vi.fn(async () => []),
    listViewDocuments: vi.fn(async () => []),
    listGraphNodes: vi.fn(async () => []),
    listGraphEdges: vi.fn(async () => []),
    findBySlug: vi.fn(async () => null),
    getByWorkspaceAndSlug: vi.fn(async () => null),
    listOutgoingLinks: vi.fn(async () => []),
    listBacklinks: vi.fn(async () => []),
    create: vi.fn(async (input: {
      workspaceId: string;
      title: string;
      slug: string;
      contentMd: string;
      excerpt: string;
      createdBy: string;
      updatedBy: string;
    }) => ({
      id: "doc_1",
      workspaceId: input.workspaceId,
      title: input.title,
      slug: input.slug,
      contentMd: input.contentMd,
      excerpt: input.excerpt,
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:00:00.000Z"),
    })),
    updateContent: vi.fn(async (input: {
      workspaceId: string;
      slug: string;
      contentMd: string;
      excerpt: string;
      type: string;
      status: string | null;
      frontmatter: Record<string, unknown>;
      tags: string[];
      startAt: Date | null;
      dueAt: Date | null;
      links: Array<{
        raw: string;
        rawTarget: string;
        displayText: string | null;
        positionStart: number;
        positionEnd: number;
      }>;
      updatedBy: string;
    }) => ({
      id: "doc_1",
      workspaceId: input.workspaceId,
      title: "Roadmap",
      slug: input.slug,
      contentMd: input.contentMd,
      excerpt: input.excerpt,
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:30:00.000Z"),
    })),
    updateMetadata: vi.fn(async (input: {
      workspaceId: string;
      slug: string;
      title: string;
      nextSlug: string;
      updatedBy: string;
    }) => ({
      id: "doc_1",
      workspaceId: input.workspaceId,
      title: input.title,
      slug: input.nextSlug,
      contentMd: "# Roadmap\n\n- [ ] Alinhar MVP",
      excerpt: "Plano do MVP",
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:45:00.000Z"),
    })),
    ...overrides,
  };
}

describe("slugifyDocumentTitle", () => {
  it("normaliza acentos, espaços e símbolos para slug estável", () => {
    expect(slugifyDocumentTitle(" Reunião de Produto & Roadmap ")).toBe(
      "reuniao-de-produto-roadmap",
    );
  });

  it("faz fallback para note quando o título não gera slug válido", () => {
    expect(slugifyDocumentTitle("!!!")).toBe("note");
  });
});

describe("createDocument", () => {
  it("cria note para a workspace acessível com slug único", async () => {
    const repository = createRepositoryStub({
      findBySlug: vi
        .fn()
        .mockResolvedValueOnce({ id: "doc_existing", slug: "roadmap" })
        .mockResolvedValueOnce(null),
    });

    const document = await createDocument(repository, {
      workspaceSlug: "produto-core",
      title: "  Roadmap  ",
      userId: "user_1",
    });

    expect(repository.findAccessibleWorkspaceBySlug).toHaveBeenCalledWith({
      workspaceSlug: "produto-core",
      userId: "user_1",
    });
    expect(repository.findBySlug).toHaveBeenNthCalledWith(1, {
      workspaceId: "ws_1",
      slug: "roadmap",
    });
    expect(repository.findBySlug).toHaveBeenNthCalledWith(2, {
      workspaceId: "ws_1",
      slug: "roadmap-2",
    });
    expect(repository.create).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      title: "Roadmap",
      slug: "roadmap-2",
      contentMd: "# Roadmap\n\n",
      excerpt: "Roadmap",
      createdBy: "user_1",
      updatedBy: "user_1",
    });
    expect(document.slug).toBe("roadmap-2");
  });

  it("indexa frontmatter, tags e datas quando a criação já recebe markdown estruturado", async () => {
    const repository = createRepositoryStub();
    const contentMd = `---
 type: task
 status: todo
 tags:
   - product
   - roadmap
 assignee: Ana
 start: 2026-03-10
 due: 2026-03-15
 ---
 
 # Roadmap
 
 Planejar kickoff.`.replace(/^ /gm, "");

    await createDocument(repository, {
      workspaceSlug: "produto-core",
      title: "Roadmap",
      userId: "user_1",
      contentMd,
    });

    expect(repository.create).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      title: "Roadmap",
      slug: "roadmap",
      contentMd,
      excerpt: "Roadmap Planejar kickoff.",
      createdBy: "user_1",
      updatedBy: "user_1",
    });
    expect(repository.updateContent).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      slug: "roadmap",
      contentMd,
      excerpt: "Roadmap Planejar kickoff.",
      type: "task",
      status: "todo",
      frontmatter: {
        type: "task",
        status: "todo",
        tags: ["product", "roadmap"],
        assignee: "Ana",
        start: "2026-03-10",
        due: "2026-03-15",
      },
      tags: ["product", "roadmap"],
      startAt: new Date("2026-03-10T12:00:00.000Z"),
      dueAt: new Date("2026-03-15T12:00:00.000Z"),
      links: [],
      updatedBy: "user_1",
    });
  });

  it("rejeita título vazio com ValidationError", async () => {
    const repository = createRepositoryStub();

    await expect(
      createDocument(repository, {
        workspaceSlug: "produto-core",
        title: "   ",
        userId: "user_1",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejeita ausência de usuário autenticado com AuthenticationError", async () => {
    const repository = createRepositoryStub();

    await expect(
      createDocument(repository, {
        workspaceSlug: "produto-core",
        title: "Roadmap",
        userId: "   ",
      }),
    ).rejects.toBeInstanceOf(AuthenticationError);
  });
});

describe("listWorkspaceDocuments", () => {
  it("lista os documents da workspace quando o usuário tem acesso", async () => {
    const expected = [
      {
        id: "doc_1",
        title: "Arquitetura MVP",
        slug: "arquitetura-mvp",
        excerpt: "Estrutura base do produto",
        type: "project",
        status: "backlog",
        tags: ["product"],
        startAt: null,
        dueAt: null,
        createdAt: new Date("2026-03-08T12:00:00.000Z"),
        updatedAt: new Date("2026-03-08T12:00:00.000Z"),
      },
    ];

    const repository = createRepositoryStub({
      listViewDocuments: vi.fn(async () => expected),
    });

    const documents = await listWorkspaceDocuments(repository, {
      workspaceSlug: "produto-core",
      userId: "user_1",
    });

    expect(repository.listViewDocuments).toHaveBeenCalledWith("ws_1");
    expect(documents).toEqual(expected);
  });

  it("retorna lista vazia quando a workspace não existe para o usuário", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      listWorkspaceDocuments(repository, {
        workspaceSlug: "produto-core",
        userId: "user_1",
      }),
    ).resolves.toEqual([]);
  });
});

describe("getWorkspaceDocument", () => {
  it("retorna o document com links de saída e backlinks quando slug e acesso existem", async () => {
    const expected = {
      id: "doc_1",
      workspaceId: "ws_1",
      title: "Roadmap",
      slug: "roadmap",
      contentMd: "# Roadmap\n\n- [ ] Alinhar MVP",
      excerpt: "Plano do MVP",
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:00:00.000Z"),
    };
    const outgoingLinks = [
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
    ];
    const backlinks = [
      {
        id: "link_2",
        sourceDocumentId: "doc_3",
        sourceSlug: "kickoff",
        sourceTitle: "Kickoff do MVP",
        rawTarget: "roadmap",
        displayText: "Roadmap",
        positionStart: 8,
        positionEnd: 19,
      },
    ];

    const repository = createRepositoryStub({
      getByWorkspaceAndSlug: vi.fn(async () => expected),
      listOutgoingLinks: vi.fn(async () => outgoingLinks),
      listBacklinks: vi.fn(async () => backlinks),
    });

    const document = await getWorkspaceDocument(repository, {
      workspaceSlug: "produto-core",
      docSlug: "roadmap",
      userId: "user_1",
    });

    expect(repository.getByWorkspaceAndSlug).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      slug: "roadmap",
    });
    expect(repository.listOutgoingLinks).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      sourceDocumentId: "doc_1",
    });
    expect(repository.listBacklinks).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      targetDocumentId: "doc_1",
    });
    expect(document).toEqual({
      ...expected,
      outgoingLinks,
      backlinks,
    });
  });

  it("retorna null quando o usuário não tem acesso à workspace", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      getWorkspaceDocument(repository, {
        workspaceSlug: "produto-core",
        docSlug: "roadmap",
        userId: "user_1",
      }),
    ).resolves.toBeNull();
  });
});

describe("getWorkspaceGraph", () => {
  it("retorna nodes, edges e estatísticas derivadas de document_links", async () => {
    const graphNodes = [
      {
        id: "doc_2",
        title: "Decisions Log",
        slug: "decisions-log",
        excerpt: "Registro de decisões",
        createdAt: new Date("2026-03-08T12:00:00.000Z"),
        updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      },
      {
        id: "doc_3",
        title: "Ideias Soltas",
        slug: "ideias-soltas",
        excerpt: "Inbox de ideias",
        createdAt: new Date("2026-03-08T12:00:00.000Z"),
        updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      },
      {
        id: "doc_1",
        title: "Roadmap",
        slug: "roadmap",
        excerpt: "Plano do MVP",
        createdAt: new Date("2026-03-08T12:00:00.000Z"),
        updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      },
    ];
    const graphEdges = [
      {
        id: "link_1",
        sourceDocumentId: "doc_1",
        sourceSlug: "roadmap",
        sourceTitle: "Roadmap",
        targetDocumentId: "doc_2",
        targetSlug: "decisions-log",
        targetTitle: "Decisions Log",
        rawTarget: "decisions-log",
        displayText: "Decisões",
      },
      {
        id: "link_2",
        sourceDocumentId: "doc_2",
        sourceSlug: "decisions-log",
        sourceTitle: "Decisions Log",
        targetDocumentId: null,
        targetSlug: null,
        targetTitle: null,
        rawTarget: "retro-notes",
        displayText: "Retro",
      },
    ];

    const repository = createRepositoryStub({
      listGraphNodes: vi.fn(async () => graphNodes),
      listGraphEdges: vi.fn(async () => graphEdges),
    });

    const graph = await getWorkspaceGraph(repository, {
      workspaceSlug: "produto-core",
      userId: "user_1",
    });

    expect(repository.listGraphNodes).toHaveBeenCalledWith("ws_1");
    expect(repository.listGraphEdges).toHaveBeenCalledWith("ws_1");
    expect(graph).toEqual({
      nodes: [
        {
          ...graphNodes[0],
          outgoingCount: 1,
          incomingCount: 1,
          unresolvedOutgoingCount: 1,
          isIsolated: false,
        },
        {
          ...graphNodes[1],
          outgoingCount: 0,
          incomingCount: 0,
          unresolvedOutgoingCount: 0,
          isIsolated: true,
        },
        {
          ...graphNodes[2],
          outgoingCount: 1,
          incomingCount: 0,
          unresolvedOutgoingCount: 0,
          isIsolated: false,
        },
      ],
      edges: graphEdges,
      stats: {
        totalDocuments: 3,
        totalConnections: 2,
        resolvedConnections: 1,
        unresolvedConnections: 1,
        isolatedDocuments: 1,
      },
    });
  });

  it("retorna null quando o usuário não tem acesso à workspace", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      getWorkspaceGraph(repository, {
        workspaceSlug: "produto-core",
        userId: "user_1",
      }),
    ).resolves.toBeNull();
  });
});

describe("getWorkspaceBoard", () => {
  it("agrupa documents por status, separa itens sem status e marca atrasos", async () => {
    const repository = createRepositoryStub({
      listViewDocuments: vi.fn(async () => [
        {
          id: "doc_1",
          title: "Roadmap",
          slug: "roadmap",
          excerpt: "Plano do MVP",
          type: "task",
          status: "todo",
          tags: ["product"],
          startAt: new Date("2026-03-10T12:00:00.000Z"),
          dueAt: new Date("2099-03-15T12:00:00.000Z"),
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
        },
        {
          id: "doc_2",
          title: "Bug crítico",
          slug: "bug-critico",
          excerpt: "Ajustar fluxo de login",
          type: "task",
          status: "doing",
          tags: ["ops"],
          startAt: null,
          dueAt: new Date("2020-03-11T12:00:00.000Z"),
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
        },
        {
          id: "doc_3",
          title: "Inbox",
          slug: "inbox",
          excerpt: "Ideias sem classificar",
          type: "note",
          status: null,
          tags: [],
          startAt: null,
          dueAt: null,
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
        },
      ]),
    });

    const board = await getWorkspaceBoard(repository, {
      workspaceSlug: "produto-core",
      userId: "user_1",
    });

    expect(repository.listViewDocuments).toHaveBeenCalledWith("ws_1");
    expect(board?.stats).toEqual({
      totalDocuments: 3,
      withStatus: 2,
      withoutStatus: 1,
      overdueDocuments: 1,
      scheduledDocuments: 2,
    });
    expect(board?.columns.map((column) => column.status)).toEqual([
      "backlog",
      "todo",
      "doing",
      "blocked",
      "done",
      "cancelled",
    ]);
    expect(board?.columns.find((column) => column.status === "todo")?.items[0]).toEqual(
      expect.objectContaining({ slug: "roadmap", isOverdue: false }),
    );
    expect(board?.columns.find((column) => column.status === "doing")?.items[0]).toEqual(
      expect.objectContaining({ slug: "bug-critico", isOverdue: true }),
    );
    expect(board?.unassigned).toEqual([
      expect.objectContaining({ slug: "inbox", status: null }),
    ]);
  });

  it("retorna null quando o usuário não tem acesso à workspace", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      getWorkspaceBoard(repository, {
        workspaceSlug: "produto-core",
        userId: "user_1",
      }),
    ).resolves.toBeNull();
  });
});

describe("getWorkspaceCalendar", () => {
  it("gera eventos de início e entrega agrupados por data", async () => {
    const repository = createRepositoryStub({
      listViewDocuments: vi.fn(async () => [
        {
          id: "doc_1",
          title: "Roadmap",
          slug: "roadmap",
          excerpt: "Plano do MVP",
          type: "task",
          status: "todo",
          tags: ["product"],
          startAt: new Date("2026-03-10T12:00:00.000Z"),
          dueAt: new Date("2026-03-15T12:00:00.000Z"),
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
        },
        {
          id: "doc_2",
          title: "Kickoff",
          slug: "kickoff",
          excerpt: "Reunião de alinhamento",
          type: "meeting",
          status: "done",
          tags: [],
          startAt: new Date("2026-03-10T12:00:00.000Z"),
          dueAt: null,
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
        },
      ]),
    });

    const calendar = await getWorkspaceCalendar(repository, {
      workspaceSlug: "produto-core",
      userId: "user_1",
    });

    expect(repository.listViewDocuments).toHaveBeenCalledWith("ws_1");
    expect(calendar?.stats).toEqual({
      scheduledDocuments: 2,
      totalEvents: 3,
      startEvents: 2,
      dueEvents: 1,
      overdueEvents: 0,
    });
    expect(calendar?.groups.map((group) => group.dateKey)).toEqual([
      "2026-03-10",
      "2026-03-15",
    ]);
    expect(calendar?.groups[0]?.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ slug: "kickoff", kind: "start" }),
        expect.objectContaining({ slug: "roadmap", kind: "start" }),
      ]),
    );
    expect(calendar?.groups[1]?.items[0]).toEqual(
      expect.objectContaining({ slug: "roadmap", kind: "due" }),
    );
  });

  it("retorna null quando o usuário não tem acesso à workspace", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      getWorkspaceCalendar(repository, {
        workspaceSlug: "produto-core",
        userId: "user_1",
      }),
    ).resolves.toBeNull();
  });
});

describe("updateWorkspaceDocumentContent", () => {
  it("atualiza o markdown do document, indexa frontmatter, recalcula o excerpt e extrai wikilinks", async () => {
    const repository = createRepositoryStub();
    const contentMd =
      "---\ntype: task\nstatus: doing\ntags:\n  - product\n  - roadmap\nstart: 2026-03-10\ndue: 2026-03-15\n---\n\n# Roadmap\n\nPlanejar entregas do MVP com [[decisions-log|Decisões]].";

    const document = await updateWorkspaceDocumentContent(repository, {
      workspaceSlug: "produto-core",
      docSlug: "roadmap",
      contentMd,
      userId: "user_1",
    });

    const updateInput = vi.mocked(repository.updateContent).mock.calls[0]?.[0];

    expect(updateInput).toBeDefined();
    expect(updateInput).toEqual(
      expect.objectContaining({
        workspaceId: "ws_1",
        slug: "roadmap",
        contentMd,
        excerpt: "Roadmap Planejar entregas do MVP com Decisões.",
        type: "task",
        status: "doing",
        tags: ["product", "roadmap"],
        updatedBy: "user_1",
        links: expect.arrayContaining([
          expect.objectContaining({
            raw: "[[decisions-log|Decisões]]",
            rawTarget: "decisions-log",
            displayText: "Decisões",
          }),
        ]),
      }),
    );
    expect(updateInput?.frontmatter).toEqual(
      expect.objectContaining({
        type: "task",
        status: "doing",
        tags: ["product", "roadmap"],
        start: "2026-03-10",
        due: "2026-03-15",
      }),
    );
    expect(updateInput?.startAt?.toISOString()).toBe("2026-03-10T12:00:00.000Z");
    expect(updateInput?.dueAt?.toISOString()).toBe("2026-03-15T12:00:00.000Z");
    expect(document.contentMd).toBe(contentMd);
    expect(document.excerpt).toBe("Roadmap Planejar entregas do MVP com Decisões.");
  });

  it("rejeita update quando a workspace não existe para o usuário com AuthorizationError", async () => {
    const repository = createRepositoryStub({
      findAccessibleWorkspaceBySlug: vi.fn(async () => null),
    });

    await expect(
      updateWorkspaceDocumentContent(repository, {
        workspaceSlug: "produto-core",
        docSlug: "roadmap",
        contentMd: "# Roadmap",
        userId: "user_1",
      }),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("rejeita update quando o document não existe com NotFoundError", async () => {
    const repository = createRepositoryStub({
      updateContent: vi.fn(async () => null),
    });

    await expect(
      updateWorkspaceDocumentContent(repository, {
        workspaceSlug: "produto-core",
        docSlug: "roadmap",
        contentMd: "# Roadmap",
        userId: "user_1",
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("updateWorkspaceDocumentMetadata", () => {
  it("atualiza título e slug normalizado do document", async () => {
    const repository = createRepositoryStub({
      findBySlug: vi
        .fn()
        .mockResolvedValueOnce({ id: "doc_1", slug: "roadmap" })
        .mockResolvedValueOnce(null),
    });

    const document = await updateWorkspaceDocumentMetadata(repository, {
      workspaceSlug: "produto-core",
      docSlug: "roadmap",
      title: "  Novo Roadmap do Produto  ",
      slug: "Novo Roadmap do Produto!!!",
      userId: "user_1",
    });

    expect(repository.updateMetadata).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      slug: "roadmap",
      title: "Novo Roadmap do Produto",
      nextSlug: "novo-roadmap-do-produto",
      updatedBy: "user_1",
    });
    expect(document.title).toBe("Novo Roadmap do Produto");
    expect(document.slug).toBe("novo-roadmap-do-produto");
  });

  it("rejeita slug já em uso por outro document da workspace com ConflictError", async () => {
    const repository = createRepositoryStub({
      findBySlug: vi
        .fn()
        .mockResolvedValueOnce({ id: "doc_1", slug: "roadmap" })
        .mockResolvedValueOnce({ id: "doc_2", slug: "planejamento" }),
    });

    await expect(
      updateWorkspaceDocumentMetadata(repository, {
        workspaceSlug: "produto-core",
        docSlug: "roadmap",
        title: "Roadmap revisado",
        slug: "planejamento",
        userId: "user_1",
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
