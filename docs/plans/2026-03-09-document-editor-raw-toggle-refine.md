# Document Editor Raw Markdown Toggle Refinement Plan

> **For Hermes:** seguir TDD estrito nesta implementação.

**Goal:** transformar o acesso ao markdown bruto em um toggle mais refinado, com estado visual claro para oculto/visível, mantendo o editor body-first como padrão.

**Architecture:** substituir o bloco `<details>` por estado React explícito dentro do `DocumentEditor`, com badge de estado, botão toggle e painel avançado renderizado sob demanda. Cobrir os dois estados com testes estáticos usando um prop inicial opcional apenas para tornar o estado visível testável.

**Tech Stack:** Next.js App Router, React client components, TypeScript, Vitest.

---

### Task 1: Cobrir a UX do toggle com testes primeiro
- Estender `apps/web/src/features/documents/components/document-editor.test.tsx`
- Cobrir estado oculto por padrão e estado visível quando inicializado aberto
- Rodar os testes focados e confirmar RED

### Task 2: Refinar o toggle no editor
- Ajustar `apps/web/src/features/documents/components/document-editor.tsx`
- Trocar `<details>` por toggle com estado visual melhor
- Manter o markdown bruto fora do DOM quando oculto

### Task 3: Validar regressões
- Rodar testes focados
- Rodar suíte do web app
- Rodar `pnpm --filter @workspace-md/web typecheck`
- Rodar build com `.env` carregado
