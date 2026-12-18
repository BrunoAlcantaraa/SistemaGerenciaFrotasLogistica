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
├── backend/     # API REST (NestJS) — @frota/backend
├── front/       # interface web (Next.js) — @frota/front
├── docs/        # enunciado, escopo e guia de padrões
└── docker-compose.yml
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

| E-mail                | Papel              | O que acessa                                                                                 |
| --------------------- | ------------------ | -------------------------------------------------------------------------------------------- |
| `admin@frota.dev`     | Administrador      | tudo, inclusive usuários e centros                                                           |
| `gestor@frota.dev`    | Gestor de frota    | rotas e entregas; veículos e motoristas (edita); centros; agenda manutenções; abastecimentos |
| `operador@frota.dev`  | Operador logístico | rotas e entregas; consulta veículos, motoristas (e documentos), centros e alertas            |
| `mecanico@frota.dev`  | Mecânico           | manutenções: inicia, registra serviços e custos, conclui                                     |
| `motorista@frota.dev` | Motorista          | minhas rotas: inicia, conclui entregas, registra abastecimento, encerra                      |

O seed também cria motoristas com CNH vencendo e vencida, veículos com seguro/licenciamento a vencer, quatro rotas (uma em andamento do `motorista@frota.dev`, com uma entrega atrasada), abastecimentos, três manutenções (agendada, em andamento e concluída com serviços) e quatro documentos anexados (um deles vencido), para os alertas e atrasos aparecerem.

Para recriar os dados de exemplo do zero (apaga tudo do banco de desenvolvimento): `docker compose down -v && pnpm db:up && pnpm seed`.

Tudo em containers (banco, API e front): `docker compose --profile full up --build`.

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

## Verificações

```bash
pnpm check                                # formatação, lint, tipos, testes e build
pnpm --filter @frota/backend test:e2e     # e2e do backend (precisa do pnpm db:up)
```

## Decisões e funcionalidades além do escopo

- **PostgreSQL no lugar do SQLite** do escopo original: o mesmo banco em desenvolvimento, testes e produção, com unicidade e integridade garantidas por constraints do banco.
- **Porta 5433** para o banco, para não conflitar com outro PostgreSQL local na 5432.
- **Rastreamento por polling** (a tela consulta as posições a cada poucos segundos) em vez de WebSocket.
- Mais decisões em [`docs/escopo.md`](docs/escopo.md), seção 3.
