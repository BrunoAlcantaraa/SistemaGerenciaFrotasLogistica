import { describe, expect, it } from 'vitest';
import { plural } from './plural';

describe('plural', () => {
  it('singular só para 1; zero e os demais no plural', () => {
    expect(plural(1, 'entrega', 'entregas')).toBe('1 entrega');
    expect(plural(0, 'entrega', 'entregas')).toBe('0 entregas');
    expect(plural(3, 'concluída fora do prazo', 'concluídas fora do prazo')).toBe(
      '3 concluídas fora do prazo',
    );
  });
});
