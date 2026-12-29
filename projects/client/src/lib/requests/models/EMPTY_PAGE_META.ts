import type { PageMeta } from './Paginatable.ts';

// One page in all, so a page past the first is replaced with it.
export const EMPTY_PAGE_META: PageMeta = {
  type: 'paginated',
  current: 1,
  total: 1,
};
