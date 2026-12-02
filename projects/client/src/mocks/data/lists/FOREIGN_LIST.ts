import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';

export const FOREIGN_LIST = {
  kind: 'personal',
  user: assertDefined(ForeignListSummaryResponseMock.user.ids.slug),
  slug: ForeignListSummaryResponseMock.ids.slug,
} as const satisfies ListRef;
