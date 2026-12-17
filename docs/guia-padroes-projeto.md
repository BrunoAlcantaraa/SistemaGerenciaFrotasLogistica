# Guia de padrões — base para novos projetos

Guia extraído do **gymflow** (trabalho final de Web, UTFPR) para servir de padrão a um projeto novo, como o da recuperação ([`ENUNCIADO DA RECUPERAÇÃO.pdf`](ENUNCIADO%20DA%20RECUPERA%C3%87%C3%83O.pdf), sistema de frotas e logística).

Vale para pessoas e para agentes de IA. Onde aparece `<projeto>`, use o nome do projeto novo (minúsculo, sem espaço). Na recuperação é **`frota`**: os pacotes ficam `@frota/front` e `@frota/backend`, e o nome exibido na interface é **Alcantara Transportes**.

O trabalho da recuperação é **individual**: sem pull requests nem ruleset; cada assunto numa branch, integrada à `main` por merge local depois das verificações (seção 4). O escopo do projeto está em [`escopo.md`](escopo.md).

Como usar:

1. Copie este arquivo para o repositório novo como base do `AGENTS.md` (o `CLAUDE.md` só contém `@AGENTS.md`).
2. Crie o esqueleto da seção 3 e copie as configurações da seção 10 **antes** da primeira linha de código de negócio. Lint, tipos e CI desde o primeiro commit custam pouco; ligá-los depois exige refazer metade do código.
3. Siga a ordem da seção 12.

---

## 1. Requisitos técnicos da disciplina

Do escopo do trabalho final do gymflow. O enunciado da recuperação traz só os requisitos funcionais; os técnicos abaixo continuam sendo o que se espera da entrega (detalhados em [`escopo.md`](escopo.md)).

- **API REST**: rotas que atendam ao front, com métodos HTTP, params, query params e status codes adequados.
- **Validação e erros**: DTOs com `class-validator`, um **middleware de log** e respostas padronizadas de sucesso e de erro (**interceptor** e **filtro** globais).
- **Arquitetura**: controller → service → repository, regras de negócio no service.
- **Banco**: TypeORM, entidades com relacionamentos e **seed** com dados de exemplo.
- **CRUD** completo das entidades principais.
- **Autenticação e segurança**: cadastro e login com senha em hash (bcrypt), token JWT, rotas privadas protegidas por guard (**401**) e pelo menos uma rota restrita por papel (**403**).
- **Integração**: o front consome a API; nada de dados fixos no lugar dela.

> **Decidido:** o escopo original cita SQLite, mas o projeto usa **PostgreSQL em container** (mesmo banco em dev, CI e produção; regras de concorrência garantidas no banco), como o gymflow. Registre essa decisão no README, na seção "Decisões e funcionalidades além do escopo". O cliente `psql` não precisa estar instalado: use `docker compose exec db psql -U frota`. O banco do frota fica na porta **5433** do host, para não conflitar com o PostgreSQL do gymflow na 5432.

---

## 2. Stack

Monorepo **pnpm workspaces** com duas apps e o banco em Docker. Node **24+**.

| Camada    | Tecnologia                                                                          | Versão usada no gymflow |
| --------- | ----------------------------------------------------------------------------------- | ----------------------- |
| Front     | Next.js (App Router) + React                                                        | Next 16.4 · React 19.3  |
|           | Tailwind CSS (via `@tailwindcss/turbopack`)                                         | 4.3                     |
|           | React Hook Form + `@hookform/resolvers` (zodResolver)                               | 7.x                     |
|           | Zod (schemas de formulário **e** de resposta da API)                                | 4.x                     |
|           | Zustand (só estado global de verdade: sessão, toasts)                               | 5.x                     |
|           | `motion` (animações) · `lucide-react` (ícones) · fonte Geist                        | —                       |
| Backend   | NestJS (projeto **ESM**)                                                            | 12.x                    |
|           | TypeORM + `pg` · `@nestjs/typeorm`                                                  | TypeORM 1.x             |
|           | `class-validator` + `class-transformer`                                             | —                       |
|           | `@nestjs/jwt` · `bcrypt` · `@nestjs/config` · `@nestjs/throttler`                   | —                       |
| Banco     | PostgreSQL                                                                          | `postgres:17-alpine`    |
| Testes    | Vitest (front com jsdom + Testing Library; API unit + e2e com supertest)            | 4.x                     |
| Qualidade | Prettier (raiz) · ESLint (front) · **oxlint** type-aware (API) · TypeScript estrito | TS 5 (front) / 6 (API)  |
| CI        | GitHub Actions                                                                      | —                       |

Antes de usar API de framework, confira a versão instalada: o Next e o Nest dessas versões mudaram APIs (o Next deixa a documentação em `node_modules/next/dist/docs/`; o Nest tem `https://docs.nestjs.com/llms.txt`).

