# Document Save Implementation Plan

Goal: permitir salvar o conteúdo markdown de um document real sem perder o fluxo atual de leitura por slug.

Approach: estender a camada de service/repository com update do conteúdo por workspace + slug, depois ligar o editor a uma server action simples com botão de salvar e feedback de sucesso/erro.

Steps:
1. Adicionar testes falhando para `updateWorkspaceDocumentContent` no service.
2. Implementar a função no service e passar os testes.
3. Estender `DocumentRepository` com `updateContent`.
4. Implementar `update-document.ts` e `update-document-action.ts`.
5. Transformar `DocumentEditor` em formulário client-side com `useActionState`.
6. Passar `workspaceSlug`, `docSlug` e `contentMd` reais na página do document.
7. Rodar test, typecheck e build.
