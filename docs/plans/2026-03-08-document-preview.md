# Document Preview Implementation Plan

Goal: adicionar preview markdown em tempo real na página da note, com layout lado a lado em telas largas e leitura útil de frontmatter/conteúdo sem depender de save manual.

Approach: começar por testes de componente para provar o preview renderizado a partir do markdown atual do editor, incluindo remoção de frontmatter do corpo e exibição de metadados básicos. Depois implementar um componente dedicado de preview e integrá-lo ao `DocumentEditor` em um layout responsivo editor + preview.

Steps:
1. Adicionar testes falhando em `apps/web/src/features/documents/components/document-preview.test.tsx` cobrindo preview renderizado e estado vazio.
2. Implementar `apps/web/src/features/documents/components/document-preview.tsx` usando `@workspace-md/markdown-core` para parse/frontmatter e renderer markdown com GFM.
3. Integrar o preview em `apps/web/src/features/documents/components/document-editor.tsx` com grid responsivo lado a lado.
4. Rodar teste específico, suíte do web app, typecheck e build com `.env` carregado.
