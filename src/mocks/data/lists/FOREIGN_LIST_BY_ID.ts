import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';

// The foreign List named by its numeric id, as a progress link names it.
export const FOREIGN_LIST_BY_ID = {
  kind: 'personal',
  user: FOREIGN_LIST.user,
  slug: String(ForeignListSummaryResponseMock.ids.trakt),
} as const satisfies ListRef;