Fixe as **majors** da tabela ao instalar: o npm já oferece Vitest 5 e TypeScript 7, que mudam APIs e ainda não foram testados com este padrão. Use `vitest@^4`, `typescript@~5.9` no front e `typescript@~6.0` no backend.

Regra de dependências: **uma biblioteca por responsabilidade**, e nenhuma dependência nova sem necessidade clara (justificada na mensagem do commit que a adiciona). Nada de telemetria, analytics ou SDK de serviço externo sem pedido explícito.

---

## 3. Estrutura do repositório

```
<projeto>/
├── AGENTS.md / CLAUDE.md      # regras (CLAUDE.md contém só "@AGENTS.md")
├── README.md                  # visão geral, como rodar, decisões fora do escopo
├── package.json               # scripts da raiz (seção 10.1)
├── pnpm-workspace.yaml
├── .editorconfig  .prettierrc.json  .prettierignore  .env.example  .gitignore  .dockerignore
├── .vscode/{settings,extensions}.json
├── .github/workflows/ci.yml
├── docker-compose.yml
├── docs/                      # enunciado, escopo, protótipo (design/png), plano de trabalho
├── front/
│   ├── AGENTS.md  eslint.config.mjs  tsconfig.json  next.config.ts
│   ├── vitest.config.mts  vitest.setup.ts  Dockerfile
│   └── src/
│       ├── app/               # só rotas, layouts e composição
│       │   ├── (auth)/        # login, cadastro, recuperar senha
│       │   ├── (app)/         # área logada (layout com o guard de sessão)
│       │   ├── layout.tsx  page.tsx  not-found.tsx  globals.css
│       ├── features/<feature>/{components,hooks,schemas,services,utils}/ + index.ts
│       ├── components/ui/     # visuais genéricos (button, input, card, dialog…)
│       ├── components/layout/ # shell, sidebar, topbar, guard de sessão
│       ├── lib/               # cliente HTTP, ApiError, useAsync, formatadores
│       └── stores/            # Zustand: session-store, toast-store
└── backend/
    ├── AGENTS.md  .oxlintrc.json  tsconfig.json  tsconfig.build.json  nest-cli.json
    ├── vitest.config.ts  vitest.config.e2e.ts  Dockerfile
    ├── src/
    │   ├── main.ts  app.module.ts
    │   ├── common/            # filters, interceptors, middleware, guards, decorators,
    │   │                      # types, validation, database, clock, config
    │   ├── database/          # data-source.ts (CLI), migrations/, seeds/
    │   └── modules/<modulo>/  # seção 6.2
    └── test/                  # *.e2e-spec.ts + support/
```

---

## 4. Fluxo de trabalho (Git)

Trabalho individual: sem pull request e sem ruleset. A `main` continua sendo a versão que funciona.

1. Não desenvolva direto na `main` (o único commit direto é o esqueleto inicial). Uma branch por assunto: `feat/…`, `fix/…`, `refactor/…`, `docs/…`, `chore/…`, `test/…`.
2. **Conventional Commits em português**, no imperativo: `tipo(escopo): descrição`. Escopos: `front`, `backend`, `ci`, `docker`, `docs`. Ex.: `feat(backend): criar módulo de veículos`.
3. Sem co-autoria nem assinatura de ferramenta/IA nos commits.
4. Branches pequenas e focadas; refatoração e funcionalidade nova em branches separadas.
5. Terminou o assunto: rode a definição de pronto **na branch** e, passando, integre e publique:

   ```bash
   git switch main
   git merge --no-ff feat/veiculos
   git push origin main
   git branch -d feat/veiculos
   ```

6. **Proibido para fazer as verificações passarem**: desligar regra de lint, afrouxar `tsconfig`, pular ou remover teste, editar o workflow. Se uma regra parece errada, pare e pergunte.

### Definição de pronto

Na raiz, tudo tem que passar antes do merge na `main`:

```bash
pnpm check   # = format:check + lint + typecheck + test + build
```

Mexeu no backend ou em fluxo de dados: `pnpm db:up` e `pnpm --filter @<projeto>/backend test:e2e`. Não afirme que algo funciona sem ter executado.

---

## 5. Tipagem e qualidade de código

TypeScript **estrito** nas duas apps, com `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noUnusedLocals/Parameters`, `noImplicitOverride` e `noFallthroughCasesInSwitch` (seção 10).

