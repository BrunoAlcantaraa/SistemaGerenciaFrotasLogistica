# Escopo — Alcantara Transportes

Sistema de gerenciamento de frotas e logística, trabalho de recuperação de Web (UTFPR, Santa Helena). Base: [`ENUNCIADO DA RECUPERAÇÃO.pdf`](ENUNCIADO%20DA%20RECUPERA%C3%87%C3%83O.pdf). Padrões de código: [`guia-padroes-projeto.md`](guia-padroes-projeto.md).

> **Status: rascunho.** Itens marcados com **(proposto)** ainda podem mudar; os marcados com **(decidido)** já foram fechados.

---

## 1. Objetivo

Uma aplicação web para uma empresa de transportes controlar a frota (veículos, documentos, manutenções, abastecimentos), os motoristas (habilitação, documentos) e a operação (centros de distribuição, rotas, entregas, rastreamento), com alertas de vencimento, indicadores e relatórios.

## 2. Requisitos técnicos

Herdados do escopo do trabalho final (guia, seção 1):

- API REST com métodos, params, query params e status codes adequados.
- DTOs com `class-validator`, middleware de log, respostas padronizadas de sucesso e erro (interceptor e filtro globais).
- Camadas controller → service → repository, com regra de negócio no service.
- TypeORM com entidades relacionadas e seed com dados de exemplo.
- CRUD completo das entidades principais.
- Login com senha em bcrypt, JWT, rotas privadas (401) e rotas restritas por papel (403).
- Front consumindo a API, sem dados fixos.

## 3. Decisões

| Decisão                  | Escolha                                                                                 | Situação |
| ------------------------ | --------------------------------------------------------------------------------------- | -------- |
| Nome                     | Pacotes `@frota/front` e `@frota/backend`; nome exibido "Alcantara Transportes"         | decidido |
| Banco                    | PostgreSQL 17 em Docker (no lugar do SQLite do escopo original); registrar no README    | decidido |
| Estrutura                | Monorepo pnpm com `front/` (Next) e `backend/` (NestJS)                                 | decidido |
| Fluxo de trabalho        | Individual: branch por assunto, `pnpm check`, merge local na `main`; sem PR nem ruleset | decidido |
| Tempo real (RF5)         | **Polling** a cada 10 s; sem WebSocket                                                  | decidido |
| Mapa (RF5)               | Leaflet (`react-leaflet`) com tiles do OpenStreetMap: gratuito, sem chave de API        | decidido |
| Fonte das posições (RF5) | Navegador do motorista (`navigator.geolocation`) + script simulador para a demonstração | decidido |
| Alertas (RF10)           | Calculados na consulta (sem tabela nem agendador)                                       | proposto |
| ERP                      | Fora da implementação: relatórios exportados em CSV fazem o papel da integração         | proposto |

**Por que polling e não WebSocket:** com polling, a tela do mapa chama `GET /tracking/positions` de tempos em tempos e reaproveita tudo o que já existe: o mesmo envelope de resposta, o mesmo guard com cookie e o mesmo tipo de teste e2e. Com WebSocket seria preciso criar um gateway, autenticar o handshake, tratar reconexão e escrever outro tipo de teste. Para atualizar uma posição a cada poucos segundos, o polling atende o requisito com bem menos código.

## 4. Papéis

| Papel (`UserRole`) | Quem é             | Faz                                                                                             |
| ------------------ | ------------------ | ----------------------------------------------------------------------------------------------- |
| `admin`            | administrador      | tudo; cria usuários de qualquer papel; cadastra centros de distribuição                         |
| `fleet_manager`    | gestor de frota    | veículos, motoristas, rotas, manutenções, documentos; vê indicadores e relatórios               |
| `operator`         | operador logístico | planeja rotas e entregas, acompanha o mapa, atualiza status de entregas                         |
| `driver`           | motorista          | vê as próprias rotas, inicia e encerra viagem, envia posição, registra abastecimento e entregas |
| `mechanic`         | mecânico           | vê manutenções, registra os serviços realizados                                                 |

Não há cadastro público: só o admin cria contas (RF1 fala de autenticação, não de cadastro).

## 5. Entidades (proposto)

