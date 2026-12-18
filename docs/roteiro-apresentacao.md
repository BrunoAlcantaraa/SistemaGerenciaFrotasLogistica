# Roteiro de apresentação — Alcantara Transportes

Trabalho de recuperação de Programação Web (UTFPR, Santa Helena). Sistema de gerenciamento de frotas e logística que cobre os 13 requisitos do enunciado.

Duração prevista: **cerca de 20 minutos**, mais as perguntas. Se o tempo for curto (cerca de 10 minutos), faça só os blocos marcados com ★.

| Bloco                 | Tempo  | Conteúdo                                                   |
| --------------------- | ------ | ---------------------------------------------------------- |
| 1. Abertura ★         | 1 min  | problema e o que o sistema faz                             |
| 2. Arquitetura ★      | 3 min  | stack, camadas, decisões                                   |
| 3. Demonstração ★     | 11 min | um fluxo por papel (gestor, operador, motorista, mecânico) |
| 4. Qualidade          | 2 min  | tipagem, testes, CI                                        |
| 5. Decisões e limites | 2 min  | o que foi simulado e por quê                               |
| 6. Encerramento ★     | 1 min  | resumo e perguntas                                         |

---

## Antes de começar (checklist)

O seed gera as datas a partir do dia em que roda. **Rode-o no próprio dia da apresentação**, senão os alertas e atrasos mudam.

```bash
docker compose down -v && pnpm db:up && pnpm seed   # dados novos (apaga o banco de dev)
pnpm dev                                             # front :3000, API :3333
```

- [ ] Deixe um segundo terminal pronto para `pnpm simulate` (usado no bloco do operador).
- [ ] Cada janela do navegador guarda uma sessão. Abra uma janela normal para o gestor e outra anônima para o operador, ou saia e entre de novo entre os papéis.
- [ ] Para o motorista, use o modo celular das DevTools (largura de 390 px).
- [ ] Separe um PDF qualquer de até 5 MB e um `.txt`, para mostrar o anexo e a validação.
- [ ] Senha de todos os usuários: `frota123`.

| Papel     | Login                 | Nome no sistema |
| --------- | --------------------- | --------------- |
| Gestor    | `gestor@frota.dev`    | Marina Costa    |
| Operador  | `operador@frota.dev`  | Rafael Souza    |
| Motorista | `motorista@frota.dev` | João Motorista  |
| Mecânico  | `mecanico@frota.dev`  | Carlos Pereira  |
| Admin     | `admin@frota.dev`     | Bruno Alcantara |

---

## 1. Abertura ★ (1 min)

> "O enunciado descreve uma transportadora que controla frota, motoristas e entregas em planilhas e sistemas separados. Fiz um sistema web único para isso: a **Alcantara Transportes**. Ele atende os cinco papéis do enunciado (motorista, operador logístico, gestor de frota, mecânico e administrador), e cada um vê só o que precisa."

Os 13 requisitos estão cobertos. A tabela "Funcionalidades" do README liga cada RF à tela.

Se quiser, comente o logo (no canto da barra lateral e na aba do navegador): o "A" de Alcantara é uma estrada em perspectiva, e a barra do A é a traseira de um caminhão seguindo viagem.

## 2. Arquitetura ★ (3 min)

**Stack:** monorepo pnpm com duas aplicações:

- **front:** Next.js 16 + React 19, Tailwind, React Hook Form + Zod;
- **backend:** NestJS 12 + TypeORM;
- **banco:** PostgreSQL 17 no Docker.

**Backend em camadas:** controller → service → repository.

- O controller só recebe a requisição e devolve a resposta.
- Toda regra de negócio fica no **service** (exemplo para mostrar: `backend/src/modules/documents/documents.service.ts`).
- Toda entrada passa por um DTO com `class-validator`, com mensagens em português.
- Toda resposta sai num formato padrão:
  - sucesso: `{ success: true, data }` (interceptor global);
  - erro: `{ success: false, error: {...} }` (filtro global em `backend/src/common/filters/all-exceptions.filter.ts`).
- Um middleware registra cada requisição com o status e o tempo.

**Segurança:**

- senha com bcrypt;
- JWT num cookie `httpOnly`, que o JavaScript da página não lê;
- sem sessão, a API responde 401; com o papel errado, 403;
- o login aceita 5 tentativas por minuto (depois, 429).

**Front organizado por feature:** `front/src/features/<feature>/{components,hooks,schemas,services}`.

- Os componentes só desenham a tela.
- Os hooks guardam o estado.
- `lib/api-client.ts` é o **único** lugar que chama a API. Ele valida cada resposta com Zod.

**Regras garantidas pelo banco, não só pelo código:**

- um veículo ou motorista só pode ter uma rota aberta por dia (índice único parcial);
- só uma manutenção em andamento por veículo;
- um documento tem exatamente um dono (`CHECK`).

> "O `if` no código pode falhar com duas requisições ao mesmo tempo. A constraint no banco não falha."

## 3. Demonstração ★ (11 min)

### 3.1 Gestor: visão geral, cadastros, documentos e relatórios (4 min)

