# Convenções de markdown

## Frontmatter reservado

- `type`
- `status`
- `tags`
- `assignee`
- `start`
- `due`
- `icon`
- `cover`
- `archived`

## Exemplo

```md
---
type: task
status: doing
tags:
  - produto
  - mvp
assignee: ana
due: 2026-03-15
---

Relacionado com [[Arquitetura MVP]] e [[Roadmap|Plano]].
```

## Wikilinks suportados na v1

- `[[Nota]]`
- `[[Nota|Alias]]`

## Decisões

- título fica separado do corpo markdown
- H1 no corpo é opcional
- campos desconhecidos permanecem em `frontmatter`
