import { describe, expect, it } from 'vitest';
import { matchesActiveFilter } from './active-filter';

describe('matchesActiveFilter', () => {
  it('filtra por situação', () => {
    expect(matchesActiveFilter('all', false)).toBe(true);
    expect(matchesActiveFilter('active', true)).toBe(true);
    expect(matchesActiveFilter('active', false)).toBe(false);
    expect(matchesActiveFilter('inactive', false)).toBe(true);
  });
});
