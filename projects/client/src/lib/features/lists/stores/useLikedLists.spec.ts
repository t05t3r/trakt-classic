import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { LikedListsResponseMock } from '$mocks/data/users/response/LikedListsResponseMock.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { likedNamedList } from '$test/beds/request/likedNamedList.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { useLikedLists } from './useLikedLists.ts';

const toNames = (lists: ReadonlyArray<MediaListSummary>) =>
  lists.map((list) => list.name);

describe('store: useLikedLists', () => {
  it('should read the liked personal lists', async () => {
    const { status } = await renderStore(() => useLikedLists('personal'));

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual([ForeignListSummaryMappedMock]);
  });

  it('should read the liked official lists', async () => {
    const { status } = await renderStore(() => useLikedLists('official'));

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual([OfficialListSummaryMappedMock]);
  });

  it('should keep the lists in the order the API returns', async () => {
    servePaged({
      url: LIKED_LISTS_URL,
      body: [likedNamedList(9, 'Zombies'), likedNamedList(1, 'Aliens')],
    });
    const { status } = await renderStore(() => useLikedLists('personal'));

    const ready = await nextOf(status, 'ready');

    expect(toNames(ready.data)).toEqual(['Zombies', 'Aliens']);
  });

  it('should read a list once when two pages both hold it', async () => {
    serveTwoPages({
      url: LIKED_LISTS_URL,
      first: [likedNamedList(9, 'Zombies'), likedNamedList(1, 'Aliens')],
      second: () =>
        pagedResponse({
          body: [likedNamedList(1, 'Aliens'), likedNamedList(5, 'Robots')],
          page: 2,
          pageCount: 2,
        }),
    });
    const { status } = await renderStore(() => useLikedLists('personal'));

    const ready = await nextOf(status, 'ready');

    expect(toNames(ready.data)).toEqual(['Zombies', 'Aliens', 'Robots']);
  });

  it('should read empty when no liked list is of the type', async () => {
    servePaged({ url: LIKED_LISTS_URL, body: [likedNamedList(9, 'Zombies')] });
    const { status } = await renderStore(() => useLikedLists('official'));

    await expect(nextOf(status, 'empty')).resolves.toEqual({ kind: 'empty' });
  });

  it('should read both types from one request of 100 lists', async () => {
    const searches = recordSearches(
      LIKED_LISTS_URL,
      () => pagedResponse({ body: LikedListsResponseMock }),
    );
    const [personal, official] = await renderStore(() => [
      useLikedLists('personal').status,
      useLikedLists('official').status,
    ]);

    await nextOf(personal, 'ready');
    await nextOf(official, 'ready');

    expect(searches.map((search) => search.get('limit'))).toEqual(['100']);
  });
});
