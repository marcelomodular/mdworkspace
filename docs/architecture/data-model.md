# Modelo de dados v1

## Tabelas centrais

- `user`
- `session`
- `account`
- `verification`
- `workspaces`
- `workspace_members`
- `documents`
- `document_links`
- `document_revisions`
- `comments`
- `presence`
- `activity_events`
- `attachments`

## documents

Campos principais:
- `title`
- `slug`
- `content_md`
- `frontmatter` (jsonb)
- `type`
- `status`
- `tags` (text[])
- `assignee_id`
- `start_at`
- `due_at`

## Regras

- `documents` é a fonte de verdade do conteúdo
- `document_links` guarda wikilinks resolvidos e não resolvidos
- `document_revisions` guarda snapshots simples
- links quebrados são permitidos
- tudo deve ser reindexável a partir do markdown
