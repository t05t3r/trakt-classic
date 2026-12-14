import type { PageMeta } from '$lib/requests/models/Paginatable.ts';

// Page 1 of 3 of a list of 190 items, watched by `trendingUserCount` users.
export function pageMetaOf(trendingUserCount: number): PageMeta {
  return {
    type: 'paginated',
    current: 1,
    total: 3,
    itemCount: 190,
    trendingUserCount,
  };
}
