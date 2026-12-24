import { describe, expect, it } from 'vitest';
import { isSearchTerm } from './isSearchTerm.ts';

describe('util: isSearchTerm', () => {
  it.each(['up', ' up ', 'silo'])('should take "%s"', (term) => {
    expect(isSearchTerm(term)).toBe(true);
  });

  it.each(['', '  ', 'x', ' x '])('should refuse "%s"', (term) => {
    expect(isSearchTerm(term)).toBe(false);
  });
});
