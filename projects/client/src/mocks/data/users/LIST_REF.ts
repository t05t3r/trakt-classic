import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { LIST_ID } from '$mocks/data/users/LIST_ID.ts';

export const LIST_REF = {
  kind: 'personal',
  user: 'me',
  slug: String(LIST_ID),
} as const satisfies ListRef;
