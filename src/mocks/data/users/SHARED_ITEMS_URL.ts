import { SHARED_LIST_BY_ID } from '$mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { listItemsUrl } from '$mocks/data/users/listItemsUrl.ts';

// The menu reads and writes a List the viewer collaborates on under its owner.
export const SHARED_ITEMS_URL = listItemsUrl(
  SHARED_LIST_BY_ID.slug,
  SHARED_LIST_BY_ID.user,
);
