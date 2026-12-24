import { BUILT_IN_LISTS } from '$lib/features/lists/BUILT_IN_LISTS.ts';
import type { ListOwnerProps } from '$lib/features/lists/components/ListOwnerProps.ts';
import type { BuiltInListRow } from '$lib/features/lists/stores/useBuiltInListRows.ts';

type ToBuiltInListRowParams = {
  key: keyof typeof BUILT_IN_LISTS;
  user: ListOwnerProps['user'];
  row: BuiltInListRow;
};

// A Built-in list goes by its title, and its owner is the viewer.
export function toBuiltInListRow({ key, user, row }: ToBuiltInListRowParams) {
  return { name: BUILT_IN_LISTS[key].title(), user, ...row };
}
