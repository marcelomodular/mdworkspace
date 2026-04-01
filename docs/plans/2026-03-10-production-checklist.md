# Production Checklist

> **For Hermes:** usar esta checklist antes de considerar um ambiente pronto para uso real.

**Goal:** reduzir risco de deploy quebrado por configuração incompleta e deixar uma sequência objetiva de validação para subir o workspace-md.

**Architecture:** a validação deve acontecer em camadas. Primeiro confirmar variáveis de ambiente obrigatórias, depois conectividade com banco, em seguida coerência da auth/origem pública e só então validar a aplicação com build e smoke checks mínimos.

**Tech Stack:** Next.js App Router, TypeScript, Better Auth, Drizzle ORM, PostgreSQL.

---

## 1. Variáveis obrigatórias

Arquivo de referência: `/home/m13/workspace-md/.env.example`

Preencha estas variáveis no `.env` do ambiente alvo:

- `DATABASE_URL`
  - deve apontar para o PostgreSQL correto do ambiente
  - confirmar host, porta, database, usuário e senha
  - não reutilizar banco local por engano em staging/produção

- `AUTH_SECRET`
  - deve ser forte e exclusivo por ambiente
  - usar pelo menos 32 bytes aleatórios
  - não usar `change-me`, segredos curtos ou valores compartilhados entre projetos
  - exemplo de geração:
    - `openssl rand -base64 32 | tr -d '\n'`

- `NEXT_PUBLIC_APP_URL`
  - deve ser a origem pública final do app
  - em produção, usar HTTPS
  - exemplos válidos:
    - `https://workspace.example.com`
    - `https://notes.suaempresa.com`
  - evitar barra final extra e domínios temporários errados

---

## 2. Ordem de validação recomendada

Validar sempre nesta ordem:

1. `env`
   - conferir se `.env` existe e contém todas as chaves obrigatórias
   - conferir se `NEXT_PUBLIC_APP_URL` bate com o domínio real do deploy

2. `db`
   - conferir se o PostgreSQL aceita conexão com a `DATABASE_URL`
   - depois validar `/api/health`, que agora faz ping real no banco

3. `auth`
   - conferir se `AUTH_SECRET` é forte e não-placeholder
   - conferir se a origem pública do app está consistente para login/callbacks

4. `app`
   - rodar build
   - subir o serviço
   - executar smoke checks mínimos

---

## 3. Comandos mínimos antes do deploy

A partir da raiz do projeto:

```bash
cd /home/m13/workspace-md
set -a
source .env
set +a
pnpm --filter @workspace-md/web typecheck
pnpm --filter @workspace-md/web test
pnpm --filter @workspace-md/web build
```

Critério de aceite:
- `typecheck` sem erros
- testes verdes
- build do web concluído com sucesso

---

## 4. Smoke checks mínimos pós-build

Depois do build, subir o app e validar o básico:

```bash
cd /home/m13/workspace-md
set -a
source .env
set +a
pnpm --filter @workspace-md/web start
```

Com o app rodando, checar:

1. Health check
   - `curl -i http://localhost:3000/api/health`
   - esperado em ambiente saudável:
     - HTTP `200`
     - payload com `ok: true`
     - `status.env = "ok"`
     - `status.db = "ok"`

2. Auth
   - a página de login abre sem erro
   - o fluxo de autenticação não quebra por origem inválida

3. App shell
   - homepage ou rota principal responde
   - navegação para uma workspace não retorna erro 500

4. Fluxo mínimo de negócio
   - criar uma workspace
   - criar uma note
   - editar título/slug ou salvar conteúdo de uma note

Se qualquer item acima falhar, o ambiente não deve ser considerado pronto.

---

## 5. Checklist rápida de aprovação

Marque tudo antes de liberar:

- [ ] `.env` preenchido com `DATABASE_URL`, `AUTH_SECRET` e `NEXT_PUBLIC_APP_URL`
- [ ] `AUTH_SECRET` forte e exclusivo do ambiente
- [ ] `NEXT_PUBLIC_APP_URL` confere exatamente com a origem pública do deploy
- [ ] banco acessível com a `DATABASE_URL` configurada
- [ ] `source .env && pnpm --filter @workspace-md/web build` passa
- [ ] `/api/health` responde com estado saudável
- [ ] login abre e autenticação funciona
- [ ] criação de workspace funciona
- [ ] criação/edição de note funciona

---

## 6. Sinais claros de configuração errada

Os problemas abaixo normalmente significam ambiente incompleto:

- `/api/health` responde `503`
  - revisar env carregado
  - revisar acesso ao PostgreSQL

- login/callback falha ou volta para origem errada
  - revisar `NEXT_PUBLIC_APP_URL`
  - revisar proxy/HTTPS do deploy

- sessões invalidam de forma estranha entre restarts
  - revisar `AUTH_SECRET`
  - garantir consistência do segredo no ambiente

- build passa, mas o app quebra ao subir
  - revisar `.env` realmente carregado no processo
  - revisar conectividade real com banco, não apenas configuração estática
