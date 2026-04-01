# Document Editor Body-First Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** ocultar o frontmatter YAML por padrão no editor, deixando o usuário editar só o corpo da nota e oferecendo um modo avançado para ver/editar o markdown bruto completo.

**Architecture:** manter `draftValue` como markdown completo e fonte única de verdade para autosave, preview e persistência. Expor helpers puros para ler/substituir só o corpo preservando frontmatter e usar um editor principal body-first com uma seção avançada colapsável para o markdown bruto.

**Tech Stack:** Next.js App Router, React client components, TypeScript, Vitest, `@workspace-md/markdown-core`.

---

### Task 1: Cobrir helpers de corpo com testes primeiro
- Estender `apps/web/src/features/documents/lib/document-metadata-form.test.ts`
- Cobrir leitura do corpo sem frontmatter e reescrita do corpo preservando frontmatter/chaves custom
- Rodar os testes focados e confirmar RED

### Task 2: Cobrir a nova UX do editor com testes primeiro
- Estender `apps/web/src/features/documents/components/document-editor.test.tsx`
- Cobrir modo body-first por padrão, presença do toggle "Mostrar markdown bruto" e persistência via `contentMd`
- Rodar os testes focados e confirmar RED

### Task 3: Expor helpers de corpo
- Ajustar `packages/markdown-core/src` com helper para substituir conteúdo preservando frontmatter
- Ajustar `apps/web/src/features/documents/lib/document-metadata-form.ts` com helpers para ler/aplicar apenas o corpo editável

### Task 4: Atualizar o DocumentEditor
- Ajustar `apps/web/src/features/documents/components/document-editor.tsx`
- Tornar o editor principal body-first
- Mover o markdown bruto completo para uma seção avançada colapsável
- Manter metadata estruturada, preview, autosave e submit usando o markdown completo

### Task 5: Validar regressões
- Rodar testes focados
- Rodar `pnpm --filter @workspace-md/web test`
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Rodar build com `.env` carregado
