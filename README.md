# Alcantara Transportes

Sistema de gerenciamento de frotas e logística: veículos, motoristas, centros de distribuição, rotas, entregas, rastreamento, abastecimentos, manutenções, alertas, indicadores e relatórios.

Trabalho de recuperação da disciplina de Programação Web — UTFPR, campus Santa Helena. Enunciado em [`docs/ENUNCIADO DA RECUPERAÇÃO.pdf`](docs/ENUNCIADO%20DA%20RECUPERA%C3%87%C3%83O.pdf); escopo em [`docs/escopo.md`](docs/escopo.md).

## Stack

| Camada    | Tecnologia                                                                        |
| --------- | --------------------------------------------------------------------------------- |
| Front     | Next.js 16 (App Router), React 19, Tailwind CSS 4, React Hook Form + Zod, Zustand |
| Backend   | NestJS 12 (ESM), TypeORM, class-validator, JWT em cookie httpOnly, bcrypt         |
| Banco     | PostgreSQL 17 (Docker)                                                            |
| Testes    | Vitest (unitários no front e no backend; e2e do backend com supertest)            |
| Qualidade | Prettier, ESLint (front), oxlint type-aware (backend), TypeScript estrito         |

## Estrutura

```
├── backend/                  # API REST (NestJS) — @frota/backend
│   ├── src/common/           # filtro, interceptor, middleware de log, guards, decorators, relógio
│   ├── src/modules/<módulo>/ # controller → service → repository, DTOs e entidades
│   ├── src/database/         # migrations e seed
│   └── test/                 # e2e (supertest + PostgreSQL)
├── front/                    # interface web (Next.js) — @frota/front
│   └── src/features/<feature>/  # components, hooks, schemas, services, utils
├── docs/                     # enunciado, escopo, relatório e roteiro de apresentação
└── docker-compose.yml        # banco; com --profile full, também API e front
```

## Como rodar

Pré-requisitos: Node 24+, pnpm 12 e Docker.

```bash
cp .env.example .env     # troque o JWT_SECRET
pnpm install
pnpm db:up               # PostgreSQL na porta 5433
pnpm seed                # dados de exemplo (só roda com o banco vazio)
pnpm dev                 # front em http://localhost:3000, API em http://localhost:3333/api
```

### Usuários de exemplo

Todos com a senha `frota123`:

| E-mail                | Papel              | O que acessa                                                                                                           |
| --------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `admin@frota.dev`     | Administrador      | tudo, inclusive usuários e centros                                                                                     |
| `gestor@frota.dev`    | Gestor de frota    | rotas e entregas; veículos e motoristas (edita); centros; agenda manutenções; abastecimentos; indicadores e relatórios |
| `operador@frota.dev`  | Operador logístico | rotas e entregas; consulta veículos, motoristas (e documentos), centros e alertas                                      |
| `mecanico@frota.dev`  | Mecânico           | manutenções: inicia, registra serviços e custos, conclui                                                               |
| `motorista@frota.dev` | Motorista          | minhas rotas: inicia, conclui entregas, registra abastecimento, encerra                                                |

O seed também cria motoristas com CNH vencendo e vencida, veículos com seguro/licenciamento a vencer, um histórico de doze viagens concluídas nas últimas semanas (com entregas no prazo, atrasadas e canceladas e um abastecimento por viagem, para os relatórios e indicadores), quatro rotas recentes (uma em andamento do `motorista@frota.dev`, com uma entrega atrasada), abastecimentos, três manutenções (agendada, em andamento e concluída com serviços) e quatro documentos anexados (um deles vencido), para os alertas e atrasos aparecerem.

Para recriar os dados de exemplo do zero (apaga tudo do banco de desenvolvimento): `docker compose down -v && pnpm db:up && pnpm seed`.

### Tudo em containers

Banco, API e front, com a API em modo de produção (aplica as migrations ao subir):

```bash
docker compose down -v                    # banco limpo (veja a observação abaixo)
docker compose --profile full up --build  # front em http://localhost:3000, API em http://localhost:3333/api
docker compose exec backend node dist/database/seeds/run-seed.js   # dados de exemplo
```

As portas 3000, 3333 e 5433 precisam estar livres (pare o `pnpm dev` antes). O modo completo usa o mesmo volume do banco de desenvolvimento: se o banco já foi criado pelo `pnpm dev` (pelo `synchronize`), a migration inicial encontra as tabelas prontas e a API não sobe. Por isso o `docker compose down -v` antes, que apaga os dados.

## Funcionalidades

| RF  | Requisito                                               | Onde                                                                          |
| --- | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Autenticação antes das operações                        | Tela de login; fora login e `/health`, a API exige sessão (401) e papel (403) |
| 2   | Gestor cadastra, edita e desativa veículos              | **Veículos** (desativar muda o status; nada é apagado)                        |
| 3   | Motoristas e habilitações                               | **Motoristas**; CNH vencida ou de categoria errada bloqueia a escala          |
| 4   | Planejamento e distribuição de rotas                    | **Rotas** (origem, veículo, motorista e entregas ordenadas)                   |
| 5   | Localização em tempo real                               | **Rastreamento** (mapa) e "Compartilhar localização" do motorista             |
| 6   | Entregas concluídas, atrasadas e canceladas             | **Entregas** e detalhe da rota; atraso calculado pelo prazo                   |
| 7   | Motorista registra abastecimentos                       | Detalhe da rota em andamento; **Abastecimentos** para o gestor                |
| 8   | Manutenções preventivas e corretivas                    | **Manutenções** (agendar, iniciar, concluir)                                  |
| 9   | Mecânico registra serviços                              | Detalhe da manutenção em andamento                                            |
| 10  | Alertas de vencimento                                   | **Painel** (CNH, seguro, licenciamento, revisão e documentos)                 |
| 11  | Indicadores da frota                                    | **Painel** do gestor                                                          |
| 12  | Relatórios operacionais, financeiros e de produtividade | **Relatórios**, com exportação CSV                                            |
| 13  | Anexar documentos                                       | Botão de pasta nas linhas de **Veículos** e **Motoristas**                    |

