# Create Note Metadata + Notes List Chips Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** permitir criar notes já classificadas com metadata/presets estruturados e exibir chips de type/status/tag na lista principal de notes.

**Architecture:** reaproveitar os helpers puros de metadata para a etapa de criação, gerar markdown inicial com frontmatter opcional e garantir que o serviço de criação já indexe type/status/tags/datas no banco. A página de notes passa a consumir a visão indexada (`listViewDocuments`) para renderizar chips sem depender de parsing no client.

**Tech Stack:** Next.js App Router, React client components, TypeScript, Vitest.

---

### Task 1: Cobrir o comportamento com testes primeiro
- Criar teste estático do `CreateDocumentForm` cobrindo metadata estruturada e presets rápidos.
- Criar teste da página de notes cobrindo chips de type/status/tag.
- Estender `document-service.test.ts` para criação com `contentMd` indexado.
- Estender helpers de metadata com teste para markdown inicial de criação.

### Task 2: Expor helper de criação baseado em metadata
- Ajustar `apps/web/src/features/documents/lib/document-metadata-form.ts`.
- Adicionar helper puro para gerar markdown inicial a partir de título + metadata.
- Reaproveitar os defaults já existentes para evitar divergência com o editor.

### Task 3: Levar metadata/presets para o formulário de criação
- Ajustar `apps/web/src/features/documents/components/create-document-form.tsx`.
- Adicionar seção de metadata estruturada com presets rápidos, resumo ativo e tags em chips.
- Enviar os campos estruturados no submit para o server action.

### Task 4: Persistir e indexar metadata já na criação
- Ajustar `create-document-action.ts`, `create-document.ts` e `document-service.ts`.
- Permitir `contentMd` opcional na criação e indexar frontmatter/tags/datas ao salvar.
- Fazer a listagem de notes usar a visão indexada com type/status/tags.

### Task 5: Validar regressões
- Rodar testes focados.
- Rodar `pnpm --filter @workspace-md/web test`.
- Rodar `pnpm --filter @workspace-md/web typecheck`.
- Rodar build com `.env` carregado.
