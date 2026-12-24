import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';
import { listItemIdsQuery } from './listItemIdsQuery.ts';

// Every reader of one of the signed-in user's Lists names it by id, so all share one entry.
export const ownListItemIdsQuery = (listId: number) =>
  listItemIdsQuery({
    list: { kind: 'personal', user: SIGNED_IN_ALIAS, slug: String(listId) },
  });