### Rastreamento (RF5)

O motorista liga **Compartilhar localização** no detalhe da rota em andamento: o navegador envia a posição do GPS a cada 10 s, e o operador acompanha em **Rastreamento**, que consulta a API a cada 10 s (polling). O mapa usa Leaflet com tiles do OpenStreetMap (gratuito, sem chave).

Para a demonstração sem andar de caminhão, com a API rodando:

```bash
pnpm simulate                                         # motorista@frota.dev
pnpm simulate motorista@frota.dev ana.ribeiro@frota.dev   # vários motoristas
```

O simulador entra como o motorista, inicia a rota do dia se ainda estiver planejada e envia posições da origem até cada entrega pendente (uma a cada 3 s).

### Abastecimentos e manutenções (RF7, RF8, RF9)

- O motorista registra o abastecimento (litros, valor, hodômetro e posto) no detalhe da rota **em andamento**; o hodômetro do veículo é atualizado. Gestor e admin veem tudo em **Abastecimentos**, com filtro por veículo e período e os totais (litros, gasto, preço médio).
- Gestor e admin agendam manutenções (preventiva ou corretiva) em **Manutenções**. Ao iniciar, o veículo fica "em manutenção" e não pode ser escalado em rotas; ao concluir, volta a ficar disponível.
- Só o mecânico registra os serviços (descrição e custo), com a manutenção em andamento; o custo total aparece no detalhe.

### Documentos e alertas (RF10, RF13)

- Em **Veículos** e **Motoristas**, o botão de pasta de cada linha abre os documentos. Gestor e admin anexam PDF, JPG ou PNG de até 5 MB (CRLV e apólice no veículo, CNH no motorista, "outro" nos dois), com validade opcional, e excluem. O operador só consulta. O arquivo fica no banco (`bytea`); o formato é conferido pelo conteúdo, não pela extensão.
- O **Painel** de admin, gestor e operador lista os alertas: CNH, seguro, licenciamento, revisão (pela data ou ao chegar a 1.000 km da quilometragem da revisão) e documentos anexados, vencidos ou que vencem em até 30 dias. Os alertas são calculados a cada consulta (não há tabela nem agendador), então refletem na hora qualquer mudança de data ou de hodômetro. Veículo inativo e motorista desativado não geram alerta.

### Indicadores e relatórios (RF11, RF12)

- O **Painel** de gestor e admin mostra os indicadores dos últimos 30 dias: disponibilidade da frota (ativos ÷ ativos + em manutenção, agora), entregas no prazo, consumo médio, custo por km (combustível + manutenção) e veículos em manutenção.
- Em **Relatórios**, gestor e admin escolhem o período e a aba: **operacional** (entregas por situação e por rota), **financeiro** (combustível e manutenção por veículo) e **produtividade** (rotas, entregas, pontualidade e km por motorista). **Exportar CSV** baixa a tabela da aba (separador `;` e acentos que o Excel em português abre direto). As agregações são feitas no banco (SQL).
- Os km saem do hodômetro dos abastecimentos: cada abastecimento mede o trecho desde o anterior do mesmo veículo, e o consumo divide esses km pelos litros desses trechos (método do tanque cheio). Por isso o primeiro abastecimento de um veículo não tem km.

## API, autenticação e banco

- API REST com prefixo `/api`. Toda resposta de sucesso sai como `{ success: true, data }` e todo erro como `{ success: false, error: { statusCode, message, details?, path, timestamp } }` (interceptor e filtro globais). Um middleware loga método, URL, status e duração de cada requisição.
- Entrada validada por DTO com `class-validator` (mensagens em português); camadas controller → service → repository, com as regras no service.
- Login com senha em bcrypt e JWT gravado em cookie `httpOnly` (`SameSite=Lax`, `Secure` em produção). Sem sessão, 401; papel sem permissão, 403. O login aceita 5 tentativas por minuto por IP (429). Não há cadastro público: o admin cria as contas.
- Desenvolvimento e e2e criam o schema pelas entidades (`synchronize`); produção aplica as migrations ao subir (`src/database/migrations`). Mudou uma entidade? Gere a migration com `pnpm --filter @frota/backend migration:generate src/database/migrations/NomeDaMudanca`.

## Verificações

```bash
pnpm check                                # formatação, lint, tipos, testes e build
pnpm --filter @frota/backend test:e2e     # e2e do backend (precisa do pnpm db:up)
```

## Decisões e funcionalidades além do escopo

- **PostgreSQL no lugar do SQLite** do escopo original: o mesmo banco em desenvolvimento, testes e produção, com unicidade e integridade garantidas por constraints do banco.
- **Porta 5433** para o banco, para não conflitar com outro PostgreSQL local na 5432.
- **Rastreamento por polling** (a tela consulta as posições a cada poucos segundos) em vez de WebSocket.
- **Integração com ERP pela exportação CSV** dos relatórios, em vez de uma integração real (fora do escopo).
- Mais decisões em [`docs/escopo.md`](docs/escopo.md), seção 3.