| Entidade             | Campos principais                                                                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User`               | nome, e-mail (único), senha (hash), papel, ativo                                                                                                                                      |
| `Driver`             | usuário (1:1), CPF, nº da CNH, categoria (`A`–`E`), validade da CNH, telefone                                                                                                         |
| `Vehicle`            | placa (única), marca, modelo, ano, tipo, capacidade (kg), hodômetro, status (`active`/`maintenance`/`inactive`), vencimento do seguro, do licenciamento, data e km da próxima revisão |
| `DistributionCenter` | nome, endereço, cidade/UF, latitude, longitude                                                                                                                                        |
| `Route`              | código, centro de origem, veículo, motorista, data planejada, status (`planned`/`in_progress`/`completed`/`cancelled`), início e fim reais                                            |
| `Delivery`           | rota, destinatário, endereço, latitude, longitude, prazo, ordem na rota, status (`pending`/`completed`/`cancelled`), concluída em, motivo do cancelamento                             |
| `Position`           | veículo, rota, latitude, longitude, velocidade, registrada em                                                                                                                         |
| `Refueling`          | rota, veículo, motorista, litros, valor (centavos), hodômetro, posto, data                                                                                                            |
| `Maintenance`        | veículo, tipo (`preventive`/`corrective`), status (`scheduled`/`in_progress`/`done`), data prevista, descrição                                                                        |
| `MaintenanceService` | manutenção, mecânico, descrição, custo (centavos), data                                                                                                                               |
| `Document`           | dono (veículo **ou** motorista), tipo (CRLV, apólice, CNH, outro), arquivo (`bytea`), MIME, tamanho, validade opcional                                                                |

"Atrasada" (RF6) não é um status gravado: é calculada pelo `Clock`. Fica atrasada a entrega pendente com prazo vencido, e a concluída depois do prazo aparece como "concluída com atraso".

## 6. Requisitos funcionais → como serão atendidos

| RF  | Requisito                                               | Como (módulo do backend)                                                                                                                                                                          |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Autenticação antes das operações                        | `auth`/`users`: login com JWT em cookie; o motorista só inicia rota, registra abastecimento e envia posição autenticado                                                                           |
| 2   | Gestor cadastra, edita e desativa veículos              | `vehicles`: CRUD; "desativar" muda o status (não apaga); restrito a `fleet_manager`/`admin` (403)                                                                                                 |
| 3   | Cadastro de motoristas e habilitações                   | `drivers`: cria usuário + perfil; CNH vencida ou de categoria incompatível bloqueia a atribuição a rota (409)                                                                                     |
| 4   | Planejamento e distribuição de rotas                    | `routes` + `deliveries`: rota com origem, veículo, motorista e entregas ordenadas; um veículo/motorista por rota ativa no dia                                                                     |
| 5   | Localização em tempo real                               | `tracking`: `POST` de posição pelo motorista em rota `in_progress`; `GET` da última posição por veículo; mapa com polling                                                                         |
| 6   | Entregas concluídas, atrasadas e canceladas             | `deliveries`: concluir e cancelar (com motivo); filtros por status e por atraso                                                                                                                   |
| 7   | Motorista registra abastecimentos                       | `refuelings`: só o motorista da rota em andamento; hodômetro não pode diminuir                                                                                                                    |
| 8   | Manutenções preventivas e corretivas                    | `maintenances`: agenda, inicia (veículo vai para `maintenance`) e conclui (volta a `active`)                                                                                                      |
| 9   | Mecânico registra serviços                              | `maintenances`: serviços com descrição e custo, só pelo `mechanic`                                                                                                                                |
| 10  | Alertas de vencimento                                   | `alerts`: CNH, seguro, licenciamento, revisão (data ou km) e documentos vencidos ou que vencem em até 30 dias                                                                                     |
| 11  | Indicadores da frota                                    | `reports`: disponibilidade da frota, entregas no prazo (%), consumo médio (km/l), custo por km, veículos em manutenção                                                                            |
| 12  | Relatórios operacionais, financeiros e de produtividade | `reports`, com filtro de período: entregas por status/rota (operacional), combustível + manutenção por veículo (financeiro), entregas e km por motorista (produtividade); exportação CSV no front |
| 13  | Anexar documentos                                       | `documents`: upload (PDF/JPG/PNG, até 5 MB) ligado a veículo ou motorista; download e exclusão                                                                                                    |

## 7. Fora do escopo

- App mobile nativo (o motorista usa o site no celular).
- Cálculo de rota ótima e trajeto por ruas (a rota é a sequência de entregas definida pelo operador).
- Integração real com rastreador GPS e com ERP (simulados; ver seção 3).
- Envio de e-mail, SMS ou push (os alertas aparecem só no sistema).
- Várias empresas no mesmo sistema.

## 8. Fases

Cada fase fecha com `pnpm check` verde e merge na `main`. Se o prazo apertar, as fases 1 a 4 já cobrem os requisitos técnicos e a maior parte dos RFs.

| Fase | Entrega                                                                               | RFs     |
| ---- | ------------------------------------------------------------------------------------- | ------- |
| 0    | Esqueleto, banco, `common/` do backend, front base (tema, ui, api-client, sessão), CI | —       |
| 1    | `auth`, `users`, `drivers`, `vehicles`, `distribution-centers`                        | 1, 2, 3 |
| 2    | `routes`, `deliveries`                                                                | 4, 6    |
| 3    | `tracking` (mapa, polling, simulador)                                                 | 5       |
| 4    | `refuelings`, `maintenances`                                                          | 7, 8, 9 |
| 5    | `documents`, `alerts`                                                                 | 10, 13  |
| 6    | `reports` (indicadores e relatórios)                                                  | 11, 12  |
| 7    | Dockerfiles, migration inicial, README completo, seed final                           | —       |

## 9. Prazo e situação

- **Entrega: 18/12/2026, até 23:59.** Layout livre (sem protótipo).
- Fases 0, 1 e 2 concluídas em 17/12; fase 3 em 18/12.

Em aberto:

- Forma de apresentação (vídeo, ao vivo, só repositório?).
- O professor aceita PostgreSQL no lugar de SQLite? (Já decidido usar; confirmar só se ele exigir SQLite.)
- Leaflet + OpenStreetMap como serviço de mapas: confirmar a escolha.
