import { describe, expect, it } from 'vitest';
import type { PageMeta } from './Paginatable.ts';
import { toPaginatedMeta } from './toPaginatedMeta.ts';

const PAGINATED: PageMeta = {
  type: 'paginated',
  current: 2,
  total: 5,
  itemCount: 99,
};

describe('toPaginatedMeta', () => {
  it("should give a paginated page's meta", () => {
    expect(toPaginatedMeta(PAGINATED)).toEqual(PAGINATED);
  });

  it.each<{ missing: string; page: PageMeta | undefined }>([
    {
      missing: 'has no page headers',
      page: { type: 'infinite', current: 2 },
    },
    { missing: 'has not landed', page: undefined },
  ])('should give nothing for a page that $missing', ({ page }) => {
    expect(toPaginatedMeta(page)).toBeUndefined();
  });
});
