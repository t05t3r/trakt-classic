import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { COMMENT_LANGUAGE_STORAGE_KEY } from '$mocks/data/comments/COMMENT_LANGUAGE_STORAGE_KEY.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { HERETIC_STATS_URL } from '$mocks/data/movies/HERETIC_STATS_URL.ts';
import { MATRIX_ADDRESS } from '$mocks/data/movies/MATRIX_ADDRESS.ts';
import { MATRIX_SUMMARY_URL } from '$mocks/data/movies/MATRIX_SUMMARY_URL.ts';
import { MOVIE_COMMENTS_PATH } from '$mocks/data/navigation/MOVIE_COMMENTS_PATH.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_COMMENTS_URL } from '$mocks/data/shows/SILO_COMMENTS_URL.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_COMMENTS_URL } from '$mocks/data/shows/SILO_SEASON_COMMENTS_URL.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import { waitForEnabled } from '$test/beds/buttons/waitForEnabled.ts';
import { describePicksOverForm } from '$test/beds/comments/describePicksOverForm.ts';
import { draftComment } from '$test/beds/comments/draftComment.ts';
import { postNewComment } from '$test/beds/comments/postNewComment.ts';
import { answerDialog } from '$test/beds/dialogs/answerDialog.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { expectOneSection } from '$test/beds/dom/expectOneSection.ts';
import { hideByStyle } from '$test/beds/css/hideByStyle.ts';
import { commentBodies } from '$test/beds/comments/commentBodies.ts';
import { commentShareButton } from '$test/beds/comments/commentShareButton.ts';
import { followShowAllLanguages } from '$test/beds/comments/followShowAllLanguages.ts';
import { useRemoveById } from '$test/beds/comments/useRemoveById.ts';
import { waitForCardFocus } from '$test/beds/comments/waitForCardFocus.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { pagers } from '$test/beds/pagination/pagers.ts';
import { holdCompleteSiloProgress } from '$test/beds/progress/holdCompleteSiloProgress.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { commentPage } from '$test/beds/request/commentPage.ts';
import { holdCommentDelete } from '$test/beds/request/holdCommentDelete.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { noContent } from '$test/beds/request/noContent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { expectEscapeClosesPanel } from '$test/beds/subnav/expectEscapeClosesPanel.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { toolbarSpinnerOf } from '$test/beds/subnav/toolbarSpinnerOf.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { serveCommentTotal } from '$test/beds/summary/serveCommentTotal.ts';
import { serveMatrix } from '$test/beds/summary/serveMatrix.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { holdFirstNavigation } from '$test/beds/url/holdFirstNavigation.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { controlViewport } from '$test/beds/viewport/controlViewport.ts';
import { act, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import MediaCommentsPage from './MediaCommentsPage.svelte';

const PATH = MOVIE_COMMENTS_PATH;
const NONE_IN_ENGLISH = 'No comments in English yet. Show all languages';

// Nothing is in view, so only the page itself marks a sidebar entry current.
controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const languageAndPage = (search: URLSearchParams) =>
  `${search.get('language')} ${search.get('page')}`;

const message = () =>
  document.querySelector('.trakt-empty-state')?.textContent?.trim();

const queryEntry = (name: string) => screen.queryByRole('link', { name });

const trigger = (name: string) => screen.queryByRole('button', { name });

const focused = () =>
  document.activeElement instanceof HTMLElement ? document.activeElement : null;

// The first read in full: two of 79 comments, on the first of eight pages.
const serveFirst = (url: string = HERETIC_COMMENTS_LIKES_URL) =>
  servePaged({
    url,
    body: commentPage({ page: 1, count: 2 }),
    pageCount: 8,
    itemCount: 79,
  });

const serveNone = (url: string = HERETIC_COMMENTS_LIKES_URL) =>
  servePaged({ url, body: [], pageCount: 0, itemCount: 0 });

async function renderPage(address: TitleAddress = HERETIC_ADDRESS) {
  const page = renderComponent(MediaCommentsPage, {
    props: { address },
    factory: () => ({
      waitForLateRequests: useWaitForLateRequests(),
      removeComment: useRemoveById({ title: address }),
    }),
  });
  await findBreadcrumb();

  return { ...page, ...(await page.hooks) };
}

type Rendered = Awaited<ReturnType<typeof renderPage>>;

async function pick(
  { menu, from, to }: { menu: 'Sort' | 'Language'; from: string; to: string },
) {
  await openMenuByClick(
    `${menu}: ${from}`,
    menu === 'Sort' ? 'Sort by' : menu,
  );
  await pickMenuRadio(to);
}

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
  followNavigations(PATH);
});