- **Proibido `any`** (explícito ou implícito). Dado de origem desconhecida é `unknown` e é estreitado: type guard, `zod.parse`/`safeParse`, `instanceof`.
- **Proibido** `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`.
- **Proibido** asserção de tipo (`as Foo`, `as unknown as Foo`, `<Foo>x`) — o lint usa `assertionStyle: 'never'`. Exceções: `as const`, e asserções inevitáveis em testes ou na borda com biblioteca, sempre com comentário do porquê.
- **Proibido** non-null assertion (`x!`).
- **Proibido** `eslint-disable`/`oxlint-disable` sem justificativa na mesma linha.
- Funções e métodos exportados têm **tipo de retorno explícito**.
- `type` para props e uniões; `interface` só quando precisar de extensão (no front o lint exige `type`).
- Estados finitos são uniões literais ou `enum` (TypeORM), nunca `string` solta.
- Uma fonte da verdade por tipo: no front, tipos saem do schema Zod (`z.infer`); na API, entrada é DTO com `class-validator` e saída é DTO de resposta — **nunca a entidade** como tipo HTTP.
- **Limites de tamanho** (lint): front, 150 linhas por arquivo e 80 por função; API, 200 por arquivo e 60 por função (testes isentos). Passou do limite, divida.
- Sem `console.log` (lint barra), sem código morto, sem comentário que repete o código. **Comente o porquê.**
- Números e strings mágicos viram constantes nomeadas (`const PLAN_NOT_FOUND_MESSAGE = 'Plano não encontrado'`).
- Código e nomes de arquivo em **inglês**; textos de UI e mensagens de erro ao usuário em **português**. Arquivos em `kebab-case`.

### Princípios de design

KISS, YAGNI, DRY (regra de três: extraia na terceira repetição; não junte o que só _parece_ igual), separação de responsabilidades (UI não sabe de HTTP, controller não sabe de regra, service não sabe de SQL) e SOLID — em especial **S** (um motivo para mudar) e **D** (dependências injetadas: DI do Nest, services/hooks no front).

---

## 6. Back-end (`backend/`)

### 6.1 Camadas

| Camada         | Faz                                                                                                            | Não faz                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Controller** | rota, método, params/query/body (DTO), status code, decorators de acesso, converte entidade em DTO de resposta | regra de negócio, acesso a banco          |
| **Service**    | **todas** as regras de negócio; lança exceções HTTP do Nest                                                    | conhecer `Request`/`Response`, montar SQL |
| **Repository** | acesso a dados via TypeORM (`@InjectRepository`), transações                                                   | regra de negócio                          |

### 6.2 Estrutura de um módulo

```
src/modules/vehicles/
├── dto/
│   ├── create-vehicle.dto.ts      # class-validator, mensagens em português
│   ├── update-vehicle.dto.ts
│   ├── query-vehicles.dto.ts      # filtros/paginação (query string)
│   ├── vehicle-response.dto.ts    # saída: classe com construtor (entity) que copia só o que sai
│   └── vehicle-constraints.ts     # limites (tamanhos, mínimos) como constantes
├── entities/vehicle.entity.ts
├── vehicle-status.ts              # enum do estado finito
├── vehicles.controller.ts
├── vehicles.service.ts
├── vehicles.service.spec.ts
├── vehicles.repository.ts
└── vehicles.module.ts             # TypeOrmModule.forFeature([Vehicle]); providers: service + repository
```

### 6.3 Peças globais (`common/` e `app.module.ts`)

Registradas por **DI** no `AppModule` (`APP_PIPE`, `APP_FILTER`, `APP_INTERCEPTOR`, `APP_GUARD`), não no `main.ts`, para valerem também no e2e.

- **`ValidationPipe`** global: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- **`ResponseEnvelopeInterceptor`**: todo sucesso sai como `{ success: true, data }` (`StreamableFile` passa sem envelope).
- **`AllExceptionsFilter`**: todo erro sai como `{ success: false, error: { statusCode, message, details?, path, timestamp } }`. Erros do `ValidationPipe` viram `message: 'Dados inválidos'` + `details: [...]`; erro não HTTP vira 500 genérico e é logado.
- **`RequestLoggerMiddleware`**: loga `MÉTODO url status duraçãoms` (log, warn ≥ 400, error ≥ 500) em todas as rotas.
- **Guards globais**, nesta ordem: `JwtAuthGuard` (toda rota é privada, salvo `@Public()`; `@OptionalAuth()` identifica se houver token) → guard de usuário ativo (confere no banco que a conta segue ativa) → `RolesGuard` (`@Roles([UserRole.Admin])` → 403).
- **Decorators**: `@Public()`, `@OptionalAuth()`, `@Roles([...])` (`Reflector.createDecorator`), `@CurrentUser()` / `@OptionalCurrentUser()`, `@IdParam()` (`ParseUUIDPipe` com mensagem "Identificador inválido").
- **`postgres-errors.ts`**: `isUniqueViolation`, `isForeignKeyViolation`, `isCheckViolation`, `violatedConstraint` — o service converte em 409.
- **`Clock`** (classe abstrata injetável com `now()`/`today()`): regra que depende de data usa o relógio injetado, para ser testável. Fuso de negócio fixo (`America/Sao_Paulo`).
- **Configuração**: `ConfigModule.forRoot({ isGlobal: true, envFilePath: ROOT_ENV_FILE })` lendo o `.env` **da raiz**; use `ConfigService.getOrThrow` (nunca `process.env` fora do `main.ts`).

