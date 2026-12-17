> Antes deste arquivo, leia as regras gerais do repositório em [`../AGENTS.md`](../AGENTS.md).

# Backend (NestJS)

Esta versão do NestJS (12) é mais nova do que o que você conhece. A documentação está indexada em https://docs.nestjs.com/llms.txt, com uma página markdown por capítulo: consulte antes de usar uma API do framework.

- O projeto é **ESM**: imports relativos terminam em `.js`, `__dirname` não existe (use `import.meta.dirname`).
- Testes rodam no **Vitest**: mocks com `vi.fn()`, não `jest.fn()`. Unitários ao lado do código (`*.spec.ts`), e2e em `test/` (`pnpm test:e2e`, precisa do banco: `pnpm db:up` na raiz).
- Antes de adicionar biblioteca, veja se o Nest já tem pacote oficial para isso (`@nestjs/schedule`, `@nestjs/throttler`…).
- Sem telemetria nem serviço externo (o guia proíbe sem pedido explícito).
