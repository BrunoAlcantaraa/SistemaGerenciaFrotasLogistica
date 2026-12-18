# Alcantara Transportes (`frota`)

Sistema de gerenciamento de frotas e logística — trabalho de recuperação de Web (UTFPR). Trabalho **individual**.

Leia antes de mexer no código:

- [`docs/guia-padroes-projeto.md`](docs/guia-padroes-projeto.md) — **as regras do projeto** (stack, camadas, tipagem, testes, configurações). Em conflito, o guia prevalece sobre o AGENTS.md de cada app.
- [`docs/escopo.md`](docs/escopo.md) — o que o sistema faz, papéis, entidades, decisões e fases.
- [`docs/progresso.md`](docs/progresso.md) — **onde o trabalho parou**, próximos passos e armadilhas já encontradas.
- [`front/AGENTS.md`](front/AGENTS.md) e [`backend/AGENTS.md`](backend/AGENTS.md) — detalhes de cada framework.

## Resumo das regras

- Monorepo pnpm: `front/` (Next 16, `@frota/front`) e `backend/` (NestJS 12 ESM, `@frota/backend`); PostgreSQL 17 no Docker.
- Branch por assunto (`feat/…`, `fix/…`); sem PR. Antes do merge na `main`: `pnpm check` verde (e `pnpm --filter @frota/backend test:e2e` se mexeu no backend).
- Conventional Commits em português (`feat(backend): …`), **sem co-autoria nem assinatura de IA**.
- TypeScript estrito: sem `any`, sem `as`, sem `!`, sem `@ts-ignore`. Retorno explícito em funções exportadas.
- Código e arquivos em inglês (`kebab-case`); textos de UI e mensagens de erro em português.
- Backend: controller → service → repository; regra no service; DTO com `class-validator`; nunca a entidade como resposta.
- Front: feature-based (`features/<feature>/{components,hooks,schemas,services,utils}`); componentes burros; `lib/api-client` é o único lugar com `fetch`; cores só pelos tokens do tema.
- Não afirme que algo funciona sem ter executado.