### 6.4 Regras

- Toda entrada (body, query, params) por **DTO com `class-validator`**, mensagens em português.
- Controller **não** monta envelope nem usa `res.status()`. Erros são exceções do Nest (`NotFoundException`, `ConflictException`…) lançadas no **service**. Nunca devolva `null` para indicar erro (o repository pode devolver `null`; o service converte em 404).
- Status codes: `201` criação, `204` remoção sem corpo (`@HttpCode(HttpStatus.NO_CONTENT)`), `400` validação, `401` sem token/token inválido, `403` papel sem permissão, `404` não encontrado, `409` conflito, `429` limite de tentativas.
- Rota estática (`/plans/subscriber-counts`) declarada **antes** de `:id`.
- Senha **só** em hash bcrypt, coluna com `select: false`, nunca na resposta.
- **Concorrência no banco**: unicidade por índice único (inclusive parcial), integridade por FK com `RESTRICT`, contadores com `UPDATE … WHERE` atômico dentro de transação. O `if` no código não basta.
- Dinheiro em **centavos** (`integer`); datas com `timestamptz`; nomes de tabela/coluna em `snake_case` (`@Column({ name: 'monthly_price_cents' })`), propriedades em `camelCase`; PK `uuid`.
- **ESM**: imports relativos terminam em `.js`; `__dirname` não existe (use `import.meta.dirname`).
- `strictPropertyInitialization` desligado **só** por causa das entidades; nas outras classes inicialize as propriedades.

### 6.5 Autenticação (como o gymflow fez)

- `POST /auth/register` e `POST /auth/login` devolvem `{ user }` e gravam o JWT num cookie **`httpOnly`**, `SameSite=Lax`, `Path=/api`, `Secure` só em produção, expirando junto com o token (`JWT_EXPIRES_IN`). `POST /auth/logout` → 204 e apaga o cookie.
- O guard aceita também `Authorization: Bearer <token>` (ferramentas e e2e); havendo os dois, vale o cookie.
- CORS só para a origem `WEB_URL`, com `credentials: true`. Prefixo global `/api`.
- Login e cadastro com `@nestjs/throttler` (5 por minuto por IP e rota → 429).
- Cadastro público cria só o papel de menor privilégio; os outros papéis são criados pelo admin.

### 6.6 Banco, migrations e seed

- **Dev e e2e**: `synchronize: true` (schema a partir das entidades), migrations não carregadas.
- **Produção** (`NODE_ENV=production`): `synchronize: false`, `migrationsRun: true` (aplica as pendentes ao subir).
- `src/database/data-source.ts` serve só à CLI do TypeORM (lê o `.env` da raiz com `process.loadEnvFile`). Scripts: `migration:generate | run | revert` (todos fazem `nest build` antes).
- **Seed** (`pnpm seed`): só roda com banco vazio (se já houver usuários, não faz nada), datas relativas ao dia em que roda, um usuário por papel com senha conhecida documentada no README. Separado por arquivo (`seed-users.ts`, `seed-plans.ts`…).

---

## 7. Front-end (`front/`)

### 7.1 Organização feature-based

```
features/vehicles/
├── components/      # apresentacionais: recebem props, renderizam
├── hooks/           # estado, efeitos, chamadas a services, acesso a store
├── schemas/         # Zod: resposta da API (vehicle-schema.ts) e formulário (vehicle-form-schema.ts)
├── services/        # funções puras e tipadas que chamam `api` de lib/api-client
├── utils/           # funções puras (formatação, cálculo), com *.spec.ts
└── index.ts         # API pública da feature
```

- Uma feature **só importa outra pelo `index.ts`** dela (lint: `@/features/*/*` é proibido de fora).
- `components/ui` não importa `features/` nem `stores/` (lint).
- `app/` só compõe: a página importa a tela da feature e define `metadata`.

```tsx
// app/(app)/veiculos/page.tsx
export const metadata: Metadata = { title: 'Veículos' };
export default function VeiculosPage(): ReactElement {
  return <VehiclesScreen />;
}
```

### 7.2 Componentes

