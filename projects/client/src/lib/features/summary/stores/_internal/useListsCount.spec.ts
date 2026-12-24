import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { HERETIC_ALL_LISTS_URL } from '$mocks/data/movies/HERETIC_ALL_LISTS_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { HereticListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { useMediaListsPage } from '../useMediaListsPage.ts';
import { useListsCount } from './useListsCount.ts';

const SLUG = MovieHereticMappedMock.slug;

const useCount = () =>
  useListsCount((params) =>
    valueObservable(movieListsQuery({ slug: SLUG, ...params }))
  );

describe('useListsCount', () => {
  it('should count the lists of every type from the page headers', async () => {
    servePaged({
      url: HERETIC_ALL_LISTS_URL,
      body: HereticListsResponseMock,
      itemCount: 169,
    });

    expect(await readSettled(useCount)).toBe(169);
  });

  it('should leave the count unknown when the answer has no page headers', async () => {
    expect(await readSettled(useCount)).toBeUndefined();
  });

  it('should leave the count unknown when the read fails', async () => {
    server.use(http.get(HERETIC_ALL_LISTS_URL, notFound));

    expect(await readSettled(useCount)).toBeUndefined();
  });

  it("should send the read the All page's first page sends, so the two share it", async () => {
    openAt(UrlBuilder.titleLists(UrlBuilder.movie(SLUG), 'all'));

    const requests = await captureRequests(async () => {
      const { count, reading, waitForQueriesIdle } = await renderStore(() => ({
        count: useCount(),
        reading: useMediaListsPage({
          listsQueryOf: (params) => movieListsQuery({ slug: SLUG, ...params }),
        }).read({ type: 'all', sort: 'popular', page: 1 }),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }));
      collectStates(count);
      collectStates(reading);
      await waitForQueriesIdle();
    }, { pathIncludes: '/lists/' });

    expect(requests).toEqual([toRequestLabel('GET', HERETIC_ALL_LISTS_URL)]);
  });
});
