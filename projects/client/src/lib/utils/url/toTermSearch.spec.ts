import { describe, expect, it } from 'vitest';
import { toTermSearch } from './toTermSearch.ts';

describe('util: toTermSearch', () => {
  it('should write a term without its outer spaces', () => {
    expect(toTermSearch('  the last of us ')).toEqual({
      query: 'the last of us',
      type: null,
    });
  });

  it.each(['   ', '', undefined])(
    'should clear the term for %j',
    (term) => {
      expect(toTermSearch(term)).toEqual({ query: null, type: null });
    },
  );

  it.each(['personal', 'official'] as const)(
    'should write the %s lists type with no term',
    (listsType) => {
      expect(toTermSearch('  ', listsType))
        .toEqual({ query: null, type: listsType });
    },
  );

  it('should clear the lists type at All lists', () => {
    expect(toTermSearch('', 'all')).toEqual({ query: null, type: null });
  });

  it('should clear the lists type beside a term', () => {
    expect(toTermSearch('silo', 'official'))
      .toEqual({ query: 'silo', type: null });
  });
});
