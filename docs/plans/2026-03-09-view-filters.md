# Board + Calendar Filters Implementation Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** tornar Board e Calendar navegáveis com filtros por tipo, status e tag via query string.

**Architecture:** manter o backend como está e aplicar filtros no nível das páginas/componentes server-side, reaproveitando os records já retornados por `getWorkspaceBoardData` e `getWorkspaceCalendarData`. Criar helpers puros para parsear/sanitizar filtros e reutilizar a UI de filtros nas duas views.

**Tech Stack:** Next.js App Router, React server components, TypeScript, Vitest.

---

### Task 1: Cobrir filtros em testes de componente
- Estender `apps/web/src/features/documents/components/workspace-board.test.tsx`
- Estender `apps/web/src/features/documents/components/workspace-calendar.test.tsx`
- Validar RED com `pnpm --filter @workspace-md/web test -- src/features/documents/components/workspace-board.test.tsx src/features/documents/components/workspace-calendar.test.tsx`

### Task 2: Criar helpers puros de filtro
- Criar `apps/web/src/features/documents/components/workspace-view-filters.tsx`
- Criar `apps/web/src/features/documents/lib/workspace-view-filters.ts`
- Sanitizar `type`, `status` e `tag` a partir de `searchParams`
- Gerar links/estado de reset

### Task 3: Aplicar filtros no Board
- Ajustar `apps/web/src/app/w/[workspaceSlug]/board/page.tsx`
- Ajustar `apps/web/src/features/documents/components/workspace-board.tsx`
- Exibir resumo, filtros ativos e vazio para “nenhum resultado”

### Task 4: Aplicar filtros no Calendar
- Ajustar `apps/web/src/app/w/[workspaceSlug]/calendar/page.tsx`
- Ajustar `apps/web/src/features/documents/components/workspace-calendar.tsx`
- Exibir resumo, filtros ativos e vazio para “nenhum resultado”

### Task 5: Validar
- Rodar testes focados
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Se tudo passar, resumir a entrega e próximos passos
