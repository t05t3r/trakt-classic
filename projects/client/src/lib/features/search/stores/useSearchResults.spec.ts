import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import type { SearchResultsValues } from '$lib/features/search/toResultsValues.ts';
import { ApiListsTypeSchema } from '$lib/requests/models/TitleListsType.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PopularListsMappedMock } from '$mocks/data/lists/mapped/PopularListsMappedMock.ts';
import { POPULAR_LISTS_URL } from '$mocks/data/lists/POPULAR_LISTS_URL.ts';
import { PopularListsResponseMock } from '$mocks/data/lists/response/PopularListsResponseMock.ts';
import { LIST_SEARCH_URL } from '$mocks/data/search/LIST_SEARCH_URL.ts';
import { ListSearchMappedMock } from '$mocks/data/search/mapped/ListSearchMappedMock.ts';
import { PersonSearchMappedMock } from '$mocks/data/search/mapped/PersonSearchMappedMock.ts';
import { MEDIA_HITS } from '$mocks/data/search/MEDIA_HITS.ts';
import { MEDIA_HITS_RESPONSE } from '$mocks/data/search/MEDIA_HITS_RESPONSE.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { renderWatchedChange } from '$test/beds/store/renderWatchedChange.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { filter } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  type SearchResultsReading,
  useSearchResults,
} from './useSearchResults.ts';

// The store's readings of one kind, typed as that kind.
function resultsOf<K extends SearchResultsReading['kind']>(
  values: SearchResultsValues & { kind: K },
) {
  type KindReading = Extract<SearchResultsReading, { kind: K }>;

  return pagedItemsOf(
    (props: Parameters<typeof useSearchResults>[0]) =>
      useSearchResults(props).pipe(
        filter((reading): reading is KindReading =>
          reading.kind === values.kind
        ),
      ),
    values,
  );
}

const MEDIA = { kind: 'media', type: 'media', term: 'silo', page: 1 } as const;
const PEOPLE = { kind: 'people', term: 'grant', page: 1 } as const;
const LISTS = { kind: 'lists', term: 'best', page: 1 } as const;
const POPULAR = { kind: 'lists', popular: 'all', page: 1 } as const;

const storeOf = (values: SearchResultsValues) =>
  pagedItemsOf(useSearchResults, values)({});

const mediaResults = resultsOf(MEDIA);

describe('store: useSearchResults', () => {
  it("should read the page's hits, each with its list item card", async () => {
    servePaged({ url: SEARCH_URL, body: MEDIA_HITS_RESPONSE, itemCount: 42 });
    const { reading } = await renderStore(mediaResults({}).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => row.entry)).toEqual(MEDIA_HITS);
    expect(ready.data.map((row) => row.card)).toEqual(
      MEDIA_HITS.map(toListItemCard),
    );
    expect(await readingOf(reading, 'itemCount')).toBe(42);
    expect(await readingOf(reading, 'cover')).toBe(
      toListItemCover(assertDefined(MEDIA_HITS.at(0))),
    );
  });

  it('should ask for its page of the term, 36 a page', async () => {
    const searches = recordSearches(SEARCH_URL, []);
    const { reading } = await renderStore(mediaResults({ page: 3 }).store);

    await readingOf(reading, 'entries');

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({ query: 'silo', page: '3', limit: '36' }),
    ]);
  });

  it.each(
    [
      { type: 'media', path: '/search/movie,show' },
      { type: 'shows', path: '/search/show' },
      { type: 'movies', path: '/search/movie' },
    ] as const,
  )('should search $type at $path', async ({ type, path }) => {
    const requests = await captureRequests(async () => {
      const { reading } = await renderStore(mediaResults({ type }).store);
      await readingOf(reading, 'entries');
    }, { pathIncludes: '/search/' });

    expect(requests).toEqual([`GET ${path}`]);
  });

  it('should fade and hide the watched hits with no read of its own', async () => {
    const searches = recordSearches(SEARCH_URL, MEDIA_HITS_RESPONSE);
    const { states, statuses, waitForLateRequests } = await renderWatchedChange(
      mediaResults,
      renderSettledHistory,
    );

    states.next({ watched: 'fade' });
    await waitForLateRequests();
    const faded = statuses.at(-1);
    states.next({ watched: 'hide' });
    await waitForLateRequests();

    expect(faded).toMatchObject({
      kind: 'ready',
      data: [{ isFaded: false }, { isFaded: true }],
    });
    expect(statuses.at(-1)).toMatchObject({
      kind: 'ready',
      data: [{ entry: { type: 'show' } }],
    });
    expect(searches).toHaveLength(1);
  });

  it("should read the page's people", async () => {
    servePaged({
      url: SEARCH_URL,
      body: PersonSearchResponseMock,
      itemCount: 42,
    });
    const { reading } = await renderStore(resultsOf(PEOPLE)({}).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data).toEqual(PersonSearchMappedMock);
    expect(await readingOf(reading, 'meta')).toMatchObject({ itemCount: 42 });
  });

  it("should read the page's lists", async () => {
    servePaged({
      url: LIST_SEARCH_URL,
      body: ListSearchResponseMock,
      itemCount: 42,
    });
    const { reading } = await renderStore(resultsOf(LISTS)({}).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data).toEqual(ListSearchMappedMock);
    expect(await readingOf(reading, 'meta')).toMatchObject({ itemCount: 42 });
  });

  it('should read the popular lists without a term', async () => {
    servePaged({ url: POPULAR_LISTS_URL, body: PopularListsResponseMock });
    const { reading } = await renderStore(resultsOf(POPULAR)({}).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data).toEqual(PopularListsMappedMock);
  });

  it.each([
    { name: 'people', values: PEOPLE, path: '/search/person' },
    { name: 'lists', values: LISTS, path: '/search/list' },
  ])(
    'should ask for its page of $name at $path, 36 a page',
    async ({ values, path }) => {
      const searches = recordSearches(`http://localhost${path}`, []);
      const { reading } = await renderStore(
        storeOf({ ...values, page: 3 }).store,
      );

      await nextOf(statusOf<SectionStatus<unknown>>(reading), 'empty');

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({ query: values.term, page: '3', limit: '36' }),
      ]);
    },
  );

  it.each(ApiListsTypeSchema.options)(
    'should ask for its page of the popular lists of the type %s, 36 a page',
    async (popular) => {
      const searches = recordSearches(
        POPULAR_LISTS_URL.replace(':type', popular),
        [],
      );
      const { reading } = await renderStore(
        resultsOf(POPULAR)({ popular, page: 3 }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({ page: '3', limit: '36' }),
      ]);
    },
  );

  it.each([
    { name: 'media', values: MEDIA, url: SEARCH_URL },
    { name: 'people', values: PEOPLE, url: SEARCH_URL },
    { name: 'lists', values: LISTS, url: LIST_SEARCH_URL },
    { name: 'popular lists', values: POPULAR, url: POPULAR_LISTS_URL },
  ])(
    'should replace a page of $name past the last with the last',
    async ({ values, url }) => {
      servePaged({ url, body: [], page: 5, pageCount: 2 });
      const { store, replacePage } = storeOf({ ...values, page: 5 });
      const { reading } = await renderStore(store);
      const kinds = kindsOf(statusOf<SectionStatus<unknown>>(reading));

      await vi.waitFor(() =>
        expect(replacePage).toHaveBeenCalledExactlyOnceWith(2)
      );
      expect(kinds).toEqual(['loading']);
    },
  );
});
