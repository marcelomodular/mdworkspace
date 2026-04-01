# Document Editor Quick Presets Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** acelerar a transformação de uma note em task, project, meeting ou event com presets rápidos que ajustam a metadata mais comum sem exigir múltiplos cliques no editor.

**Architecture:** manter o markdown como fonte de verdade, mas extrair para `document-metadata-form.ts` helpers puros para aplicar presets sobre os valores estruturados atuais. O `DocumentEditor` consome esses helpers para renderizar uma seção de presets rápidos e reescrever o frontmatter preservando body, tags, responsável e datas já existentes.

**Tech Stack:** Next.js App Router, React client components, TypeScript, Vitest.

---

### Task 1: Cobrir presets com testes primeiro
- Estender `apps/web/src/features/documents/lib/document-metadata-form.test.ts`
- Estender `apps/web/src/features/documents/components/document-editor.test.tsx`
- Cobrir helper puro para aplicar presets e renderização da nova seção de presets rápidos
- Validar RED antes da implementação

### Task 2: Expor helpers e definições de preset
- Ajustar `apps/web/src/features/documents/lib/document-metadata-form.ts`
- Adicionar tipo/lista de presets e helper puro para aplicar defaults sobre metadata existente
- Garantir que task/project recebam status útil por padrão e meeting/event limpem status de board

### Task 3: Integrar presets rápidos no editor
- Ajustar `apps/web/src/features/documents/components/document-editor.tsx`
- Renderizar seção “presets rápidos” com descrição curta
- Aplicar preset com um clique preservando os demais campos já preenchidos

### Task 4: Validar regressões
- Rodar testes focados
- Rodar suíte do web app
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Rodar build com `.env` carregado
