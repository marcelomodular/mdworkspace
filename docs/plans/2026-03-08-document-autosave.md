# Document Autosave Implementation Plan

Goal: salvar automaticamente a edição markdown da note após um pequeno debounce, sem remover o botão manual de salvar.

Approach: extrair helpers puros para o fluxo de autosave (dirty/saving/saved/error e confirmação do snapshot salvo), cobrir esses helpers com testes e depois conectar o DocumentEditor ao submit automático do server action usando requestSubmit.

Steps:
1. Criar testes falhando para helpers de autosave em `apps/web/src/features/documents/components/document-autosave.test.ts`.
2. Implementar helpers em `document-autosave.ts` para detectar dirty state, status visual e promoção do snapshot salvo.
3. Integrar os helpers ao `document-editor.tsx` com debounce e submit automático.
4. Manter botão manual de salvar como fallback explícito.
5. Exibir status claro: alterações não salvas, salvando, salvo, erro.
6. Rodar test, typecheck e build.
