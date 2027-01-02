import type { ListRef } from '#lib/requests/models/ListRef.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { SHARED_LIST_RESPONSE } from '#mocks/data/users/SHARED_LIST_RESPONSE.ts';

const { ids, user } = SHARED_LIST_RESPONSE;

// Another user's private List that the viewer collaborates on.
export const SHARED_LIST = {
  kind: 'personal',
  user: assertDefined(user.ids.slug),
  slug: ids.slug,
} as const satisfies ListRef;
