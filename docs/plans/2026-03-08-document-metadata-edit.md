# Document Metadata Edit Implementation Plan

Goal: permitir editar título e slug da note atual com validação de acesso, unicidade e redirect para a URL canônica quando o slug mudar.

Approach: cobrir primeiro o service com testes para update de metadata (title + slug normalizado + conflito de slug), depois estender repository e server action dedicados, e por fim renderizar um formulário de metadados acima do editor markdown.

Steps:
1. Adicionar testes falhando em `apps/web/src/server/services/document-service.test.ts` para update de título/slug.
2. Implementar update de metadata em `document-service.ts` e no `document-repository.ts`.
3. Criar wrappers server-side em `apps/web/src/features/documents/server/update-document-metadata.ts` e `update-document-metadata-action.ts`.
4. Criar `apps/web/src/features/documents/components/document-details-form.tsx` com inputs de título e slug.
5. Integrar o novo formulário em `apps/web/src/app/w/[workspaceSlug]/notes/[docSlug]/page.tsx`.
6. Rodar test, typecheck e build com `.env` carregado.