Entre como `gestor@frota.dev`.

1. **Painel: indicadores (RF11).**
   - Disponibilidade da frota: **80%** (4 ativos, 1 em manutenção).
   - Entregas no prazo, consumo médio em km/l e custo por km, dos últimos 30 dias.
   - Explique o consumo: _"cada abastecimento mede os km desde o anterior do mesmo veículo; o consumo divide esses km pelos litros"_.
2. **Painel: alertas (RF10).** Vencidos primeiro, em vermelho, e depois os que vencem em 30 dias:
   - CNH vencida do Lucas Ferreira;
   - licenciamento do PRN3C45;
   - revisão do FOZ1D02;
   - exame do Pedro Lima;
   - seguro e apólice do RIO4A21.

   > "Os alertas não ficam gravados. São calculados a cada consulta, então mudar uma data já muda o alerta."

3. **Veículos (RF2).** Mostre as etiquetas de seguro e licenciamento (em dia, a vencer, vencido). Clique em **editar** em um veículo. Mostre **desativar**: o veículo muda de status e não é apagado, para manter o histórico.
4. **Documentos (RF13).** Clique no ícone de pasta na linha do **RIO4A21**.
   - A apólice aparece com a etiqueta "A vencer".
   - Anexe o seu PDF como **CRLV**, com validade. Clique no nome do arquivo: ele abre numa aba.
   - Tente anexar o `.txt`: aparece "Envie um PDF, JPG ou PNG".

   > "A API confere o formato pelo conteúdo do arquivo, não pela extensão. Um HTML renomeado para `.pdf` é recusado."

5. **Motoristas (RF3).** Mostre a CNH vencida do Lucas e a CNH a vencer da Ana. Abra a pasta da Ana: a CNH digitalizada está lá.
6. **Relatórios (RF12).** Mostre as três abas:
   - Operacional: entregas por situação e por rota.
   - Financeiro: combustível e manutenção por veículo, com consumo e custo por km.
   - Produtividade: entregas, pontualidade e km por motorista.

   Mude o período. Clique em **Exportar CSV** e abra o arquivo no Excel: os acentos e as colunas aparecem certos.

   > "A integração com o ERP, que o enunciado cita, ficou como essa exportação."

### 3.2 Operador: rotas, entregas e mapa (3 min)

Entre como `operador@frota.dev`. Repare que o menu não tem Relatórios nem Abastecimentos.

1. **Rotas: Nova rota (RF4).** Mostre que a API barra escalas inválidas, com a mensagem na tela:
   - motorista **Lucas Ferreira**: _"A CNH do motorista estará vencida na data da rota"_;
   - carreta **BRA2E19** com a **Ana** (CNH D) em outro dia: _"A CNH categoria D não permite dirigir este veículo (exige E)"_;
   - veículo ou motorista que já tem rota aberta no dia: _"O veículo já tem uma rota aberta nesta data"_.

   Depois crie uma rota válida, com as entregas em ordem.

2. **Entregas (RF6).** Filtre por **Atrasadas**. A rota em andamento do João tem uma entrega atrasada.

   > "'Atrasada' não é um status gravado. É a entrega pendente com o prazo vencido, ou a concluída depois do prazo."

   Para mudar a situação de uma entrega, abra a rota em **Rotas**: no detalhe ficam **Concluir entrega** e **Cancelar entrega** (com motivo).

3. **Rastreamento (RF5).** No segundo terminal, rode `pnpm simulate`. O caminhão do João anda no mapa: o simulador manda uma posição a cada 3 s, e a tela consulta a API a cada 10 s.

   > "Optei por consultas periódicas em vez de WebSocket: atende o 'tempo real' do requisito com bem menos código e reaproveita a mesma autenticação."

### 3.3 Motorista: o dia na estrada (2 min)

Entre como `motorista@frota.dev`, no modo celular.

1. **Painel do motorista.** Mostre a rota de hoje com a próxima entrega, a validade da própria CNH e os últimos abastecimentos. **Abrir rota** leva ao detalhe (RF1: o motorista só opera logado).
2. **Compartilhar localização.** O navegador pede permissão e passa a enviar a posição do GPS para o mapa do operador.
3. **Concluir entrega** em uma entrega pendente.
4. **Registrar abastecimento (RF7).** Primeiro tente um hodômetro **menor** que o atual: a API recusa. Depois registre com o valor certo. O hodômetro do veículo é atualizado.
5. **Encerrar rota** no fim, se der tempo.

### 3.4 Mecânico: manutenção (2 min)

Entre como `mecanico@frota.dev`.

1. **Painel da oficina.** Mostre os contadores (em andamento, agendadas, atrasadas) e as listas.
2. **Manutenções (RF8).** Abra a do **PRN3C45** ("Revisão dos 40 mil km"), que está em andamento. O veículo está em manutenção e não pode ser escalado em rotas.
3. **Registrar serviço (RF9):** descrição e custo. Só o mecânico tem esse botão.
4. **Concluir manutenção:** o veículo volta a ficar ativo.
5. Feche o ciclo: entre de novo como gestor, e a disponibilidade no Painel passa de 80% para **100%**.

