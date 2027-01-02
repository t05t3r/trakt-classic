import type { ListRef } from '#lib/requests/models/ListRef.ts';
import { SHARED_LIST } from '#mocks/data/lists/SHARED_LIST.ts';
import { SHARED_LIST_RESPONSE } from '#mocks/data/users/SHARED_LIST_RESPONSE.ts';

// The shared List named by its numeric id, as a progress link names it.
export const SHARED_LIST_BY_ID = {
  ...SHARED_LIST,
  slug: String(SHARED_LIST_RESPONSE.ids.trakt),
} as const satisfies ListRef;