- **Burros**: não fazem fetch, não acessam store, não conhecem a API. A tela (`*-screen.tsx`) conecta hook + componentes.
- Mais de ~80 linhas, ~5 props ou mais de uma responsabilidade → dividir. Um componente exportado por arquivo (lint `react/no-multi-comp`).
- Arquivo `kebab-case.tsx`, componente `PascalCase`, props em `type XProps = { … }`, retorno `ReactElement`, sem `React.FC`.
- Server Component por padrão; `'use client'` só onde há interatividade, no menor componente possível (hooks levam `'use client'`).
- Estados de tela: carregando (skeleton), erro (`ErrorState` com "tentar de novo"), vazio (`EmptyState`) e dados.
- Acessibilidade: elementos semânticos, `label` em inputs, `alt` em imagens, foco visível (já global no `globals.css`), `aria-busy` em botão carregando.

### 7.3 Bibliotecas — uma por responsabilidade

| Precisa de…   | Use                                                 | Não use                                               |
| ------------- | --------------------------------------------------- | ----------------------------------------------------- |
| Estilo        | classes Tailwind; `cn()` de `lib/cn.ts` para compor | `style={{}}` (lint barra), CSS-in-JS, CSS module novo |
| Cores         | tokens semânticos do tema (7.4)                     | hex solto, paleta do Tailwind (`zinc-*`), `dark:`     |
| Formulário    | React Hook Form + `zodResolver`                     | estado manual por campo                               |
| Validação     | Zod em `schemas/`                                   | `if` ad-hoc                                           |
| Ícones        | `lucide-react`                                      | SVG solto, outra lib                                  |
| Animação      | `motion`                                            | keyframes complexos                                   |
| Estado global | Zustand em `stores/`, só se for global de verdade   | Context para estado que muda muito                    |
| Fonte         | Geist (`next/font/google`)                          | —                                                     |

### 7.4 Tema (`globals.css`)

Tema único escuro. Variáveis CSS em `:root`, expostas ao Tailwind por `@theme inline`. Componentes usam **só** as classes semânticas: `bg-background`, `bg-section`, `bg-surface`, `bg-surface-2` (camadas, da mais funda à mais elevada), `text-foreground`, `text-muted`, `bg-primary` + `text-primary-foreground`, `border-border`, `border-border-strong`, `text-danger`, `text-success`. Contraste checado (WCAG AA ≥ 4.5:1). O projeto novo pode trocar os valores (outra cor primária), mantendo os **nomes** dos tokens.

### 7.5 Dados: cliente HTTP, services e hooks

- **`lib/api-client.ts`** é o único lugar com `fetch`. Recebe o caminho e um **schema Zod**, valida o envelope `{ success, data }` e devolve `data` já tipado; erro vira `ApiError(statusCode, message, details)`. Também: base `NEXT_PUBLIC_API_URL`, `credentials: 'include'`, timeout de 15 s, 401 fora das rotas de auth encerra a sessão, 204 exige `z.undefined()`, `FormData` para upload.
- **Service** (sem estado):

  ```ts
  export function listVehicles(): Promise<Vehicle[]> {
    return api.get('/vehicles', z.array(vehicleSchema));
  }
  ```

- **Hook de leitura** com `useAsync(load)` de `lib/` → `{ data, error, isLoading, reload }`.
- **Hook de formulário**: `useForm({ resolver: zodResolver(schema), defaultValues })`, trava contra envio duplo (`useRef`), erro do servidor exibido no formulário (`toErrorMessage(cause, fallback)`), sucesso com `toast.success(...)`.
- Os limites do schema de formulário **espelham** os do DTO da API (comentário apontando o arquivo do DTO).
- Sessão em `stores/session-store.ts` (`status: 'unknown' | 'signed-in' | 'signed-out'`, confirmada por `GET /users/me`, sincronizada entre abas por `BroadcastChannel`); o layout `(app)` usa um `SessionGate` que redireciona quem não está logado e respeita o papel.

---

## 8. Testes

| O quê                              | Onde                                | Como                                                                                                                                       |
| ---------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Regra de negócio de service        | `backend/src/**/x.service.spec.ts`  | Vitest (`globals`); repository mockado por objeto de `vi.fn<Repo['metodo']>()` passado no construtor; `vi.resetAllMocks()` no `beforeEach` |
| Guards, filtro, interceptor, utils | ao lado do arquivo                  | unitário                                                                                                                                   |
| Rota nova ou alterada              | `backend/test/<modulo>.e2e-spec.ts` | supertest contra a app real e o Postgres; caminho feliz + 400/401/403/404/409 relevantes                                                   |
| Utils e hooks do front             | `front/src/**/*.spec.ts(x)`         | Vitest + jsdom + Testing Library                                                                                                           |

Detalhes do e2e:

