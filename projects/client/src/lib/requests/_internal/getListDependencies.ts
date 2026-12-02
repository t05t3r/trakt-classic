import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import type { ListSummaryRef } from '$lib/requests/models/ListRef.ts';

export function getListDependencies(
  list: ListSummaryRef | Nil,
): Dependency[] {
  if (!list) {
    return [];
  }

  if (list.kind === 'personal') {
    return [list.kind, list.user, list.slug];
  }

  return [list.kind, list.id];
}
