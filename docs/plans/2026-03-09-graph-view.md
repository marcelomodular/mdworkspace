# Graph View Implementation Plan

Goal: trocar o placeholder de graph por uma view real derivada de `documents` + `document_links`, com estatísticas, nós e conexões persistidas da workspace.

Approach: expor dados de grafo no service/repository sem alterar schema, carregar a workspace graph no server-side da rota `/graph` e renderizar um componente simples estilo Obsidian/textual com cards de nós, conexões resolvidas e links pendentes.

Steps:
1. Escrever testes falhando no `document-service` cobrindo `getWorkspaceGraph` com contagem de nós, edges resolvidas/pendentes e nós isolados.
2. Escrever teste falhando de componente para `WorkspaceGraph` cobrindo resumo, nós conectados/isolados e links pendentes.
3. Implementar o mínimo no service e repository para buscar os dados reais da workspace.
4. Criar helper server para a graph page e substituir o placeholder da rota por UI real.
5. Rodar testes específicos, suíte do web app, typecheck e build com `.env` carregado.
