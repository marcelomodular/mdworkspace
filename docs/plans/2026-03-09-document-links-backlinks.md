# Document Links + Backlinks Implementation Plan

Goal: transformar wikilinks em conexões persistidas entre notes e exibir backlinks básicos na página do document.

Approach: usar o parser markdown já existente para extrair wikilinks no save, sincronizar a tabela `document_links` via repository e enriquecer o carregamento do document com links de saída + backlinks. Na UI, renderizar um painel simples de conexões persistidas ao lado do fluxo atual de edição/preview.

Steps:
1. Escrever testes falhando no service para garantir que `updateWorkspaceDocumentContent` envia wikilinks extraídos ao repository e que `getWorkspaceDocument` retorna o document enriquecido com links/backlinks.
2. Escrever teste falhando de componente para o painel `DocumentConnections` cobrindo links resolvidos, links pendentes e backlinks.
3. Implementar o mínimo no service, repository e componente para passar.
4. Integrar o painel na página `notes/[docSlug]`.
5. Rodar teste específico, suíte do web app, typecheck e build com `.env` carregado.
