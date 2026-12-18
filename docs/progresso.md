# Progresso e próximos passos

Passagem de contexto entre sessões e computadores. **Atualize ao fechar cada fase.**

Última atualização: 18/12/2026, depois do merge da fase 5. Entrega: **18/12/2026, até 23:59**.

## Situação

| Fase | Entrega                                                  | RFs     | Situação  |
| ---- | -------------------------------------------------------- | ------- | --------- |
| 0    | Esqueleto, banco, base do backend e do front, CI         | —       | concluída |
| 1    | auth, users, drivers, vehicles, distribution-centers     | 1, 2, 3 | concluída |
| 2    | routes, deliveries                                       | 4, 6    | concluída |
| 3    | tracking (mapa Leaflet, polling 10 s, `pnpm simulate`)   | 5       | concluída |
| 4    | refuelings, maintenances (serviços do mecânico)          | 7, 8, 9 | concluída |
| 5    | documents (upload) e alerts                              | 10, 13  | concluída |
| 6    | reports (indicadores e relatórios com CSV)               | 11, 12  | a fazer   |
| 7    | Dockerfiles, migration inicial, README final, seed final | —       | a fazer   |

Detalhe de cada RF (o que conta como pronto): [`escopo.md`](escopo.md), seção 6.

## Continuar em outro computador

1. `git clone` (ou `git pull` na `main`).
2. O `.env` **não vai para o git**: `cp .env.example .env` e troque o `JWT_SECRET` por um valor aleatório. A senha do banco do `.env.example` serve para desenvolvimento.
3. Node 24+, pnpm 12 (`npm i -g pnpm@12`) e Docker rodando. Depois: `pnpm install`, `pnpm db:up`, `pnpm seed`, `pnpm dev`.
4. Front em http://localhost:3000, API em http://localhost:3333/api. Senha de todos os usuários do seed: `frota123` (tabela no README).

## Forma de trabalho combinada

- Uma branch por fase (`feat/fase-N`). Antes do merge: `pnpm check` verde e `pnpm --filter @frota/backend test:e2e`. Merge com `git merge --no-ff` na `main`, push, conferir o CI no GitHub e apagar a branch. Perguntar antes do merge.
- Commits em Conventional Commits, em português, **sem co-autoria nem assinatura de IA**.
- Explicar em português o que foi feito e como rodar, a cada etapa.
- Testar fluxos sem mexer nos dados de desenvolvimento: criar um banco `frota_preview` (`docker exec frota-db-1 createdb -U frota frota_preview`), rodar `pnpm seed` e a API (`node dist/main.js` com `PORT=3334`) apontando para ele via `DATABASE_URL`, e apagar no fim (`dropdb --force`).

## Armadilhas já encontradas

- **TypeORM + ESM:** relação bidirecional precisa do tipo `Relation<T>` (ex.: `route: Relation<Route>`). Sem isso o `dist` quebra com "Cannot access X before initialization", e o e2e do Vitest **não** pega. Depois de criar entidade, rode `pnpm --filter @frota/backend build` e `node dist/main.js`.
- Limites do lint: backend com até 200 linhas por arquivo e 60 por função; front com até 150 linhas por arquivo, 80 por função e um componente por arquivo. Proibidos `as` (inclusive nos testes do front), `any`, `!` e `console` no backend (use o `Logger` do Nest). Para passar no lint, quebre o código em partes; nunca desligue regra.
- `Date.now()` no render quebra `react-hooks/purity`: use `useNow` (`lib/use-now.ts`).
- `exactOptionalPropertyTypes`: para prop opcional, use spread condicional ou `?? ''`.
- Uma feature importa outra só pelo `index.ts` dela. Página nova em `app/(app)` precisa entrar no `ROUTE_ACCESS` de `components/layout/nav-config.ts`, senão fica bloqueada para todos.
- Erros do `FileInterceptor` (multer) vêm em inglês: o `UploadErrorsInterceptor` de `documents` os traduz e precisa vir **antes** dele em `@UseInterceptors`.
- Zod: `refine` com predicado de tipo (`(file) => file !== null`) estreita a **saída** do schema, e o `useForm` deixa de aceitar o tipo. Use `superRefine` quando entrada e saída precisam ser iguais.
- Diálogo de confirmação aberto a partir de outro diálogo: renderize como **irmão** (não filho), senão o Esc e o Tab de um passam pelo outro (eventos de portal sobem pela árvore do React).
- `DriversScreen` estava no limite de 80 linhas: ações de linha e painel do formulário viraram componentes (`driver-row-actions`, `driver-form-panel`).
- O seed só roda com o banco vazio. Para recriar: `docker compose down -v && pnpm db:up && pnpm seed` (apaga tudo; derruba o `pnpm dev` da API, que precisa ser reiniciado).

## Peças reaproveitáveis

- Backend: `test/support/fleet-fixtures.ts` (centro, caminhão, rota e login por papel para o e2e; o `Caller` aceita `delete`); `PLANNERS` exportado do controller de rotas; `pick` do seed em `seed-context.ts`; `alert-rules.ts` (regras puras de vencimento).
- Front:
  - `lib/`: `money.ts` (reais ↔ centavos), `use-entity-form` (formulário em painel ou diálogo), `use-confirm-action` e `use-reason-action`, `use-polling`, `expiry.ts`.
  - `components/ui/`: `form-dialog`, `data-table`, `async-content`/`async-value`, `expiry-badge`, `info-item`; `row-actions` aceita `leading` (ação extra) e `canEdit`.
  - `features/documents`: `DocumentsDialog` + `useDocumentsDialog` + `DocumentsButton`, para pôr documentos em outra entidade.
  - `features/refuelings/components/stat-card.tsx`: cartão de número, que serve para os indicadores. Se outra feature for usá-lo, mova para `components/ui`.
  - O `/painel` compõe as seções (`AlertsSection` hoje); os indicadores da fase 6 entram ao lado.

## Plano das próximas fases

**Fase 6 (RF11, RF12)**

- `GET /reports/indicators`: disponibilidade da frota, entregas no prazo (%), consumo médio (km/l, pelos abastecimentos), custo por km e veículos em manutenção. Vai no `/painel`, acima dos alertas, com o `StatCard`.
- Relatórios com período (`from` e `to`):
  - operacional: entregas por status e por rota;
  - financeiro: combustível e manutenção por veículo;
  - produtividade: entregas e km por motorista.
- Tela `/relatorios` com abas e botão de exportar CSV (gerado no front).

**Fase 7:** Dockerfiles do front e do backend (o `docker compose --profile full` já existe), migration inicial gerada das entidades, README final e revisão do seed.