- Banco próprio `<projeto>_test` (criado no `globalSetup`, **recusa** rodar se o nome não terminar em `_test`), esvaziado com `TRUNCATE … CASCADE` no início de cada suíte; `fileParallelism: false`.
- `test/support/e2e-app.ts` com helpers: `createE2eApp()` (sobe o `AppModule`, limpa o banco, cria o admin), `login()`, `registerX()`, `bodyOf(response)` (tipa o corpo no formato do envelope), criadores de dados (`createTestVehicle`…).
- Fuso fixo `TZ=America/Sao_Paulo` nos dois Vitest (pega data gravada sem fuso).
- Teste não acessa rede: envio de e-mail e integrações externas são substituídos por spy/fake.
- Correção de bug vem com um teste que falharia sem ela.

---

## 9. Segurança e ambiente

- Nunca commitar `.env`, segredos ou tokens. Variável nova entra no `.env.example` **e** no workflow, com valor fictício.
- Um único `.env` na **raiz** (a API o lê por `ROOT_ENV_FILE`; o `next.config.ts` copia dele só `NEXT_PUBLIC_API_URL`).
- Upload de arquivo (no gymflow, foto de perfil): `FileInterceptor` do `@nestjs/platform-express` com `limits` de tamanho e quantidade, armazenamento em memória → banco (`bytea`), tipo validado pelo conteúdo, mensagens em português (413/400). Download devolve `StreamableFile`.

---

## 10. Configurações (copiar e ajustar o nome)

### 10.1 Raiz

`package.json`:

```json
{
  "name": "<projeto>",
  "private": true,
  "packageManager": "pnpm@<versão instalada>",
  "scripts": {
    "dev": "pnpm --parallel --filter @<projeto>/front --filter @<projeto>/backend run dev:app",
    "dev:front": "pnpm --filter @<projeto>/front dev",
    "dev:backend": "pnpm --filter @<projeto>/backend start:dev",
    "build": "pnpm -r run build",
    "lint": "pnpm -r run lint",
    "test": "pnpm -r run test",
    "typecheck": "pnpm -r run typecheck",
    "check": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build",
    "db:up": "docker compose up -d db",
    "db:down": "docker compose down",
    "seed": "pnpm --filter @<projeto>/backend seed",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3",
    "prettier-plugin-tailwindcss": "^0.8"
  }
}
```

`pnpm-workspace.yaml`:

```yaml
packages:
  - front
  - backend

allowBuilds:
  bcrypt: true
```

`.prettierrc.json`:

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "endOfLine": "lf",
  "plugins": ["prettier-plugin-tailwindcss"],
  "overrides": [
    { "files": "front/**", "options": { "tailwindStylesheet": "./front/src/app/globals.css" } }
  ]
}
```

`.prettierignore`: `node_modules`, `dist`, `.next`, `coverage`, `pnpm-lock.yaml`, `next-env.d.ts`.

`.editorconfig`: 2 espaços, `lf`, `utf-8`, newline final, sem espaço sobrando.

`.vscode/settings.json`: Prettier como formatador padrão, `formatOnSave`, `prettier.requireConfig`. `.vscode/extensions.json`: Prettier, ESLint, Tailwind CSS IntelliSense.

`.env.example` (valores fictícios):

```bash
# Banco (docker compose)
POSTGRES_USER=<projeto>
POSTGRES_PASSWORD=<projeto>
POSTGRES_DB=<projeto>
POSTGRES_PORT=5433

# Backend
PORT=3333
NODE_ENV=development
DATABASE_URL=postgresql://<projeto>:<projeto>@localhost:5433/<projeto>
E2E_DATABASE_URL=postgresql://<projeto>:<projeto>@localhost:5433/<projeto>_test
JWT_SECRET=troque-este-segredo
JWT_EXPIRES_IN=1d
WEB_URL=http://localhost:3000

