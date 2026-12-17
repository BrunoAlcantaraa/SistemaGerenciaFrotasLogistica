import { describe, expect, it } from 'vitest';
import { matchesSearch } from './text-search';

describe('matchesSearch', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(matchesSearch('joao', 'João Motorista')).toBe(true);
    expect(matchesSearch('MOTOR', 'João Motorista')).toBe(true);
  });

  it('termo vazio casa com tudo; termo ausente, não', () => {
    expect(matchesSearch('  ', 'x')).toBe(true);
    expect(matchesSearch('ana', 'Pedro', 'Lima')).toBe(false);
  });
});