// What the frame shows around the cards, in the terms of the page's states.
const frameOf = ({ container }: Rendered, language = 'English') => ({
  language: trigger(`Language: ${language}`) !== null,
  sort: trigger('Sort: Popular') !== null,
  add: trigger('Add comment') !== null,
  spinner: toolbarSpinnerOf(container) !== null,
  busy: container.querySelector('[aria-busy="true"]') !== null,
  cards: commentBodies(),
  pagers: pagers().length,
  message: message(),
  showsAll: queryEntry('Show all languages') !== null,
  retry: trigger('Retry') !== null,
});

const BARE = {
  language: true,
  sort: true,
  add: true,
  spinner: false,
  busy: false,
  cards: [],
  pagers: 0,
  message: undefined,
  showsAll: false,
  retry: false,
};

describe('section: MediaCommentsPage', () => {
  it('should name its section Comments, with no heading level skipped down to the cards', async () => {
    serveFirst();
    await renderPage();
    await waitFor(() => expect(commentBodies()).toHaveLength(2));

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
    expectOneSection('Comments');
  });

  it.each([
    {
      address: HERETIC_ADDRESS,
      url: HERETIC_COMMENTS_URL,
      path: '/movies/heretic-2024',
    },
    { address: SILO_ADDRESS, url: SILO_COMMENTS_URL, path: '/shows/silo' },
    {
      address: SILO_SEASON_ADDRESS,
      url: SILO_SEASON_COMMENTS_URL,
      path: '/shows/silo/seasons/1',
    },
    {
      address: SILO_EPISODE_ADDRESS,
      url: SILO_EPISODE_COMMENTS_URL,
      path: '/shows/silo/seasons/1/episodes/1',
    },
  ])(
    "should show the $address.type's most liked English comments, ten a page, and number them in the sidebar",
    async ({ address, url, path }) => {
      const searches = recordSearches(
        `${url}/likes`,
        () =>
          pagedResponse({
            body: commentPage({ page: 1 }),
            pageCount: 8,
            itemCount: 79,
          }),
      );
      const { waitForLateRequests } = await renderPage(address);

      const entry = await screen.findByRole('link', { name: '79 Comments' });
      await waitForLateRequests();

      expect(entry).toHaveAttribute('href', `${path}/comments`);
      expect(entry).toHaveAttribute('aria-current', 'true');
      expect(commentBodies()).toHaveLength(10);
      expect(searches).toHaveLength(1);
      expect(Object.fromEntries(searches.at(0) ?? [])).toEqual(
        expect.objectContaining({ language: 'en', limit: '10', page: '1' }),
      );
    },
  );

  it('should lead the breadcrumb and the document title with Comments', async () => {
    serveFirst();
    await renderPage();

    expect(screen.getByText('Comments', { selector: '[aria-current="page"]' }))
      .toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe('Comments: Heretic (2024) · Trakt Classic')
    );
  });

  it('should read the title and its comments once each, and no stats while there are comments', async () => {
    serveFirst();
    const requests = await captureRequests(async () => {
      const { waitForLateRequests } = await renderPage();
      await screen.findByRole('link', { name: '79 Comments' });
      await waitForLateRequests();
    });

    const titleReads = requests.filter((request) =>
      /heretic-2024(\/stats|\/comments\/likes)?$/.test(request)
    );
    expect(titleReads.toSorted()).toEqual([
      'GET /movies/heretic-2024',
      'GET /movies/heretic-2024/comments/likes',
    ]);
  });

  it('should close the phone panel on an Escape from a card', async () => {
    servePaged({
      url: HERETIC_COMMENTS_LIKES_URL,
      body: [commentResponse({ id: 1, replies: 2 })],
    });
    await renderPage();

    await expectEscapeClosesPanel(
      await screen.findByRole('button', { name: '2 replies' }),
    );
  });

  describe('the sort', () => {
    it.each(
      [
        { search: '', order: 'likes', shown: 'Popular', changed: false },
        {
          search: '?sort=replies,desc',
          order: 'replies',
          shown: 'Replies',
          changed: true,
        },
        {
          search: '?sort=plays,desc',
          order: 'plays',
          shown: 'Plays',
          changed: true,
        },
        {
          search: '?sort=rating,desc',
          order: 'highest',
          shown: 'Rating',
          changed: true,
        },
        {
          search: '?sort=rating,asc',
          order: 'lowest',
          shown: 'Rating',
          changed: true,
        },
        {
          search: '?sort=added,desc',
          order: 'newest',
          shown: 'Added Date',
          changed: true,
        },
        {
          search: '?sort=added,asc',
          order: 'oldest',
          shown: 'Added Date',
          changed: true,
        },
        {
          search: '?sort=popular,asc',
          order: 'likes',
          shown: 'Popular',
          changed: false,
        },
        {
          search: '?sort=replies,asc',
          order: 'likes',
          shown: 'Popular',
          changed: false,
        },
        {
          search: '?sort=plays,asc',
          order: 'likes',
          shown: 'Popular',
          changed: false,
        },
        {
          search: '?sort=votes,desc',
          order: 'likes',
          shown: 'Popular',
          changed: false,
        },
      ] as const,
    )(
      'should read $order at "$search" and show $shown',
      async ({ search, order, shown, changed }) => {
        followNavigations(PATH, search);
        serveFirst(`${HERETIC_COMMENTS_URL}/${order}`);
        await renderPage();

        await screen.findByRole('link', { name: '79 Comments' });

        expect(commentBodies()).toHaveLength(2);
        expect(isTriggerChanged(`Sort: ${shown}`)).toBe(changed);
      },
    );

    it('should offer the five orders, Popular first', async () => {
      serveFirst();
      await renderPage();

      await openMenuByClick('Sort: Popular', 'Sort by');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Popular',
        'Replies',
        'Plays',
        'Rating',
        'Added Date',
      ]);
    });

    it.each([
      { to: 'Replies', sort: '&sort=replies,desc', order: 'replies' },
      { to: 'Plays', sort: '&sort=plays,desc', order: 'plays' },
      { to: 'Rating', sort: '&sort=rating,desc', order: 'highest' },
      { to: 'Popular', sort: '', order: 'likes' },
    ])(
      'should replace the sort with $to in one replace, dropping the page and keeping the language, read once',
      async ({ to, sort, order }) => {
        followNavigations(PATH, '?language=fr&sort=added,desc&page=2');
        serveFirst(`${HERETIC_COMMENTS_URL}/newest`);
        const searches = recordSearches(
          `${HERETIC_COMMENTS_URL}/${order}`,
          commentPage({ page: 1 }),
        );
        const { waitForLateRequests } = await renderPage();
        await screen.findByRole('link', { name: '79 Comments' });

        await pick({ menu: 'Sort', from: 'Added Date', to });
        await waitForLateRequests();

        expect(goto).toHaveBeenCalledOnce();
        expect(lastReplace()).toBe(`${PATH}?language=fr${sort}`);
        expect(searches.map(languageAndPage)).toEqual(['fr 1']);
      },
    );

    it('should reverse Rating, dropping the page', async () => {
      followNavigations(PATH, '?sort=rating,desc&page=2');
      serveFirst(`${HERETIC_COMMENTS_URL}/highest`);
      serveFirst(`${HERETIC_COMMENTS_URL}/lowest`);
      await renderPage();

      await userEvent.click(
        await screen.findByRole('button', { name: 'Sort direction' }),
      );

      expect(lastReplace()).toBe(`${PATH}?sort=rating,asc`);
    });

    it('should block the direction of an order that has one', async () => {
      serveFirst();
      await renderPage();

      await userEvent.click(
        await screen.findByRole('button', { name: /^Sort direction.+/ }),
      );
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });
  });

  describe('the Language', () => {
    it('should pick a language in one replace, dropping the page, store it and read it once, the trigger lit and still focused', async () => {
      followNavigations(PATH, '?sort=replies,desc&page=2');
      const searches = recordSearches(
        `${HERETIC_COMMENTS_URL}/replies`,
        () =>
          pagedResponse({
            body: commentPage({ page: 1 }),
            page: 2,
            pageCount: 3,
          }),
      );
      const { waitForLateRequests } = await renderPage();
      await waitForLateRequests();

      await pick({ menu: 'Language', from: 'English', to: 'German' });
      await waitForLateRequests();

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe(`${PATH}?sort=replies,desc&language=de`);
      expect(searches.map(languageAndPage)).toEqual(['en 2', 'de 1']);
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('de');
      expect(isTriggerChanged('Language: German')).toBe(true);
      expect(trigger('Language: German')).toHaveFocus();
    });

    it.each(
      [
        { search: '?language=fr&page=2', stored: 'de' },
        { search: '?page=2', stored: 'fr' },
      ] as const,
    )(
      'should read the English comments alone from $search with $stored stored',
      async ({ search, stored }) => {
        safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, stored);
        followNavigations(PATH, search);
        const searches = recordSearches(
          HERETIC_COMMENTS_LIKES_URL,
          () => pagedResponse({ body: [], page: 1, pageCount: 3 }),
        );
        const { waitForLateRequests } = await renderPage();
        await waitForLateRequests();
        expect(searches.map(languageAndPage)).toEqual(['fr 2']);

        await pick({ menu: 'Language', from: 'French', to: 'English' });
        await waitForLateRequests();

        expect(searches.map(languageAndPage)).toEqual(['fr 2', 'en 1']);
      },
    );

    it('should dot the gear of a phone once a language is picked', async () => {
      setLayout('mobile');
      serveFirst();
      await renderPage();
      expect(isGearDotted()).toBe(false);

      await goto(resolve(`${PATH}?language=fr`), { replaceState: true });

      await waitFor(() => expect(isGearDotted()).toBe(true));
    });
  });

  describe('the states', () => {
    it('should show the spinner alone, with no number, until the first read lands with its pages', async () => {
      serveFirst();
      const { release } = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
      });
      const page = await renderPage();

      expect(frameOf(page)).toEqual({ ...BARE, spinner: true, busy: true });
      expect(queryEntry('Comments')).toHaveAttribute('aria-current', 'true');

      release();
      await screen.findByRole('link', { name: '79 Comments' });

      expect(frameOf(page)).toEqual({
        ...BARE,
        cards: ['Comment 1', 'Comment 2'],
        pagers: 2,
      });
    });

    it("should show no card and no page link until the viewer's settings land", async () => {
      serveFirst();
      const { release } = holdRequest({
        method: 'get',
        url: USER_SETTINGS_URL,
      });
      const page = await renderPage();
      await screen.findByRole('link', { name: '79 Comments' });

      expect(frameOf(page)).toEqual({ ...BARE, spinner: true, busy: true });

      release();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));

      expect(pagers()).toHaveLength(2);
    });

    it.each([
      {
        change: 'the page',
        search: '?page=2',
        url: HERETIC_COMMENTS_LIKES_URL,
        shown: { sort: true, language: true },
      },
      {
        change: 'the sort',
        search: '?sort=added,desc',
        url: `${HERETIC_COMMENTS_URL}/newest`,
        shown: { sort: false, language: true },
      },
      {
        change: 'the language',
        search: '?language=fr',
        url: HERETIC_COMMENTS_LIKES_URL,
        shown: { sort: true, language: false },
      },
    ])(
      'should keep the old cards, their count and the page links while $change is read, the toolbar spinning',
      async ({ search, url, shown }) => {
        serveFirst();
        const page = await renderPage();
        await screen.findByRole('link', { name: '79 Comments' });
        const { requested, release } = holdRequest({
          method: 'get',
          url,
          answer: () =>
            pagedResponse({
              body: commentPage({ page: 2, count: 1 }),
              pageCount: 2,
              itemCount: 11,
            }),
        });

        await goto(resolve(`${PATH}${search}`), { replaceState: true });
        await requested;

        expect(queryEntry('79 Comments')).not.toBeNull();
        expect(frameOf(page)).toEqual({
          ...BARE,
          ...shown,
          spinner: true,
          busy: true,
          cards: ['Comment 1', 'Comment 2'],
          pagers: 2,
        });

        release();
        await screen.findByRole('link', { name: '11 Comments' });

        expect(frameOf(page)).toEqual({
          ...BARE,
          ...shown,
          cards: ['Comment 11'],
          pagers: 2,
        });
      },
    );

    it('should offer a retry with no number once the read fails, and hold the focus on the cards after it', async () => {
      serveFirst();
      failOnce(HERETIC_COMMENTS_LIKES_URL);
      const page = await renderPage();
      const retry = await screen.findByRole('button', { name: 'Retry' });

      expect(queryEntry('Comments')).toHaveAttribute('aria-current', 'true');
      expect(frameOf(page)).toEqual({
        ...BARE,
        retry: true,
        message: "Couldn't load this section. Retry",
      });

      await userEvent.click(retry);
      await screen.findByRole('link', { name: '79 Comments' });

      expect(page.container.querySelector('.trakt-comment-cards'))
        .toHaveFocus();
    });

    it('should say that Trakt limits the reads', async () => {
      server.use(http.get(HERETIC_COMMENTS_LIKES_URL, rateLimited()));
      await renderPage();

      expect(
        await screen.findByText(/^Trakt is rate limiting you\. Couldn't load/),
      )
        .toBeInTheDocument();
      expect(queryEntry('Comments')).toHaveAttribute('aria-current', 'true');
    });

    it.each<{
      state: string;
      search: '' | '?language=all';
      serveStats: () => void;
      frame: Partial<ReturnType<typeof frameOf>>;
    }>([
      {
        state: 'a title with comments in other languages',
        search: '',
        serveStats: () => serveCommentTotal(3),
        frame: { message: NONE_IN_ENGLISH, showsAll: true },
      },
      {
        state: 'a title with a count, All picked',
        search: '?language=all',
        serveStats: () => serveCommentTotal(3),
        frame: { message: 'No comments yet.' },
      },
      {
        state: 'a title with none at all',
        search: '',
        serveStats: () => serveCommentTotal(0),
        frame: { message: 'No comments yet.', language: false, sort: false },
      },
      {
        state: 'a title whose stats load',
        search: '',
        serveStats: () => {
          holdRequest({ method: 'get', url: HERETIC_STATS_URL });
        },
        frame: { spinner: true, busy: true },
      },
      {
        state: 'a title whose stats failed, a language picked',
        search: '',
        serveStats: () => server.use(http.get(HERETIC_STATS_URL, notFound)),
        frame: { message: NONE_IN_ENGLISH, showsAll: true },
      },
      {
        state: 'a title whose stats failed, All picked',
        search: '?language=all',
        serveStats: () => server.use(http.get(HERETIC_STATS_URL, notFound)),
        frame: { message: 'No comments yet.' },
      },
    ])(
      'should number 0 comments and frame them as $state has them',
      async ({ search, serveStats, frame }) => {
        followNavigations(PATH, search);
        serveNone();
        serveStats();
        const page = await renderPage();
        const language = search === '' ? 'English' : 'All';

        await screen.findByRole('link', { name: '0 Comments' });
        await waitFor(() =>
          expect(frameOf(page, language)).toEqual({ ...BARE, ...frame })
        );
      },
    );

    it('should leave Add comment alone in the row of a phone with no comments at all', async () => {
      setLayout('mobile');
      serveNone();
      serveCommentTotal(0);
      await renderPage();

      await screen.findByText('No comments yet.');

      expect(trigger('Options')).toBeNull();
      expect(trigger('Add comment')).toBeInTheDocument();
    });

    it('should show every language once its link is pressed, store nothing, and hold the focus on the cards', async () => {
      safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, 'en');
      serveNone();
      const { container, waitForLateRequests } = await renderPage();
      await screen.findByText(/^No comments in English yet/);
      serveFirst();

      await followShowAllLanguages(PATH);
      await screen.findByRole('link', { name: '79 Comments' });
      await waitForLateRequests();

      expect(commentBodies()).toHaveLength(2);
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('en');
      expect(container.querySelector('.trakt-comment-cards')).toHaveFocus();
    });

    it.each([
      {
        name: 'the last',
        serve: () =>
          servePaged({
            url: HERETIC_COMMENTS_LIKES_URL,
            body: [],
            page: 99,
            pageCount: 8,
            itemCount: 79,
          }),
        landing: `${PATH}?page=8`,
      },
      {
        name: 'the first when it comes with no content',
        serve: () => recordSearches(HERETIC_COMMENTS_LIKES_URL, noContent),
        landing: PATH,
      },
    ])(
      'should replace a page past the last with $name, showing no empty message',
      async ({ serve, landing }) => {
        followNavigations(PATH, '?page=99');
        holdFirstNavigation();
        serve();
        const page = await renderPage();

        await waitFor(() => expect(goto).toHaveBeenCalled());
        await page.waitForLateRequests();

        expect(lastReplace()).toBe(landing);
        expect(message()).toBeUndefined();
        expect(frameOf(page).spinner).toBe(true);
      },
    );
  });

  describe('a deleted comment', () => {
    // A title whose one comment is on the page, and whose total then reads 0.
    async function renderOnlyComment() {
      servePaged({
        url: HERETIC_COMMENTS_LIKES_URL,
        body: commentPage({ page: 1, count: 1 }),
        pageCount: 1,
        itemCount: 1,
      });
      serveCommentTotal(0);
      const page = await renderPage();
      await waitFor(() => expect(commentBodies()).toEqual(['Comment 1']));
      return page;
    }

    it('should take its card out and the number down once Trakt has accepted, asking for no comments', async () => {
      serveFirst();
      const { removeComment, waitForLateRequests } = await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      expect(queryEntry('79 Comments')).toBeInTheDocument();
      const reads = recordSearches(HERETIC_COMMENTS_LIKES_URL, []);

      await removeComment(1);

      await waitFor(() => expect(commentBodies()).toEqual(['Comment 2']));
      expect(queryEntry('78 Comments')).toBeInTheDocument();
      await waitForLateRequests();
      expect(reads).toEqual([]);
    });

    it('should keep its card and the number when the delete fails', async () => {
      serveFirst();
      holdCommentDelete(500).release();
      const { removeComment } = await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));

      expect(await removeComment(1)).toBe(false);

      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2']);
      expect(queryEntry('79 Comments')).toBeInTheDocument();
    });

    it('should go to the page before with the only card of a later page, which is gone on the way', async () => {
      followNavigations(PATH, '?page=2');
      servePaged({
        url: HERETIC_COMMENTS_LIKES_URL,
        body: commentPage({ page: 2, count: 1 }),
        page: 2,
        pageCount: 2,
        itemCount: 11,
      });
      const page = await renderPage();
      await waitFor(() => expect(commentBodies()).toEqual(['Comment 11']));
      const first = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
        answer: () =>
          pagedResponse({
            body: commentPage({ page: 1 }),
            pageCount: 1,
            itemCount: 10,
          }),
      });

      await page.removeComment(11);
      await first.requested;

      expect(lastReplace()).toBe(PATH);
      expect(commentBodies()).toEqual([]);
      expect(message()).toBeUndefined();
      expect(frameOf(page).spinner).toBe(true);

      first.release();
      await waitFor(() => expect(commentBodies()).toHaveLength(10));
      expect(queryEntry('10 Comments')).toBeInTheDocument();
    });

    it("should say that there are none after the title's only comment", async () => {
      const { removeComment } = await renderOnlyComment();

      await removeComment(1);

      await waitFor(() => expect(message()).toBe('No comments yet.'));
      expect(queryEntry('0 Comments')).toBeInTheDocument();
    });

    it.each([
      { name: 'the next card', focused: 1, next: 2 },
      { name: 'the card before after the last', focused: 2, next: 1 },
    ])('should hand its focus to $name', async ({ focused, next }) => {
      serveFirst();
      const { removeComment } = await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      commentShareButton(focused).focus();

      await removeComment(focused);

      await waitFor(() =>
        expect(document.activeElement)
          .toHaveAttribute('href', `/comments/${next}`)
      );
    });

    it('should hand the focus of the last card to Add comment', async () => {
      const { removeComment } = await renderOnlyComment();
      commentShareButton(1).focus();

      await removeComment(1);

      await waitFor(() => expect(message()).toBe('No comments yet.'));
      expect(trigger('Add comment')).toHaveFocus();
    });

    it('should leave the focus the viewer moved to another card', async () => {
      serveFirst();
      const { removeComment } = await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      commentShareButton(1).focus();
      commentShareButton(2).focus();

      await removeComment(1);

      await waitFor(() => expect(commentBodies()).toEqual(['Comment 2']));
      expect(commentShareButton(2)).toHaveFocus();
    });
  });

  describe('a new comment', () => {
    const addButton = () => screen.getByRole('button', { name: 'Add comment' });
    const firstWithNew = () => [
      commentResponse({ id: 9, variant: 'own' }),
      ...commentPage({ page: 1, count: 2 }),
    ];

    it.each(
      [
        { layout: 'desktop', before: 'Language: English', after: undefined },
        { layout: 'mobile', before: undefined, after: 'Options' },
      ] as const,
    )(
      'should open its form above the page links, from its place in the $layout toolbar',
      async ({ layout, before, after }) => {
        setLayout(layout);
        serveFirst();
        await renderPage();
        await waitFor(() => expect(commentBodies()).toHaveLength(2));
        const add = await waitForEnabled(addButton());
        if (before) {
          expect(follows(screen.getByRole('button', { name: before }), add))
            .toBe(true);
        }
        if (after) {
          expect(follows(add, screen.getByRole('button', { name: after })))
            .toBe(true);
        }

        await userEvent.click(add);

        const form = screen.getByRole('form', { name: 'Add your comment' });
        expect(add).toHaveAttribute('aria-expanded', 'true');
        expect(follows(add, form)).toBe(true);
        expect(pagers().every((pager) => follows(form, pager))).toBe(true);
      },
    );

    it('should stand first with the focus, and count in the sidebar', async () => {
      serveFirst();
      await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));

      await postNewComment(9);

      expect(commentBodies()).toEqual(['Comment 9', 'Comment 1', 'Comment 2']);
      expect(queryEntry('80 Comments')).toBeInTheDocument();
      await waitForCardFocus(9);
    });

    it.each([
      { total: 3, empty: NONE_IN_ENGLISH },
      { total: 0, empty: 'No comments yet.' },
    ])(
      'should take the place of "$empty", with the focus and the count',
      async ({ total, empty }) => {
        serveNone();
        serveCommentTotal(total);
        await renderPage();
        await waitFor(() => expect(message()).toBe(empty));

        await postNewComment(9);

        expect(commentBodies()).toEqual(['Comment 9']);
        expect(message()).toBeUndefined();
        expect(queryEntry('1 Comment')).toBeInTheDocument();
        await waitForCardFocus(9);
      },
    );

    it('should take the focus once, not again when its page is back', async () => {
      serveTwoPages({
        url: HERETIC_COMMENTS_LIKES_URL,
        first: commentPage({ page: 1, count: 2 }),
        second: [commentResponse({ id: 11 })],
      });
      const { waitForLateRequests } = await renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      await postNewComment(9);
      await waitForCardFocus(9);

      await goto(resolve(`${PATH}?page=2`));
      await waitFor(() => expect(commentBodies()).toEqual(['Comment 11']));
      serveTwoPages({
        url: HERETIC_COMMENTS_LIKES_URL,
        first: firstWithNew(),
        second: [],
      });
      act(() => focused()?.blur());
      await goto(resolve(PATH));
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      await waitForLateRequests();

      expect(commentBodies().at(0)).toBe('Comment 9');
      expect(document.body).toHaveFocus();
    });

    it('should have failed comments read again, the focus back on Add comment', async () => {
      servePaged({ url: HERETIC_COMMENTS_LIKES_URL, body: firstWithNew() });
      failOnce(HERETIC_COMMENTS_LIKES_URL);
      const { waitForLateRequests } = await renderPage();
      await screen.findByRole('button', { name: 'Retry' });

      await postNewComment(9);

      await waitFor(() =>
        expect(commentBodies()).toEqual(['Comment 9', 'Comment 1', 'Comment 2'])
      );
      await waitForLateRequests();
      expect(addButton()).toHaveFocus();
    });

    it.each(
      [
        { from: 'desktop', to: 'mobile' },
        { from: 'mobile', to: 'desktop' },
      ] as const,
    )(
      'should give the focus back to the Add comment of the $to toolbar once a form of the $from one is cancelled',
      async ({ from, to }) => {
        setLayout(from);
        serveFirst();
        await renderPage();
        const add = await waitForEnabled(addButton());
        await userEvent.click(add);

        act(() => setLayout(to));
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(add).not.toBeInTheDocument();
        await waitFor(() => expect(addButton()).toHaveFocus());
      },
    );
  });

  describe('a pick with a form open', () => {
    const PICKS = [
      {
        name: 'a language',
        choose: () => pick({ menu: 'Language', from: 'English', to: 'German' }),
        url: `${PATH}?sort=rating,desc&language=de`,
      },
      {
        name: 'an order',
        choose: () => pick({ menu: 'Sort', from: 'Rating', to: 'Plays' }),
        url: `${PATH}?sort=plays,desc`,
      },
      {
        name: "the order's direction",
        choose: () =>
          userEvent.click(
            screen.getByRole('button', { name: 'Sort direction' }),
          ),
        url: `${PATH}?sort=rating,asc`,
      },
    ];

    beforeEach(() => {
      followNavigations(PATH, '?sort=rating,desc');
      ['highest', 'lowest', 'plays'].forEach((order) =>
        servePaged({
          url: `${HERETIC_COMMENTS_URL}/${order}`,
          body: commentPage({ page: 1, count: 1 }),
          pageCount: 1,
          itemCount: 1,
        })
      );
    });

    describePicksOverForm({ picks: PICKS, render: () => renderPage() });

    it.each(
      PICKS.flatMap((picked) =>
        ['Keep writing', 'Discard', 'Escape'].map((answer) => ({
          ...picked,
          answer,
        }))
      ),
    )(
      "should end on a phone's gear after $name in its panel and $answer",
      async ({ choose, answer }) => {
        setLayout('mobile');
        hideByStyle('.toolbar-panel:not(.is-open)');
        await renderPage();
        await draftComment(
          await waitForEnabled(
            await screen.findByRole('button', { name: 'Reply' }),
          ),
        );
        const gear = screen.getByRole('button', { name: 'Options' });
        await userEvent.click(gear);

        await choose();
        if (answer === 'Escape') {
          await screen.findByRole('dialog', { name: 'Discard your changes?' });
          await userEvent.keyboard('{Escape}');
          await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        } else {
          await answerDialog('Discard your changes?', answer);
        }
        await waitNegativeClaim();

        expect(gear).toHaveAttribute('aria-expanded', 'false');
        expect(gear).toHaveFocus();
      },
    );
  });

  describe('another title under the page', () => {
    it.each([
      { read: 'read for the first time', isRead: false },
      { read: 'read before', isRead: true },
    ])(
      'should drop the old cards, count and head together for a title $read',
      async ({ isRead }) => {
        serveMatrix();
        serveFirst();
        const { rerender } = await renderPage(
          isRead ? MATRIX_ADDRESS : HERETIC_ADDRESS,
        );
        if (isRead) await rerender({ address: HERETIC_ADDRESS });
        await screen.findByRole('link', { name: '79 Comments' });
        // Another order, which no visit has read.
        await goto(resolve(`${PATH}?sort=added,desc`), { replaceState: true });
        serveFirst(`${HERETIC_COMMENTS_URL}/newest`);
        const { requested } = holdRequest({
          method: 'get',
          url: `${MATRIX_SUMMARY_URL}/comments/newest`,
        });

        await rerender({ address: MATRIX_ADDRESS });
        await requested;

        expect(screen.getByRole('heading', { level: 1 }))
          .toHaveTextContent('The Matrix');
        expect(commentBodies()).toEqual([]);
        expect(pagers()).toEqual([]);
        expect(queryEntry('Comments')).toHaveAttribute(
          'href',
          '/movies/the-matrix-1999/comments',
        );
      },
    );
  });

  describe('spoilers', () => {
    it.each([
      { name: 'a show', address: SILO_ADDRESS, url: SILO_COMMENTS_URL },
      {
        name: 'a season',
        address: SILO_SEASON_ADDRESS,
        url: SILO_SEASON_COMMENTS_URL,
      },
    ])(
      'should show them in clear on $name once its progress comes in complete',
      async ({ address, url }) => {
        const body = [commentResponse({ id: 1, variant: 'spoiler' })];
        servePaged({ url: `${url}/likes`, body });
        const progress = holdCompleteSiloProgress();
        await renderPage(address);

        expect(
          await screen.findByRole('button', { name: 'Reveal Spoilers' }),
        ).toBeInTheDocument();

        progress.release();

        await waitFor(() => expect(trigger('Reveal Spoilers')).toBeNull());
        expect(screen.getByRole('article')).toBeInTheDocument();
      },
    );
  });
});
