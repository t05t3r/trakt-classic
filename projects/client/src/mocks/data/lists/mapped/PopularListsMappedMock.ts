import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';

export const PopularListsMappedMock: MediaListSummary[] = [
  ForeignListSummaryMappedMock,
  OfficialListSummaryMappedMock,
];
