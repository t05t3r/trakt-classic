import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';

export const OFFICIAL_LIST = {
  kind: 'official',
  id: OfficialListSummaryResponseMock.ids.trakt,
} as const satisfies ListRef;