### 3.5 Admin (opcional, 1 min)

Entre como `admin@frota.dev`. Em **Usuários**, crie uma conta de qualquer papel; não há cadastro público. Em **Centros de distribuição**, cadastre um centro.

**Permissões (opcional):** logado como motorista, digite `/relatorios` na barra de endereço. A tela é bloqueada, e a API responderia 403 (dá para mostrar na aba Network das DevTools).

## 4. Qualidade (2 min)

- **TypeScript estrito** nas duas aplicações, sem `any`, `as` ou `!`.
- **Lint** com limite de tamanho por arquivo e por função: o código foi sendo dividido em vez de ter a regra desligada.
- **Testes** (Vitest):
  - backend: 139 unitários (regras dos services) e 80 e2e (supertest contra o PostgreSQL de verdade, cobrindo 401, 403, 404, 409 e caminho feliz);
  - front: 109 testes.
- **CI no GitHub:** a cada push rodam formatação, lint, tipos, testes, build e e2e.
- **Git:** uma branch por fase, Conventional Commits em português, merge na `main` só com tudo verde.
- **Banco:** em desenvolvimento, o schema vem das entidades; em produção, de uma **migration** aplicada quando a API sobe.
- **Docker:** `docker compose --profile full up --build` sobe banco, API e front.

## 5. Decisões e limites (2 min)

| Decisão                               | Por quê                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| PostgreSQL em vez de SQLite           | o mesmo banco em desenvolvimento, testes e produção; garante unicidade e integridade |
| Polling em vez de WebSocket           | atende o requisito e reaproveita autenticação, formato de resposta e testes          |
| GPS pelo navegador e por um simulador | não há rastreador real; o simulador permite demonstrar                               |
| Mapa com Leaflet + OpenStreetMap      | gratuito e sem chave de API                                                          |
| ERP pela exportação CSV               | integração real fora do escopo; o CSV é o formato que um ERP importa                 |
| Alertas calculados na consulta        | sem tabela nem agendador; sempre refletem os dados atuais                            |
| Arquivos no banco (`bytea`), até 5 MB | não precisa de serviço de arquivos externo; o backup do banco inclui os documentos   |

**Fora do escopo:** app nativo (o motorista usa o site no celular), cálculo de rota ótima por ruas, envio de e-mail ou SMS, várias empresas no mesmo sistema.

## 6. Encerramento ★ (1 min)

> "O sistema cobre os 13 requisitos, com as regras de negócio no backend e garantidas pelo banco, controle de acesso por papel e testes automatizados rodando no CI. O README explica como rodar localmente ou tudo em containers, com usuários de exemplo para cada papel."

---

## Perguntas prováveis

**Como você garante que um veículo não fica em duas rotas no mesmo dia?**
O service confere e devolve uma mensagem clara (409). Além disso, há um índice único parcial no banco (veículo + data, só para rotas planejadas ou em andamento). Se duas requisições chegarem juntas, o banco barra a segunda.

**Como o sistema sabe que uma entrega está atrasada?**
Compara o prazo com o horário atual, no fuso de São Paulo. O "agora" vem de um relógio injetável (`Clock`), o que deixa a regra testável. Nada é gravado como "atrasada".

**De onde vêm os km do consumo e do custo por km?**
Do hodômetro informado em cada abastecimento. Cada abastecimento mede o trecho desde o anterior do mesmo veículo (método do tanque cheio). O primeiro abastecimento de um veículo não tem trecho, por isso não entra no consumo. A conta é feita em SQL, no banco.

**E se alguém mandar um arquivo malicioso com a extensão `.pdf`?**
A API lê os primeiros bytes do arquivo para identificar o formato (PDF, PNG ou JPEG) e recusa o resto. O download sai com `X-Content-Type-Options: nosniff`, para o navegador não tentar adivinhar outro tipo.

**Por que o token fica em cookie e não no `localStorage`?**
Com `httpOnly`, um script injetado na página não consegue ler o token. O cookie usa `SameSite=Lax`, e a API só aceita requisições da origem do front (CORS).

**Como funciona a integração com GPS, mapas e ERP?**

- GPS: a posição chega por um endpoint da API, enviada pelo navegador do motorista ou pelo simulador.
- Mapas: Leaflet com OpenStreetMap.
- ERP: exportação CSV dos relatórios.

Um rastreador real só precisaria chamar o mesmo endpoint de posição.

**Onde estão os testes que provam as regras?**

- `backend/src/**/*.spec.ts`: regras dos services, com o repository simulado.
- `backend/test/*.e2e-spec.ts`: a API inteira contra o banco. Por exemplo, `reports.e2e-spec.ts` confere os indicadores com números calculados à mão.

**Se algo der errado na hora:**

- O seed não roda: ele só funciona com o banco vazio. Rode `docker compose down -v && pnpm db:up && pnpm seed` e reinicie o `pnpm dev`.
- O mapa não mexe: confira se a API está rodando antes do `pnpm simulate`.
- Não aparecem alertas ou atrasos: rode o seed de novo, no mesmo dia da apresentação.
