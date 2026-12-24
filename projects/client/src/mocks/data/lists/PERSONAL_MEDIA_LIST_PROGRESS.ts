import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';

// The progress filter that names `PERSONAL_MEDIA_LIST`: its owner's slug and its numeric id.
export const PERSONAL_MEDIA_LIST_PROGRESS = {
  kind: 'personal',
  user: assertDefined(PERSONAL_MEDIA_LIST.user.slug),
  slug: String(PERSONAL_MEDIA_LIST.id),
} as const satisfies ListRef;