# Web
NEXT_PUBLIC_API_URL=http://localhost:3333/api
```

### 10.2 `docker-compose.yml`

- `db`: `postgres:17-alpine`, variáveis do `.env` com padrão (`${POSTGRES_USER:-<projeto>}`), volume `pgdata`, `healthcheck` com `pg_isready`.
- `backend` e `front`: build com `context: .` e o Dockerfile da app, **profile `full`** (`docker compose --profile full up --build` sobe tudo); o backend com `NODE_ENV: production` e `depends_on: db: condition: service_healthy`; o front recebe `NEXT_PUBLIC_API_URL` como `build arg`.

### 10.3 Dockerfiles (multi-stage, `node:24-alpine`, `corepack enable`)

- **Backend**: instala só o filtro da app (`pnpm install --frozen-lockfile --filter @<projeto>/backend`), `build`, `pnpm deploy --prod /out`; imagem final com `/out` e `CMD ["node", "dist/main.js"]`.
- **Front**: `next.config.ts` com `output: 'standalone'`; imagem final copia `.next/standalone`, `.next/static` e `public`; `CMD ["node", "front/server.js"]`.

### 10.4 CI (`.github/workflows/ci.yml`)

Versão simples: **um job só** (`check`), em `push` para qualquer branch, com `concurrency` cancelando execuções antigas. Não bloqueia nada (não há ruleset): é uma segunda conferência do `pnpm check` local, com o resultado visível no GitHub.

Passos: `pnpm/action-setup`, `actions/setup-node` (Node 24, cache pnpm), `pnpm install --frozen-lockfile`, `pnpm check` (com `NEXT_PUBLIC_API_URL`) e `pnpm --filter @<projeto>/backend test:e2e` contra o serviço `postgres:17-alpine` com banco `<projeto>_test` e `env` com valores fictícios.

O build das imagens Docker fica fora do CI: confira à mão com `docker compose --profile full build` quando mexer em Dockerfile.

### 10.5 Backend

`package.json`: `"type": "module"`; scripts `build`, `start:dev`, `dev:app` (= `nest start --watch`), `lint` (`oxlint --type-aware src/ test/`), `test` (`vitest run`), `test:e2e` (`vitest run --config ./vitest.config.e2e.ts`), `typecheck` (`tsc --noEmit`), `seed`, `migration:*`. Dev deps de lint: `oxlint` + `oxlint-tsgolint` fixado em **`7.0.2008`** (o `tsgolint.exe` da 7.0.2009 é bloqueado pelo Windows nesta máquina: "Permission denied").

`tsconfig.json` (`compilerOptions`): `module`/`moduleResolution` `nodenext`, `target` `ES2023`, `emitDecoratorMetadata`, `experimentalDecorators`, `strict: true`, `strictPropertyInitialization: false`, `types: ["vitest/globals", "node"]`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`, `exactOptionalPropertyTypes`. `tsconfig.build.json` estende, com `rootDir: ./src` e exclui `test` e `*spec.ts`.

`.oxlintrc.json`:

```json
{
  "rules": {
    "typescript/no-explicit-any": "error",
    "typescript/ban-ts-comment": [
      "error",
      { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true }
    ],
    "typescript/no-non-null-assertion": "error",
    "typescript/consistent-type-assertions": ["error", { "assertionStyle": "never" }],
    "typescript/no-unsafe-argument": "error",
    "typescript/no-unsafe-assignment": "error",
    "typescript/no-unsafe-call": "error",
    "typescript/no-unsafe-member-access": "error",
    "typescript/no-unsafe-return": "error",
    "typescript/no-floating-promises": "error",
    "eslint/no-console": "error",
    "eslint/max-lines": ["error", { "max": 200, "skipBlankLines": true, "skipComments": true }],
    "eslint/max-lines-per-function": [
      "error",
      { "max": 60, "skipBlankLines": true, "skipComments": true }
    ]
  },
  "overrides": [
    {
      "files": ["**/*.spec.ts", "test/**/*.ts"],
      "rules": {
        "typescript/consistent-type-assertions": "off",
        "eslint/max-lines-per-function": "off",
        "eslint/max-lines": "off"
      }
    }
  ],
  "env": { "node": true }
}
```

`vitest.config.ts`: `resolve.tsconfigPaths`, `globals: true`, `include: ['**/*.spec.ts']`. `vitest.config.e2e.ts`: `include: ['**/*.e2e-spec.ts']`, `fileParallelism: false`, `globalSetup`, `env: { TZ: 'America/Sao_Paulo', DATABASE_URL: <url do banco _test> }`.

### 10.6 Front

`package.json`: scripts `dev`/`dev:app` (`next dev --port 3000`), `build`, `lint` (`eslint`), `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`).

