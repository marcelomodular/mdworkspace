# Foundation Hardening Plan

> **For Hermes:** seguir TDD estrito e priorizar correções que reduzam risco operacional antes de adicionar features novas.

**Goal:** estabilizar e endurecer a base do workspace-md para que o produto aguente evolução sem acumular fragilidade em conexão com banco, validação de entrada, tratamento de erro e cobertura dos fluxos críticos.

**Architecture:** atacar a base em camadas. Primeiro corrigir lifecycle de infraestrutura (pool/db singleton), depois fechar os contratos de entrada nas mutações, em seguida padronizar erros e observabilidade mínima, e por fim aumentar a cobertura de regressão dos fluxos mais sensíveis. A ideia é reduzir risco de indisponibilidade, dados inválidos e falhas difíceis de diagnosticar.

**Tech Stack:** Next.js App Router, TypeScript, Better Auth, Drizzle ORM, PostgreSQL, Vitest, Zod.

---

## Diagnóstico atual

Pontos já bons:
- `apps/web/src/lib/env.ts` já valida env com Zod.
- `apps/web/src/lib/auth.ts` usa Better Auth com `trustedOrigins`.
- `document-repository.ts` e `workspace-repository.ts` já aplicam filtro por membership da workspace.
- o schema do banco já tem foreign keys, índices e unicidade para `workspaces`, `documents`, `document_links` e auth.
- `pnpm vitest run` e `pnpm typecheck` estavam verdes no último estado retomado.

Principais riscos encontrados:
- `packages/db/src/client.ts` cria um `new Pool()` a cada chamada de `createDb()`, e hoje `createDb()` é chamado em vários fluxos do app.
- as mutações de escrita ainda aceitam strings cruas vindas de `FormData` sem uma camada explícita de schema/limites na fronteira.
- ações e serviços ainda retornam/propagam `Error` genérico, o que mistura erro de domínio com erro interno e dificulta mensagens seguras.
- `/api/health` ainda é superficial e não confirma conectividade com banco.
- falta cobertura específica para auth/access control e para os novos guardrails da base.

---

### Task 1: Corrigir lifecycle de banco com singleton de Pool/DB

**Objetivo:** evitar exaustão de conexões, instabilidade e overhead por criar `Pool` novo em toda operação.

**Arquivos principais:**
- Modificar: `packages/db/src/client.ts`
- Revisar uso em: `apps/web/src/lib/auth.ts`
- Validar chamadas em: `apps/web/src/features/**/server/*.ts`
- Teste sugerido: `packages/db/src/client.test.ts` ou teste equivalente no pacote que já roda Vitest

**Passos:**
- Introduzir cache em módulo/global (`globalThis`) para `Pool` e instância Drizzle.
- Fazer `createPool()` e `createDb()` reutilizarem a instância já criada no processo.
- Garantir que a implementação continue segura para dev/hot reload e previsível no servidor.
- Verificar se `auth` e os server helpers passam a usar a mesma instância de DB.

**Critério de aceite:**
- múltiplas chamadas de `createDb()` no mesmo processo não criam múltiplos pools.
- typecheck verde.
- testes cobrindo singleton/reuso passam.

**Comandos de verificação:**
- `pnpm typecheck`
- `pnpm --filter @workspace-md/web test`

---

### Task 2: Fechar a fronteira de entrada das mutações com Zod

**Objetivo:** impedir payloads inválidos, excessivos ou malformados antes de entrarem na camada de serviço.

**Arquivos principais:**
- Criar: `apps/web/src/features/documents/server/document-input.ts`
- Criar: `apps/web/src/features/workspaces/server/workspace-input.ts`
- Modificar: `apps/web/src/features/documents/server/create-document-action.ts`
- Modificar: `apps/web/src/features/documents/server/create-document.ts`
- Modificar: `apps/web/src/features/documents/server/update-document.ts`
- Modificar: `apps/web/src/features/documents/server/update-document-metadata.ts`
- Modificar: `apps/web/src/features/workspaces/server/create-workspace.ts`
- Testes: `apps/web/src/features/documents/server/create-document-action.test.ts`
- Testes novos sugeridos: `apps/web/src/features/documents/server/document-input.test.ts`, `apps/web/src/features/workspaces/server/workspace-input.test.ts`

**Passos:**
- Definir schemas explícitos para `workspaceSlug`, `docSlug`, `title`, `contentMd`, `description` e `slug`.
- Aplicar `trim`, limites de tamanho e regex mínima para slugs.
- Converter `FormData` em objeto tipado e validado antes de chamar os serviços.
- Normalizar mensagens de validação para retorno seguro ao usuário.

**Critério de aceite:**
- títulos vazios, slugs inválidos e payloads exagerados falham cedo com erro amigável.
- os serviços passam a receber entrada já saneada.
- os testes cobrem casos válidos e inválidos.

**Comandos de verificação:**
- `pnpm --filter @workspace-md/web test -- --run src/features/documents/server/create-document-action.test.ts`
- `pnpm --filter @workspace-md/web typecheck`

---

### Task 3: Padronizar erros de domínio e mensagens seguras

**Objetivo:** separar erro esperado de domínio de erro interno e evitar vazamento acidental de detalhe técnico para o usuário.

