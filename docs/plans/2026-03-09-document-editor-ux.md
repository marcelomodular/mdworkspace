# Document Editor UX Improvements Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** melhorar a UX do editor de metadata da note, reduzindo atrito para escolher tipo/status, editar datas e entender o que está ativo sem ler YAML.

**Architecture:** manter o markdown como fonte de verdade, mas enriquecer o painel estruturado do `DocumentEditor` com controles mais rápidos e feedback visual. Extrair helpers puros em `document-metadata-form.ts` para resumir metadata ativa e normalizar tags, deixando a UI simples e testável.

**Tech Stack:** Next.js App Router, React client components, TypeScript, Vitest.

---

### Task 1: Cobrir a UX com testes primeiro
- Estender `apps/web/src/features/documents/lib/document-metadata-form.test.ts`
- Estender `apps/web/src/features/documents/components/document-editor.test.tsx`
- Cobrir resumo ativo, tag chips, botão de limpar metadata e uso de inputs `type="date"`
- Validar RED antes da implementação

### Task 2: Expor helpers puros para a UI
- Ajustar `apps/web/src/features/documents/lib/document-metadata-form.ts`
- Adicionar helpers para detectar metadata ativa, normalizar tags e gerar resumo visual

### Task 3: Melhorar o painel do editor
- Ajustar `apps/web/src/features/documents/components/document-editor.tsx`
- Trocar selects por grupos de botões rápidos para type/status
- Adicionar resumo ativo, preview de tags, botão de limpar metadata e campos de data melhores
- Clarificar a separação entre metadata e corpo markdown

### Task 4: Validar regressões
- Rodar testes focados
- Rodar suíte do web app
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Rodar build com `.env` carregado