`tsconfig.json`: o padrão do Next com `strict`, `paths: { "@/*": ["./src/*"] }` e as mesmas flags extras da API (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` etc.).

`eslint.config.mjs`: `eslint-config-next` (core-web-vitals + typescript) + `eslint-config-prettier` e as regras:

```js
'@typescript-eslint/no-explicit-any': 'error',
'@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true }],
'@typescript-eslint/no-non-null-assertion': 'error',
'@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
'@typescript-eslint/consistent-type-definitions': ['error', 'type'],
'no-console': 'error',
'react/no-multi-comp': ['error', { ignoreStateless: false }],
'react/forbid-component-props': ['error', { forbid: ['style'] }],
'react/forbid-dom-props': ['error', { forbid: ['style'] }],
'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
'no-restricted-imports': ['error', { patterns: [{ group: ['@/features/*/*'],
  message: 'Importe outra feature apenas pelo index.ts dela (@/features/<feature>).' }] }],
```

e, para `src/components/ui/**`, `no-restricted-imports` de `@/features/*` e `@/stores/*`.

`next.config.ts`: `output: 'standalone'`, regra do Turbopack para `*.css` com `@tailwindcss/turbopack`, e a leitura de `NEXT_PUBLIC_API_URL` do `.env` da raiz.

`vitest.config.mts`: `environment: 'jsdom'`, `include: ['src/**/*.spec.{ts,tsx}']`, `setupFiles: ['./vitest.setup.ts']` (com `afterEach(cleanup)`), `env: { TZ: 'America/Sao_Paulo' }`.

---

## 11. Documentação do projeto

- **README.md**: o que é o sistema, tabela da stack, árvore de pastas, como rodar (`cp .env.example .env`, `pnpm install`, `pnpm db:up`, `pnpm dev`), testes, autenticação, schema/migrations, **usuários do seed com senha**, e a seção **"Decisões e funcionalidades além do escopo"** (o que se afastou do enunciado e por quê).
- **AGENTS.md** na raiz (regras deste guia) e um em cada app só com os detalhes de framework; em conflito, o da raiz prevalece.
- **docs/**: enunciado, protótipo (`design/png/*.png` de cada tela, comparado com o app em 1440 px e 390 px), plano de trabalho vivo e estado do projeto.

---

## 12. Ordem sugerida para começar

1. Arquivos da seção 10.1, `docker-compose.yml` com o `db`, `AGENTS.md`/`CLAUDE.md` — o único commit direto na `main`.
2. `backend/` (Nest ESM) com `common/` completo: pipe, filtro, interceptor, middleware de log, guards e decorators — e os testes deles.
3. Módulos `users` + `auth` (bcrypt, JWT, cookie, throttler) com unit e e2e.
4. `front/` com tema, `components/ui`, `lib/api-client`, stores de sessão e toast, telas de login/cadastro e o shell com `SessionGate`.
5. CI com o job `check`. Daqui em diante, tudo entra por branch + `pnpm check` + merge.
6. Um módulo por vez, ponta a ponta (entidade → repository → service + spec → controller + e2e → schema/service/hook/componentes no front), seed e README atualizados na mesma branch.
7. Dockerfiles, migration inicial e `docker compose --profile full up --build` funcionando.

---

## 13. Aplicando ao enunciado da recuperação (frotas e logística)

Ponto de partida, não decisão fechada; o escopo detalhado (com o que já foi decidido) está em [`escopo.md`](escopo.md). Confirme com o professor o que for ambíguo.

**Papéis** (`enum UserRole`): `driver` (motorista), `operator` (operador logístico), `fleet_manager` (gestor de frota), `mechanic` (mecânico), `admin`.

| RF  | Módulo da API sugerido  | Observação                                                                                                                                                         |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `auth`, `users`         | sem cadastro público de motorista: quem cria é gestor/admin                                                                                                        |
| 2   | `vehicles`              | "desativar" = status (`active`/`inactive`), não DELETE; `@Roles([FleetManager, Admin])` (403)                                                                      |
| 3   | `drivers`               | CNH com categoria (enum) e validade; validade vencida bloqueia atribuição a rota                                                                                   |
| 4   | `routes`                | rota com veículo, motorista, centro de distribuição de origem e paradas/entregas                                                                                   |
| 5   | `tracking`              | posições recebidas pela API (simulador ou navegador do motorista); front lê por **polling** (decidido: sem WebSocket); mapa com Leaflet + OpenStreetMap (proposto) |
| 6   | `deliveries`            | status `pending`/`completed`/`late`/`cancelled`; "atrasada" calculada pelo `Clock`                                                                                 |
| 7   | `refuelings`            | litros, valor em centavos, hodômetro; só o motorista da viagem em andamento registra                                                                               |
| 8–9 | `maintenances`          | tipo `preventive`/`corrective`; serviços registrados pelo mecânico                                                                                                 |
| 10  | `alerts`                | vencimentos (CNH, seguro, licenciamento, revisão) calculados com o `Clock`; `@nestjs/schedule` se precisar rodar sozinho                                           |
| 11  | `reports` (indicadores) | agregações no repository (SQL), não em memória                                                                                                                     |
| 12  | `reports`               | relatórios com filtro de período; exportação CSV no front (`lib/csv.ts` do gymflow)                                                                                |
| 13  | `documents`             | upload como o da foto de perfil (seção 9), ligado a veículo ou motorista                                                                                           |
| —   | `distribution-centers`  | centros de distribuição (CRUD do admin)                                                                                                                            |

Integrações externas (GPS, mapas, ERP) devem ficar atrás de uma abstração injetável (como o `Clock` e o `Mailer` do gymflow), com implementação falsa em dev e nos testes. Registre no README o que foi simulado.
