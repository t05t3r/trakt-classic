import type { ListRef } from '#lib/requests/models/ListRef.ts';
import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
import { LIST_RESPONSE } from '#mocks/data/users/LIST_RESPONSE.ts';

// The first of the viewer's Lists named by its numeric id, as its item ids and writes name it.
export const OWN_LIST_BY_ID = {
  kind: 'personal',
  user: SIGNED_IN_ALIAS,
  slug: String(LIST_RESPONSE.ids.trakt),
} as const satisfies ListRef;
