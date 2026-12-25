import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { searchPeopleQuery } from '$lib/requests/queries/search/searchPeopleQuery.ts';
import { PersonSearchMappedMock } from '$mocks/data/search/mapped/PersonSearchMappedMock.ts';
import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { readyReadingOf } from '$test/beds/store/readyReadingOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { firstValueFrom, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { toPageReading } from './toPageReading.ts';

// The people a search finds on a page, whose pages an infinite query wraps.
const renderPage = (page: number) =>
  renderStore(() => ({
    reading: useInfiniteQuery(
      searchPeopleQuery({ query: 'grant', page, limit: 36 }),
    ).pipe(
      map((result) =>
        toPageReading({ result, pageOf: ({ pages }) => pages.at(0), page })
      ),
    ),
  }));

describe('util: toPageReading', () => {
  it("should read the page's entries, its pages and its meta", async () => {
    servePaged({
      url: SEARCH_URL,
      body: PersonSearchResponseMock,
      page: 2,
      pageCount: 9,
      itemCount: 310,
    });
    const { reading } = await renderPage(2);

    const ready = await readyReadingOf(reading);

    expect(ready).toEqual({
      status: { kind: 'ready', data: PersonSearchMappedMock },
      pages: { current: 2, total: 9 },
      meta: { type: 'paginated', current: 2, total: 9, itemCount: 310 },
    });
  });

  it('should know neither the total nor the meta until the page lands', async () => {
    servePaged({ url: SEARCH_URL, body: PersonSearchResponseMock });
    const { reading } = await renderPage(2);

    expect(await firstValueFrom(reading)).toEqual({
      status: { kind: 'loading' },
      pages: { current: 2, total: undefined },
      meta: undefined,
    });
  });

  it('should read a page with no entries as empty', async () => {
    servePaged({ url: SEARCH_URL, body: [], itemCount: 0 });
    const { reading } = await renderPage(1);

    expect(await nextOf(statusOf(reading), 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read a page past the last as empty, its total known', async () => {
    servePaged({ url: SEARCH_URL, body: [], page: 5, pageCount: 2 });
    const { reading } = await renderPage(5);
    const kinds = kindsOf(statusOf(reading));

    expect(await readingOf(reading, 'meta')).toMatchObject({ total: 2 });
    expect(await readingOf(reading, 'pages')).toEqual({ current: 5, total: 2 });
    expect(kinds).toEqual(['loading', 'empty']);
  });

  it('should read an answer without page headers with no total and no meta', async () => {
    recordSearches(SEARCH_URL, PersonSearchResponseMock);
    const { reading } = await renderPage(1);

    const ready = await readyReadingOf(reading);

    expect(ready).toEqual({
      status: { kind: 'ready', data: PersonSearchMappedMock },
      pages: { current: 1, total: undefined },
      meta: undefined,
    });
  });
});
