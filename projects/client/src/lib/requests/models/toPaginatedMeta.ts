import type { PageMeta } from './Paginatable.ts';

export type PaginatedMeta = Extract<PageMeta, { type: 'paginated' }>;

export function toPaginatedMeta(
  page: PageMeta | undefined,
): PaginatedMeta | undefined {
  return page?.type === 'paginated' ? page : undefined;
}
