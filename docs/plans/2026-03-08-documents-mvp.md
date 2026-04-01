# Documents MVP Implementation Plan

> For Hermes: follow strict TDD from software-development/test-driven-development while executing.

Goal: substituir os placeholders de notes por um fluxo mínimo real de documents por workspace.

Architecture: criar uma camada de repository/service para documents com validação de acesso via workspace_members, depois ligar isso às rotas server-side do app. O MVP cobre listar notes, criar note e abrir um document real pelo slug, sem persistência de edição ainda.

Tech Stack: Next.js App Router, TypeScript, Better Auth, Drizzle ORM, Vitest.

---

### Task 1: Cobrir o serviço de documents com testes

Objective: definir por testes o comportamento mínimo de slug, acesso ao workspace, listagem, criação e leitura de documents.

Files:
- Create: `apps/web/src/server/services/document-service.test.ts`
- Create: `apps/web/src/server/services/document-service.ts`

Steps:
1. Escrever testes falhando para `slugifyDocumentTitle`, `createDocument`, `listWorkspaceDocuments` e `getWorkspaceDocument`.
2. Rodar `pnpm --filter @workspace-md/web test -- src/server/services/document-service.test.ts` e confirmar falha.
3. Implementar o mínimo no service para passar.
4. Rodar o mesmo teste e confirmar sucesso.

### Task 2: Criar repository e adaptadores server-side

Objective: conectar o service ao banco usando Drizzle e ao usuário atual via Better Auth.

Files:
- Create: `apps/web/src/server/repositories/document-repository.ts`
- Create: `apps/web/src/features/documents/server/list-documents.ts`
- Create: `apps/web/src/features/documents/server/get-document.ts`
- Create: `apps/web/src/features/documents/server/create-document.ts`
- Create: `apps/web/src/features/documents/server/create-document-action.ts`

Steps:
1. Implementar resolução de workspace acessível por slug + user id.
2. Implementar listagem, busca por slug e criação com slug único.
3. Ligar os adaptadores server-side ao `createDb()` e `getRequiredSession()`.

### Task 3: Trocar a página de notes para dados reais

Objective: remover a lista demo e permitir criação de uma note real no workspace.

Files:
- Modify: `apps/web/src/app/w/[workspaceSlug]/notes/page.tsx`
- Create: `apps/web/src/features/documents/components/create-document-form.tsx`

Steps:
1. Carregar documents reais da workspace atual.
2. Mostrar estado vazio quando não houver documents.
3. Adicionar formulário simples para criar note.

### Task 4: Trocar a página do document para leitura real

Objective: abrir um document real pelo slug e mostrar seu conteúdo no editor placeholder.

Files:
- Modify: `apps/web/src/app/w/[workspaceSlug]/notes/[docSlug]/page.tsx`
- Modify: `apps/web/src/features/documents/components/document-editor.tsx`

Steps:
1. Buscar o document real via server helper.
2. Exibir `notFound()` quando slug não existir ou não houver acesso.
3. Passar título/conteúdo reais para o editor.

### Task 5: Verificar o incremento

Objective: garantir que o MVP novo não quebrou o que já existia.

Files:
- No code changes required unless failures appear.

Steps:
1. Rodar `pnpm --filter @workspace-md/web test -- src/server/services/document-service.test.ts`.
2. Rodar `pnpm --filter @workspace-md/web test`.
3. Rodar `pnpm -r typecheck`.
4. Se tudo passar, seguir para persistência de edição e pipeline markdown/wikilinks.
