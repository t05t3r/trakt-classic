import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_LIKES_LISTS_URL } from '#mocks/data/movies/HERETIC_LIKES_LISTS_URL.ts';
import { HereticListsMappedMock } from '#mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';
import { HereticListsResponseMock } from '#mocks/data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { noContent } from '#mocks/noContent.ts';
import { movieListsPath } from '#test/beds/lists/movieListsPath.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { readyReadingOf } from '#test/beds/store/readyReadingOf.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { statusOf } from '#test/beds/store/statusOf.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { describe, expect, it, vi } from 'vitest';
import {
  type MediaListsReadValues,
  useMediaListsPage,
} from './useMediaListsPage.ts';

const LISTS_PATH = movieListsPath();

const usePage = () => useMediaListsPage(() => HERETIC_ADDRESS);

const renderPage = () => renderStore(usePage);

// A read runs where ListReader runs it, inside the component that reads it.
const renderRead = (values: MediaListsReadValues) =>
  renderStore(() => ({ reading: usePage().read(values) }));

describe('store: useMediaListsPage', () => {
  describe('sort', () => {
    it.each([
      { search: '', sort: 'popular' },
      { search: '?sort=likes', sort: 'likes' },
      { search: '?sort=updated', sort: 'updated' },
      { search: '?sort=likes,desc', sort: 'popular' },
      { search: '?sort=comments', sort: 'popular' },
    ])('should read $search as $sort', async ({ search, sort }) => {
      openAt(`${LISTS_PATH}${search}`);
      const page = await renderPage();

      expect(await readKnown(page.sort)).toBe(sort);
    });

    it('should put a sort in the URL and drop the page in one replace', async () => {
      openAt(`${LISTS_PATH}?page=3&lists=official`);
      const { selectSort } = await renderPage();

      await selectSort('likes');

      expectOneReplace();
      expect(lastReplace()).toBe(`${LISTS_PATH}?lists=official&sort=likes`);
    });

    it('should take the sort out of the URL at Popularity', async () => {
      openAt(`${LISTS_PATH}?sort=likes&page=2`);
      const { selectSort } = await renderPage();

      await selectSort('popular');

      expect(lastReplace()).toBe(LISTS_PATH);
    });
  });

  describe('page', () => {
    it('should read ?page=4 as page 4', async () => {
      openAt(`${LISTS_PATH}?page=4`);
      const page = await renderPage();

      expect(await readKnown(page.page)).toBe(4);
    });
  });

  describe('read', () => {
    it("should ask for the type's lists in the sort, 30 to the page", async () => {
      const searches = recordSearches(
        HERETIC_LIKES_LISTS_URL,
        HereticListsResponseMock,
      );
      const { reading } = await renderRead({
        type: 'personal',
        sort: 'likes',
        page: 2,
      });

      await nextOf(statusOf(reading), 'ready');

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({ limit: '30', page: '2' }),
      ]);
    });

    it("should read the page's lists, its pages and the type's count", async () => {
      recordSearches(
        HERETIC_LIKES_LISTS_URL,
        () =>
          pagedResponse({
            body: HereticListsResponseMock,
            page: 2,
            pageCount: 31,
            itemCount: 912,
          }),
      );
      const { reading } = await renderRead({
        type: 'personal',
        sort: 'likes',
        page: 2,
      });

      const ready = await readyReadingOf(reading);

      expect(ready).toEqual({
        status: { kind: 'ready', data: HereticListsMappedMock },
        pages: { current: 2, total: 31 },
        itemCount: 912,
      });
    });

    it('should read a type with no lists as empty', async () => {
      recordSearches(HERETIC_LIKES_LISTS_URL, []);
      const { reading } = await renderRead({
        type: 'personal',
        sort: 'likes',
        page: 1,
      });

      expect(await nextOf(statusOf(reading), 'empty')).toEqual({
        kind: 'empty',
      });
    });

    it('should read an answer with no content as an error', async () => {
      recordSearches(HERETIC_LIKES_LISTS_URL, noContent);
      const { reading } = await renderRead({
        type: 'personal',
        sort: 'likes',
        page: 1,
      });

      expect(await nextOf(statusOf(reading), 'error')).toEqual({
        kind: 'error',
        isRateLimited: false,
        retry: expect.any(Function),
      });
    });

    it('should replace a page past the last, a page count of 0, with page 1, loading until it lands', async () => {
      openAt(`${LISTS_PATH}?sort=likes&page=5`);
      recordSearches(
        HERETIC_LIKES_LISTS_URL,
        () => pagedResponse({ body: [], page: 5, pageCount: 0, itemCount: 0 }),
      );
      const { reading } = await renderRead({
        type: 'personal',
        sort: 'likes',
        page: 5,
      });
      const kinds = kindsOf(statusOf(reading));

      await vi.waitFor(() =>
        expect(lastReplace()).toBe(`${LISTS_PATH}?sort=likes`)
      );
      expect(kinds).toEqual(['loading']);
    });
  });
});
