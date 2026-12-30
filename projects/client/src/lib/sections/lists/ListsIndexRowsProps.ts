import type { BuiltInListRows } from '$lib/features/lists/stores/useBuiltInListRows.ts';
import type { PersonalLists } from '$lib/features/media-actions/stores/usePersonalLists.ts';

export type ListsIndexRowsProps = {
  builtIns: Pick<BuiltInListRows, 'watchlist' | 'favorites'>;
  status: PersonalLists['status'];
  empty: string;
  slug: string;
};
