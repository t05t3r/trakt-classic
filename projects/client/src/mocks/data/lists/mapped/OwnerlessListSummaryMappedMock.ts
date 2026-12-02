import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';

export const OwnerlessListSummaryMappedMock: MediaListSummary = {
  ...ForeignListSummaryMappedMock,
  'user': { ...ForeignListSummaryMappedMock.user, 'slug': undefined },
};
