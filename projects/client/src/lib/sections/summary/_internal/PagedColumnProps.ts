import type { ListPaginationProps } from '$lib/sections/lists/ListPaginationProps.ts';
import type { Snippet } from 'svelte';

export type PagedColumnProps = {
  // Without them the column has no page links.
  pages: ListPaginationProps['pages'] | undefined;
  busy: boolean;
  children: Snippet;
};
