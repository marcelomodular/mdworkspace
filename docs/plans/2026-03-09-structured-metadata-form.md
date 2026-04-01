# Structured Metadata Form Implementation Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** permitir editar type/status/tags/assignee/start/due da note sem escrever YAML manualmente, mantendo o markdown como fonte de verdade.

**Architecture:** integrar um painel de metadata dentro do `DocumentEditor`, derivando os valores do `draftValue` e reescrevendo o frontmatter do markdown quando os campos estruturados mudarem. Extrair helpers puros para ler/aplicar metadata e um helper em `markdown-core` para mesclar frontmatter preservando chaves desconhecidas.

**Tech Stack:** Next.js App Router, React client components, TypeScript, gray-matter via `@workspace-md/markdown-core`, Vitest.

---

### Task 1: Cobrir helpers puros com testes
- Criar `apps/web/src/features/documents/lib/document-metadata-form.test.ts`
- Cobrir leitura do markdown para campos editáveis
- Cobrir escrita do frontmatter preservando body e chaves desconhecidas
- Validar RED com `pnpm --filter @workspace-md/web test -- src/features/documents/lib/document-metadata-form.test.ts`

### Task 2: Expor helper de merge no markdown-core
- Criar `packages/markdown-core/src/frontmatter/merge-frontmatter.ts`
- Exportar em `packages/markdown-core/src/index.ts`
- Implementar merge/deleção de chaves editáveis mantendo frontmatter custom

### Task 3: Integrar metadata estruturada no editor
- Criar helper `apps/web/src/features/documents/lib/document-metadata-form.ts`
- Ajustar `apps/web/src/features/documents/components/document-editor.tsx`
- Adicionar painel com selects/inputs para type/status/tags/assignee/start/due sincronizado com o markdown

### Task 4: Validar regressões
- Rodar testes focados
- Rodar suíte do web app
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Rodar build com `.env` carregado
