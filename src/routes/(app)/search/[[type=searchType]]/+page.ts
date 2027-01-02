import type { SearchResultsPageProps } from '$lib/sections/search/SearchResultsPageProps.ts';
import type { PageLoad } from './$types';

// The sidenav's collapse and Recent live in this browser's local storage, which the server never reads.
export const ssr = false;

// Synchronous: one that waited would land a sent term late, over text typed since.
export const load: PageLoad = ({ params }): SearchResultsPageProps => ({
  type: params.type ?? 'media',
});
