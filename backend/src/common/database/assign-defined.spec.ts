import { assignDefined } from './assign-defined.js';

describe('assignDefined', () => {
  it('copia só o que está definido; null apaga', () => {
    const target = { a: 1, b: 2, c: 'x' as string | null };

    assignDefined(target, { a: 10, b: undefined, c: null });

    expect(target).toEqual({ a: 10, b: 2, c: null });
  });
});