**Arquivos principais:**
- Criar: `apps/web/src/server/lib/app-error.ts`
- Modificar: `apps/web/src/features/auth/server/session-utils.ts`
- Modificar: `apps/web/src/features/documents/server/create-document-action.ts`
- Modificar: `apps/web/src/server/services/document-service.ts`
- Modificar: `apps/web/src/server/services/workspace-service.ts`
- Testes: `apps/web/src/server/services/document-service.test.ts`
- Testes: `apps/web/src/server/services/workspace-service.test.ts`

**Passos:**
- Criar erros tipados como `AuthenticationError`, `AuthorizationError`, `ValidationError`, `ConflictError`, `NotFoundError`.
- Fazer os serviços lançarem erros tipados para casos esperados.
- Fazer server actions converterem esses erros em mensagens controladas e manterem erro interno genérico para o restante.
- Centralizar o mapeamento `erro -> mensagem de UI`.

**Critério de aceite:**
- casos de acesso negado, conflito de slug e validação inválida não usam `Error` genérico solto.
- a UI recebe mensagens previsíveis e não técnicas.
- erros internos continuam detectáveis no servidor sem vazar detalhes sensíveis ao usuário.

**Comandos de verificação:**
- `pnpm --filter @workspace-md/web test -- --run src/server/services/document-service.test.ts src/server/services/workspace-service.test.ts`
- `pnpm --filter @workspace-md/web typecheck`

---

### Task 4: Tornar health check útil para produção

**Objetivo:** detectar cedo problema de env ou banco antes de considerar a aplicação saudável.

**Arquivos principais:**
- Modificar: `apps/web/src/app/api/health/route.ts`
- Reaproveitar: `apps/web/src/lib/env.ts`
- Reaproveitar: `apps/web/src/server/db/index.ts`
- Teste novo sugerido: `apps/web/src/app/api/health/route.test.ts`

**Passos:**
- Fazer a rota validar env carregado e executar um ping simples no banco.
- Retornar payload mínimo com `ok`, `service` e status agregado.
- Não expor stack trace, connection string ou segredos.
- Definir comportamento claro para falha: HTTP 503 quando infraestrutura essencial cair.

**Critério de aceite:**
- `/api/health` distingue estado saudável de indisponibilidade real.
- falha de banco/env gera resposta controlada e útil para monitoramento.

**Comandos de verificação:**
- `pnpm --filter @workspace-md/web test -- --run src/app/api/health/route.test.ts`
- `pnpm --filter @workspace-md/web typecheck`

---

### Task 5: Aumentar cobertura de regressão dos fluxos críticos da base

**Objetivo:** travar os comportamentos que sustentam estabilidade e segurança antes de seguir evoluindo features.

**Arquivos principais:**
- Modificar: `apps/web/src/features/auth/server/session-utils.test.ts`
- Modificar: `apps/web/src/server/services/document-service.test.ts`
- Modificar: `apps/web/src/server/services/workspace-service.test.ts`
- Adicionar testes para os novos schemas e helpers de infra

**Passos:**
- Cobrir sessão ausente/inválida.
- Cobrir workspace inacessível para o usuário.
- Cobrir conflito de slug e payload inválido.
- Cobrir o comportamento esperado do singleton de banco.
- Cobrir health check saudável vs degradado.

**Critério de aceite:**
- os principais guardrails novos ficam protegidos por teste automatizado.
- uma regressão em auth, acesso ou persistência crítica quebra teste rápido.

**Comandos de verificação:**
- `pnpm --filter @workspace-md/web test`
- `pnpm --filter @workspace-md/web typecheck`

---

### Task 6: Fechar checklist de produção mínima

**Objetivo:** deixar explícitos os pré-requisitos para subir o app com menos risco operacional.

**Arquivos principais:**
- Modificar: `/home/m13/workspace-md/.env.example`
- Criar opcionalmente: `/home/m13/workspace-md/docs/plans/2026-03-10-production-checklist.md` ou documento equivalente

**Passos:**
- Documentar segredo forte para `AUTH_SECRET`.
- Confirmar origem pública correta em `NEXT_PUBLIC_APP_URL`.
- Registrar ordem de validação: env -> db -> auth -> app.
- Definir smoke checks mínimos pós-build.

**Critério de aceite:**
- qualquer nova máquina/ambiente consegue subir o app com checklist objetiva.
- o risco de deploy quebrado por configuração incompleta cai bastante.

**Comandos de verificação:**
- `source /home/m13/workspace-md/.env && pnpm --filter @workspace-md/web build`

---

## Ordem recomendada de execução

1. Task 1 — singleton de DB
2. Task 2 — validação de entrada
3. Task 3 — erros tipados
4. Task 4 — health check real
5. Task 5 — cobertura de regressão
6. Task 6 — checklist de produção

## Definição de pronto desta etapa

A base pode ser considerada substancialmente mais estável e segura quando:
- o app não cria pool novo por operação;
- toda escrita importante entra por schema validado;
- auth/acesso/validação usam erros de domínio previsíveis;
- existe health check com verificação real de infraestrutura;
- os guardrails novos estão cobertos por teste.

## Fora do escopo imediato, mas próximo depois desta etapa

- rate limiting em auth e mutações sensíveis
- observabilidade estruturada (logs/eventos)
- backup/restore e estratégia de recovery
- smoke e2e de login + criação/edição de note
- políticas de permissão mais granulares por role
