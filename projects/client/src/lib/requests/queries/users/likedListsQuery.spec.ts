import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { LikedListsResponseMock } from '$mocks/data/users/response/LikedListsResponseMock.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { likedList } from '$test/beds/request/likedList.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { likedListsQuery } from './likedListsQuery.ts';

describe('likedListsQuery', () => {
  it('should read the liked lists in the order the API returns', async () => {
    const entries = await readFetchedEntries(likedListsQuery({ limit: 100 }));

    expect(entries).toEqual([
      ForeignListSummaryMappedMock,
      OfficialListSummaryMappedMock,
    ]);
  });

  it('should ask for the lists with their images', async () => {
    const searches = recordSearches(LIKED_LISTS_URL, LikedListsResponseMock);

    await readFetchedEntries(likedListsQuery({ limit: 100 }));

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({ extended: 'images', limit: '100', page: '1' }),
    ]);
  });

  it('should drop a like whose list comes partial', async () => {
    recordSearches(LIKED_LISTS_URL, [
      likedList({ id: 1 }),
      likedList(null),
      likedList({ name: 'Half a list' }),
      ...LikedListsResponseMock,
    ]);

    const entries = await readFetchedEntries(likedListsQuery({ limit: 100 }));

    expect(entries).toEqual([
      ForeignListSummaryMappedMock,
      OfficialListSummaryMappedMock,
    ]);
  });

  it('should keep a liked list whose owner has a title the SDK lacks', async () => {
    const list = {
      ...ForeignListSummaryResponseMock,
      user: {
        ...ForeignListSummaryResponseMock.user,
        vip_veteran_title: 'pro',
      },
    };
    recordSearches(LIKED_LISTS_URL, [likedList(list)]);

    const entries = await readFetchedEntries(likedListsQuery({ limit: 100 }));

    expect(entries).toEqual([ForeignListSummaryMappedMock]);
  });

  it.each([
    ['privacy', { privacy: 'unlisted' }],
    ['type', { type: 'collaborative' }],
    ['sort', { sort_by: 'my_rating' }],
    ['conversion', { converted_to: { id: 7 } }],
    ['share link', { share_link: undefined }],
  ])(
    'should keep a liked list whose %s the SDK would refuse',
    async (_field, unknownValue) => {
      const list = { ...ForeignListSummaryResponseMock, ...unknownValue };
      recordSearches(LIKED_LISTS_URL, [likedList(list)]);

      const entries = await readFetchedEntries(
        likedListsQuery({ limit: 100 }),
      );

      expect(entries?.map(({ id }) => id)).toEqual([
        ForeignListSummaryMappedMock.id,
      ]);
    },
  );

  it('should keep a liked list whose sort direction the SDK lacks, sorted ascending', async () => {
    recordSearches(LIKED_LISTS_URL, [
      likedList({ ...ForeignListSummaryResponseMock, sort_how: 'random' }),
    ]);

    const entries = await readFetchedEntries(likedListsQuery({ limit: 100 }));

    expect(entries?.map(({ id, sortHow }) => ({ id, sortHow }))).toEqual([
      { id: ForeignListSummaryMappedMock.id, sortHow: 'asc' },
    ]);
  });

  it('should refetch when a list is liked', async () => {
    const invalidate = await observeInvalidation(() =>
      useInfiniteQuery(likedListsQuery({ limit: 100 }))
    );

    const requests = await invalidate(InvalidateAction.List.Like);

    expect(requests).toEqual(['GET /users/me/likes/lists']);
  });
});
