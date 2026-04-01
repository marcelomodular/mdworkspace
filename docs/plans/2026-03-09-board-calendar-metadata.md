# Board + Calendar + Metadata Indexing Plan

Goal: transformar Board e Calendar em views reais derivadas do markdown salvo, persistindo `frontmatter`, `type`, `status`, `tags`, `start_at` e `due_at` em `documents` durante o save da note.

Approach: primeiro cobrir com testes a projeção de metadata no save, depois expor consultas reais de board/calendar no service/repository, por fim trocar os placeholders das rotas por componentes server-side com estados vazio/erro e revalidação completa no save.

Steps:
1. Escrever testes falhando no `document-service` cobrindo indexação de frontmatter, board e calendar.
2. Escrever testes falhando de componente para `WorkspaceBoard` e `WorkspaceCalendar`.
3. Ajustar a projeção de frontmatter para aceitar datas/string e persistir metadata em `documents` no `updateContent`.
4. Criar queries/helpers server para board/calendar e substituir os placeholders das rotas.
5. Revalidar `/board`, `/calendar` e `/graph` quando note ou metadata forem salvas.
6. Rodar testes específicos, suíte do web app, typecheck e build com `.env` carregado.
