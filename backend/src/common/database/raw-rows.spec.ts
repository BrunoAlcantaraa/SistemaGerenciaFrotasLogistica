import { numberAt, rowsOf, stringAt } from './raw-rows.js';

describe('raw-rows', () => {
  it('aceita só lista de objetos', () => {
    expect(rowsOf([{ a: 1 }, null, 'x'])).toEqual([{ a: 1 }]);
    expect(() => rowsOf({ a: 1 })).toThrow();
  });

  it('lê bigint em texto, número e NULL', () => {
    const row = { count: '12', liters: 210.5, km: null };
    expect(numberAt(row, 'count')).toBe(12);
    expect(numberAt(row, 'liters')).toBe(210.5);
    expect(numberAt(row, 'km')).toBe(0);
    expect(() => numberAt({ bad: 'abc' }, 'bad')).toThrow();
  });

  it('lê texto e recusa outro tipo', () => {
    expect(stringAt({ plate: 'ABC1D23' }, 'plate')).toBe('ABC1D23');
    expect(() => stringAt({ plate: 1 }, 'plate')).toThrow();
  });
});
