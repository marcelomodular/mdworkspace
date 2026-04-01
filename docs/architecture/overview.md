# Arquitetura geral

## Princípios

- markdown-first
- documents como unidade central
- board, calendar e graph como views derivadas
- backend operacional em PostgreSQL
- import/export `.md` como interface externa

## Stack base

- Next.js + React + TypeScript
- PostgreSQL
- Drizzle ORM
- Better Auth
- parser próprio de frontmatter e wikilinks

## Estrutura do produto

- Notes: edição e leitura do documento
- Board: projeção por `status`
- Calendar: projeção por `start_at` e `due_at`
- Graph: projeção por `document_links`

## Pipeline de save

1. receber `title`, `content_md` e frontmatter
2. parsear frontmatter
3. normalizar projeções (`type`, `status`, `tags`, `start`, `due`)
4. extrair wikilinks
5. persistir `documents`
6. atualizar `document_links`
7. criar `document_revisions`
8. registrar `activity_events`
