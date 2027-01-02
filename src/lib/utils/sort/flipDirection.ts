import type { SortDirection } from '$lib/requests/models/SortDirection.ts';

export function flipDirection(how: SortDirection): SortDirection {
  return how === 'asc' ? 'desc' : 'asc';
}
