import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { MEDIA_COMMENTS_KEY } from '#lib/requests/queries/comments/MEDIA_COMMENTS_KEY.ts';
import { COMMENTS_URL } from '#mocks/data/comments/COMMENTS_URL.ts';
import { answerNewComment } from '#test/beds/comments/answerNewComment.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { safeLocalStorage } from '#lib/utils/storage/safeLocalStorage.ts';
import { COMMENT_DRAFT } from '#mocks/data/comments/COMMENT_DRAFT.ts';
import { COMMENT_LANGUAGE_STORAGE_KEY } from '#mocks/data/comments/COMMENT_LANGUAGE_STORAGE_KEY.ts';
import { REPLIED_COMMENT_ID } from '#mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '#mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { SILO_ADDRESS } from '#mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_SEASON_ADDRESS } from '#mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { COMPLETE_PROGRESS } from '#mocks/data/comments/COMPLETE_PROGRESS.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_ACTIONS_TARGET } from '#mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { SILO_SEASON_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_SEASON_ACTIONS_TARGET.ts';
import { MOVIE_PATH } from '#mocks/data/navigation/MOVIE_PATH.ts';
import { SILO_COMMENTS_URL } from '#mocks/data/shows/SILO_COMMENTS_URL.ts';
import { SILO_EPISODE_COMMENTS_URL } from '#mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { SILO_EPISODE_ADDRESS } from '#mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_SEASON_COMMENTS_URL } from '#mocks/data/shows/SILO_SEASON_COMMENTS_URL.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '#mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { HERETIC_COMMENTS_URL } from '#mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { USER_SETTINGS_URL } from '#mocks/data/users/USER_SETTINGS_URL.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { HideCommentSpoilersUserSettingsResponseMock } from '#mocks/data/users/response/HideCommentSpoilersUserSettingsResponseMock.ts';
import { serveUserSettings } from '#test/beds/auth/serveUserSettings.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { server } from '#mocks/server.ts';
import { useRemoveById } from '#test/beds/comments/useRemoveById.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { observeMutations } from '#test/beds/dom/observeMutations.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '#test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '#test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { isTriggerChanged } from '#test/beds/subnav/isTriggerChanged.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { commentCard } from '#test/beds/comments/commentCard.ts';
import { describePicksOverForm } from '#test/beds/comments/describePicksOverForm.ts';
import { draftComment } from '#test/beds/comments/draftComment.ts';
import { postNewComment } from '#test/beds/comments/postNewComment.ts';
import { commentBodies } from '#test/beds/comments/commentBodies.ts';
import { followShowAllLanguages } from '#test/beds/comments/followShowAllLanguages.ts';
import { waitForCardFocus } from '#test/beds/comments/waitForCardFocus.ts';
import { sendComment } from '#test/beds/comments/sendComment.ts';
import { commentResponse } from '#test/beds/request/commentResponse.ts';
import { commentResponses } from '#test/beds/request/commentResponses.ts';
import { commentPage } from '#test/beds/request/commentPage.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { holdCommentDelete } from '#test/beds/request/holdCommentDelete.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { serveMoviePlays } from '#test/beds/media-actions/serveMoviePlays.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CommentsBlock from './CommentsBlock.svelte';
import type { CommentsBlockProps } from './CommentsBlockProps.ts';

const NEWEST_URL = `${HERETIC_COMMENTS_URL}/newest`;

const READY: SectionStatus<number> = { kind: 'ready', data: 233 };

const MOVIE: CommentsBlockProps = {
  status: READY,
  target: HERETIC_ADDRESS,
  media: HERETIC_ACTIONS_TARGET,
};

const NONE: CommentsBlockProps = { ...MOVIE, status: { kind: 'empty' } };

const SHOW: CommentsBlockProps = {
  status: READY,
  target: SILO_ADDRESS,
  media: SILO_ACTIONS_TARGET,
};

const SEASON: CommentsBlockProps = {
  status: READY,
  target: SILO_SEASON_ADDRESS,
  media: SILO_SEASON_ACTIONS_TARGET,
};

// A spoiler body sits in a reveal, inert while concealed.
function spoilerState(card: HTMLElement) {
  const content = card.querySelector('.comment-body .spoiler-content');
  if (!content) return 'plain';
  return content.hasAttribute('inert') ? 'concealed' : 'revealed';
}

async function statesOf(count: number) {
  const cards = await screen.findAllByRole('article');
  expect(cards).toHaveLength(count);
  return cards.map(spoilerState);
}

// Answers a language with its own comments, and with none when it has no page here.
function serveLanguages(
  url: string,
  pages: Readonly<Record<string, number>>,
) {
  const searches: URLSearchParams[] = [];
  server.use(
    http.get(url, ({ request }) => {
      const search = new URL(request.url).searchParams;
      searches.push(search);
      const page = pages[search.get('language') ?? 'all'];
      return HttpResponse.json(page === undefined ? [] : commentPage({ page }));
    }),
  );
  return searches;
}

const serveLikes = () =>
  recordSearches(HERETIC_COMMENTS_LIKES_URL, commentPage({ page: 1 }));

function renderBlock(props: CommentsBlockProps = MOVIE) {
  const block = renderComponent(CommentsBlock, {
    props,
    factory: () => ({
      waitForLateRequests: useWaitForLateRequests(),
      removeComment: useRemoveById({ title: props.target }),
      ...useInvalidator(),
    }),
  });

  return {
    ...block,
    waitForLateRequests: async () => (await block.hooks).waitForLateRequests(),
    removeComment: async (id: number) => (await block.hooks).removeComment(id),
    readAgain: async () => (await block.hooks).readAgain(MEDIA_COMMENTS_KEY),
  };
}

const heading = () =>
  screen.getByRole('heading', { level: 2, name: 'Comments' });

const region = () => screen.getByRole('region', { name: 'Comments' });

const trigger = (name: string) => screen.getByRole('button', { name });

const cardsBox = () => region().querySelector('.trakt-comment-cards');

const messageBox = () =>
  region().querySelector('.trakt-empty-state')?.textContent?.trim();

const bodies = (scope: HTMLElement = region()) => commentBodies(scope);

async function pick(menu: 'Filter' | 'Language', from: string, to: string) {
  await openMenuByClick(`${menu}: ${from}`, menu);
  await pickMenuRadio(to);
}

function ids(from: number, to: number) {
  return Array.from(
    { length: to - from + 1 },
    (_, index) => `Comment ${from + index}`,
  );
}

async function shown(count: number) {
  await waitFor(() => expect(bodies()).toHaveLength(count));
  return bodies();
}

describe('component: CommentsBlock', () => {
  beforeEach(() => stubClientRects());

  describe('the count', () => {
    it('should spin after the title while the count loads', () => {
      openAt(MOVIE_PATH);
      const { container } = renderBlock({ ...MOVIE, status: LOADING_STATUS });

      expect(pendingSpinnerOf(heading())).not.toBeNull();
      expect(container.querySelector('.trakt-empty-state')).toBeNull();
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('should offer a retry when the count fails to load', async () => {
      openAt(MOVIE_PATH);
      const retry = vi.fn();
      renderBlock({ ...MOVIE, status: { kind: 'error', retry } });

      expect(heading()).toBeVisible();
      expect(pendingSpinnerOf(heading())).toBeNull();
      expect(screen.getByText("Couldn't load this section.")).toBeVisible();
      expect(screen.queryByRole('button', { name: /^Filter|^Language/ }))
        .toBeNull();
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

      expect(retry).toHaveBeenCalledOnce();
    });

    it('should show the empty state under Add comment alone when there are no comments, and read none', async () => {
      openAt(MOVIE_PATH);
      const requests = await captureRequests(async () => {
        const { waitForLateRequests } = renderBlock(NONE);
        await waitForLateRequests();
      }, { pathIncludes: '/comments' });

      expect(heading()).toBeVisible();
      expect(pendingSpinnerOf(heading())).toBeNull();
      expect(screen.getByText('No comments yet.')).toBeVisible();
      expect(screen.getAllByRole('button')).toEqual([
        trigger('Add comment'),
      ]);
      expect(screen.queryByRole('link')).toBeNull();
      expect(requests).toEqual([]);
    });

    it('should hand the focus of a menu that leaves with the count to Add comment', async () => {
      openAt(MOVIE_PATH);
      const { rerender } = renderBlock();
      trigger('Language: English').focus();

      await rerender(NONE);

      expect(trigger('Add comment')).toHaveFocus();
    });

    it('should read the comments once a late count lands', async () => {
      openAt(MOVIE_PATH);
      serveLikes();
      const { rerender } = renderBlock({ ...MOVIE, status: LOADING_STATUS });

      await rerender(MOVIE);

      expect(await shown(3)).toEqual(ids(1, 3));
      expect(pendingSpinnerOf(heading())).toBeNull();
    });
  });

  describe('the cards', () => {
    it('should open on Popular in English with the first three of the ten it reads', async () => {
      openAt(MOVIE_PATH);
      const likes = serveLikes();
      const newest = recordSearches(NEWEST_URL, commentPage({ page: 3 }));
      const { waitForLateRequests } = renderBlock();

      expect(await shown(3)).toEqual(ids(1, 3));
      await waitForLateRequests();

      expect(within(region()).getAllByRole('article')).toHaveLength(3);
      expect(trigger('Filter: Popular')).toBeVisible();
      expect(trigger('Language: English')).toBeVisible();
      expect(isTriggerChanged('Filter: Popular')).toBe(false);
      expect(isTriggerChanged('Language: English')).toBe(false);
      expect(likes.map((search) => Object.fromEntries(search))).toEqual([{
        extended: 'images,reactions',
        language: 'en',
        limit: '10',
        page: '1',
      }]);
      expect(newest).toEqual([]);
      expect(screen.queryByRole('tab')).toBeNull();
      expect(screen.queryByRole('button', { name: 'more' })).toBeNull();
    });

    it('should show the one card a short page holds', async () => {
      openAt(MOVIE_PATH);
      recordSearches(
        HERETIC_COMMENTS_LIKES_URL,
        commentPage({ page: 1, count: 1 }),
      );
      renderBlock();

      expect(await shown(1)).toEqual(ids(1, 1));
    });

    it('should spin beside the title of a busy block while the comments load, the menus in place', async () => {
      openAt(MOVIE_PATH);
      const likes = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
      });
      renderBlock();
      await likes.requested;

      const spinner = pendingSpinnerOf(heading());
      const inCards = cardsBox()?.textContent?.trim();
      const cardsSpinner = cardsBox()?.querySelector('svg');
      const frame = cardsBox()?.firstElementChild;
      const filter = trigger('Filter: Popular');
      const language = trigger('Language: English');
      expect(region()).toHaveAttribute('aria-busy', 'true');
      expect(frame).toHaveAttribute('aria-busy', 'true');
      likes.release();

      expect(spinner).not.toBeNull();
      expect(inCards).toBe('');
      expect(cardsSpinner).toBeNull();
      expect(await screen.findAllByRole('article')).not.toHaveLength(0);
      expect(region()).toHaveAttribute('aria-busy', 'false');
      expect(frame).toHaveAttribute('aria-busy', 'false');
      expect(pendingSpinnerOf(region())).toBeNull();
      expect(trigger('Filter: Popular')).toBe(filter);
      expect(trigger('Language: English')).toBe(language);
    });

    it("should keep the title's spinner until the viewer's settings land", async () => {
      openAt(MOVIE_PATH);
      const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
      const searches = recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 1 }),
      ]);
      renderBlock();
      await settings.requested;
      await waitFor(() => expect(searches).toHaveLength(1));
      await waitNegativeClaim();

      const spinner = pendingSpinnerOf(heading());
      const cards = screen.queryAllByRole('article');
      settings.release();

      expect(spinner).not.toBeNull();
      expect(cards).toHaveLength(0);
      expect(await screen.findAllByRole('article')).toHaveLength(1);
      expect(pendingSpinnerOf(heading())).toBeNull();
    });

    it("should offer a retry under working menus when the comments fail, and hold the focus on the cards' box", async () => {
      openAt(MOVIE_PATH);
      server.use(http.get(HERETIC_COMMENTS_LIKES_URL, notFound));
      renderBlock();
      const retry = await within(region()).findByRole('button', {
        name: 'Retry',
      });
      const message = messageBox();
      const menus = [
        trigger('Filter: Popular'),
        trigger('Language: English'),
      ];
      const spinner = pendingSpinnerOf(region());
      serveLikes();

      retry.focus();
      await userEvent.keyboard('{Enter}');

      expect(message).toBe("Couldn't load this section. Retry");
      menus.forEach((menu) => expect(menu).toBeEnabled());
      expect(spinner).toBeNull();
      expect(await shown(3)).toEqual(ids(1, 3));
      expect(cardsBox()).toHaveFocus();
    });

    it.each([
      { path: MOVIE_PATH, sort: 'likes' },
      { path: `${MOVIE_PATH}?comments=recent`, sort: 'newest' },
    ])(
      "should describe the retry of $sort by the block's title",
      async ({ path, sort }) => {
        openAt(path);
        server.use(http.get(`${HERETIC_COMMENTS_URL}/${sort}`, notFound));
        renderBlock();

        const retry = await within(region()).findByRole('button', {
          name: 'Retry',
        });

        expect(retry).toHaveAccessibleDescription('Comments');
      },
    );
  });

  describe('the Filter menu', () => {
    it('should list Popular and Recent, Popular checked', async () => {
      openAt(MOVIE_PATH);
      renderBlock();

      const menu = await openMenuByClick('Filter: Popular', 'Filter');

      expect(readMenuRows('menuitemradio', menu)).toEqual([
        'Popular',
        'Recent',
      ]);
      expect(readCheckedMenuRow(menu)).toBe('Popular');
    });

    it('should switch to Recent with a replace and show its own first three, the trigger lit and still focused', async () => {
      followNavigations(MOVIE_PATH);
      serveLikes();
      recordSearches(NEWEST_URL, commentPage({ page: 3 }));
      renderBlock();
      await shown(3);
      const before = trigger('Filter: Popular');

      await pick('Filter', 'Popular', 'Recent');

      await waitFor(() => expect(bodies()).toEqual(ids(21, 23)));
      expectOneReplace();
      expect(lastReplace()).toBe(`${MOVIE_PATH}?comments=recent`);
      expect(isTriggerChanged('Filter: Recent')).toBe(true);
      expect(trigger('Filter: Recent')).toBe(before);
      await waitFor(() => expect(before).toHaveFocus());
    });

    it('should drop the old cards and spin beside the title while a pick is read', async () => {
      followNavigations(MOVIE_PATH);
      serveLikes();
      const newest = holdRequest({
        method: 'get',
        url: NEWEST_URL,
        answer: () => HttpResponse.json(commentPage({ page: 3 })),
      });
      renderBlock();
      await shown(3);

      await pick('Filter', 'Popular', 'Recent');
      await newest.requested;

      const cards = screen.queryAllByRole('article');
      const spinner = pendingSpinnerOf(heading());
      const lit = isTriggerChanged('Filter: Recent');
      newest.release();

      expect(cards).toHaveLength(0);
      expect(spinner).not.toBeNull();
      expect(lit).toBe(true);
      expect(await shown(3)).toEqual(ids(21, 23));
      expect(pendingSpinnerOf(heading())).toBeNull();
    });

    it('should show a pick read before at once, with no spinner and no request', async () => {
      followNavigations(MOVIE_PATH);
      serveLikes();
      recordSearches(NEWEST_URL, commentPage({ page: 3 }));
      const { waitForLateRequests } = renderBlock();
      await shown(3);
      await pick('Filter', 'Popular', 'Recent');
      await waitFor(() => expect(bodies()).toEqual(ids(21, 23)));
      // Held, since the observer still runs as the block unmounts.
      const block = region();
      const seen = new Set<string>();
      observeMutations(() => {
        seen.add(pendingSpinnerOf(block) ? 'spinner' : bodies(block).join());
      });

      const requests = await captureRequests(async () => {
        await pick('Filter', 'Recent', 'Popular');
        await waitFor(() => expect(bodies()).toEqual(ids(1, 3)));
        await waitForLateRequests();
      }, { pathIncludes: '/comments' });

      expect([...seen]).toEqual([ids(21, 23).join(), ids(1, 3).join()]);
      expect(requests).toEqual([]);
      expect(lastReplace()).toBe(MOVIE_PATH);
    });
  });

  describe('the Language menu', () => {
    it('should list All, then the twelve languages, English checked', async () => {
      openAt(MOVIE_PATH);
      renderBlock();

      const menu = await openMenuByClick('Language: English', 'Language');

      expect(readMenuRows('menuitemradio', menu)).toEqual([
        'All',
        'Arabic',
        'Chinese',
        'English',
        'French',
        'German',
        'Indonesian',
        'Italian',
        'Japanese',
        'Polish',
        'Portuguese',
        'Spanish',
        'Turkish',
      ]);
      expect(readCheckedMenuRow(menu)).toBe('English');
    });

    it('should read the picked language, with a replace and a stored pick, the trigger lit and still focused', async () => {
      followNavigations(MOVIE_PATH);
      const searches = serveLanguages(HERETIC_COMMENTS_LIKES_URL, {
        en: 1,
        fr: 2,
      });
      renderBlock();
      await shown(3);
      const before = trigger('Language: English');

      await pick('Language', 'English', 'French');

      await waitFor(() => expect(bodies()).toEqual(ids(11, 13)));
      expectOneReplace();
      expect(lastReplace()).toBe(`${MOVIE_PATH}?language=fr`);
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('fr');
      expect(searches.map((search) => search.get('language')))
        .toEqual(['en', 'fr']);
      expect(isTriggerChanged('Language: French')).toBe(true);
      expect(trigger('Language: French')).toBe(before);
      await waitFor(() => expect(before).toHaveFocus());
    });

    it('should keep the picked Filter through a pick of a language', async () => {
      followNavigations(MOVIE_PATH, '?comments=recent');
      const searches = serveLanguages(NEWEST_URL, { en: 1, all: 2 });
      renderBlock();
      await shown(3);

      await pick('Language', 'English', 'All');

      await waitFor(() => expect(bodies()).toEqual(ids(11, 13)));
      expect(lastReplace())
        .toBe(`${MOVIE_PATH}?comments=recent&language=all`);
      expect(searches.map((search) => search.get('language')))
        .toEqual(['en', null]);
    });

    it('should open on the stored pick, its trigger lit', async () => {
      safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, 'fr');
      openAt(MOVIE_PATH);
      const searches = serveLanguages(HERETIC_COMMENTS_LIKES_URL, { fr: 2 });
      renderBlock();

      expect(await shown(3)).toEqual(ids(11, 13));
      expect(isTriggerChanged('Language: French')).toBe(true);
      expect(searches.map((search) => search.get('language'))).toEqual(['fr']);
    });

    it('should show a pick of English over another stored one in the menu and in the cards', async () => {
      safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, 'fr');
      followNavigations(MOVIE_PATH);
      serveLanguages(HERETIC_COMMENTS_LIKES_URL, { en: 1, fr: 2 });
      renderBlock();
      expect(await shown(3)).toEqual(ids(11, 13));

      await pick('Language', 'French', 'English');

      await waitFor(() => expect(bodies()).toEqual(ids(1, 3)));
      expect(isTriggerChanged('Language: English')).toBe(false);
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('en');
    });
  });

  describe('no comments in a language', () => {
    it('should say so under the menus and offer every language', async () => {
      openAt(MOVIE_PATH);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
      renderBlock();

      const link = await screen.findByRole('link', {
        name: 'Show all languages',
      });

      expect(messageBox())
        .toBe('No comments in English yet. Show all languages');
      expect(link).toHaveAttribute('href', `${MOVIE_PATH}?language=all`);
      expect(trigger('Filter: Popular')).toBeVisible();
      expect(trigger('Language: English')).toBeVisible();
      expect(screen.queryByRole('article')).toBeNull();
      expect(screen.queryByRole('button', { name: 'more' })).toBeNull();
      expect(pendingSpinnerOf(region())).toBeNull();
    });

    it("should show every language once its link is pressed, store nothing, and hold the focus on the cards' box", async () => {
      safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, 'fr');
      followNavigations(MOVIE_PATH);
      const searches = serveLanguages(HERETIC_COMMENTS_LIKES_URL, { all: 2 });
      renderBlock();

      await followShowAllLanguages(MOVIE_PATH);

      expect(await shown(3)).toEqual(ids(11, 13));
      expect(isTriggerChanged('Language: All')).toBe(true);
      expect(searches.map((search) => search.get('language')))
        .toEqual(['fr', null]);
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('fr');
      expect(cardsBox()).toHaveFocus();
    });

    it('should offer no link when every language comes back empty', async () => {
      openAt(`${MOVIE_PATH}?language=all`);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
      renderBlock();

      expect(await within(region()).findByText('No comments yet.'))
        .toBeVisible();
      expect(messageBox()).toBe('No comments yet.');
      expect(screen.queryByRole('link')).toBeNull();
      expect(trigger('Language: All')).toBeVisible();
    });
  });

  it("should expand a comment's replies under its card", async () => {
    openAt(MOVIE_PATH);
    recordSearches(HERETIC_COMMENTS_LIKES_URL, [
      commentResponse({ id: REPLIED_COMMENT_ID, replies: 2 }),
    ]);
    recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2, 3));
    renderBlock();

    await userEvent.click(
      await screen.findByRole('button', { name: '2 replies' }),
    );

    expect(await shown(3)).toEqual(ids(1, 3));
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
  });

  it.each(
    [
      {
        name: "a show's aired episodes",
        props: SHOW,
        url: SILO_COMMENTS_URL,
        stat: '5% Watched',
      },
      {
        name: "a season's aired episodes",
        props: SEASON,
        url: SILO_SEASON_COMMENTS_URL,
        stat: '10% Watched',
      },
      {
        name: 'its plays',
        props: MOVIE,
        url: HERETIC_COMMENTS_URL,
        stat: '1 play',
      },
    ] satisfies ReadonlyArray<
      { name: string; props: CommentsBlockProps; url: string; stat: string }
    >,
  )('should read the watched stat over $name', async ({ props, url, stat }) => {
    openAt(MOVIE_PATH);
    recordSearches(`${url}/likes`, [commentResponse({ id: 1 })]);
    renderBlock(props);

    const card = await screen.findByRole('article');

    expect(card.querySelector('.trakt-comment-tags')).toHaveTextContent(stat);
  });

  it("should follow the show's aired episodes once a refetch counts more", async () => {
    openAt(MOVIE_PATH);
    recordSearches(`${SILO_COMMENTS_URL}/likes`, [commentResponse({ id: 1 })]);
    const { rerender } = renderBlock(SHOW);
    const card = await screen.findByRole('article');
    const tags = card.querySelector('.trakt-comment-tags');
    expect(tags).toHaveTextContent('5% Watched');

    await rerender({
      ...SHOW,
      media: { ...SILO_ACTIONS_TARGET, episode: { count: 100 } },
    });

    expect(tags).toHaveTextContent('1% Watched');
  });

  describe('spoiler auto-reveal', () => {
    it.each(
      [
        { name: 'a watched movie', props: MOVIE, url: HERETIC_COMMENTS_URL },
        {
          name: 'a watched episode',
          props: {
            status: READY,
            target: SILO_EPISODE_ADDRESS,
            media: SILO_EPISODE_ACTIONS_TARGET,
          },
          url: SILO_EPISODE_COMMENTS_URL,
        },
        {
          name: 'a complete show',
          props: { ...SHOW, progress: COMPLETE_PROGRESS },
          url: SILO_COMMENTS_URL,
        },
        {
          name: 'a complete season',
          props: { ...SEASON, progress: COMPLETE_PROGRESS },
          url: SILO_SEASON_COMMENTS_URL,
        },
      ] satisfies ReadonlyArray<
        { name: string; props: CommentsBlockProps; url: string }
      >,
    )('should reveal a spoiler on $name', async ({ props, url }) => {
      openAt(MOVIE_PATH);
      recordSearches(`${url}/likes`, [
        commentResponse({ id: 1, variant: 'spoiler' }),
      ]);
      renderBlock(props);

      await waitFor(async () =>
        expect(await statesOf(1)).toEqual(['revealed'])
      );
    });

    it.each(
      [
        {
          name: 'an incomplete progress',
          progress: { kind: 'ready', data: { completed: 11, total: 17 } },
        },
        { name: 'an empty progress', progress: { kind: 'empty' } },
        {
          name: 'a failed progress',
          progress: FAILED_STATUS,
        },
        { name: 'no progress', progress: undefined },
      ] satisfies ReadonlyArray<
        { name: string; progress: CommentsBlockProps['progress'] }
      >,
    )(
      'should keep a spoiler concealed on a show with $name',
      async ({ progress }) => {
        openAt(MOVIE_PATH);
        recordSearches(`${SILO_COMMENTS_URL}/likes`, [
          commentResponse({ id: 1, variant: 'spoiler' }),
        ]);
        const { waitForLateRequests } = renderBlock({ ...SHOW, progress });

        await screen.findByRole('article');
        await waitForLateRequests();

        expect(await statesOf(1)).toEqual(['concealed']);
      },
    );

    it('should reveal once a late progress comes in complete, leaving the focus where it was', async () => {
      openAt(MOVIE_PATH);
      recordSearches(`${SILO_COMMENTS_URL}/likes`, [
        commentResponse({ id: 1, variant: 'spoiler' }),
      ]);
      const { rerender } = renderBlock({
        ...SHOW,
        progress: LOADING_STATUS,
      });
      expect(await statesOf(1)).toEqual(['concealed']);
      const filter = trigger('Filter: Popular');
      filter.focus();

      await rerender({ ...SHOW, progress: COMPLETE_PROGRESS });

      expect(await statesOf(1)).toEqual(['revealed']);
      expect(filter).toHaveFocus();
    });

    it('should treat every comment as a spoiler when the viewer hides comment spoilers', async () => {
      openAt(MOVIE_PATH);
      serveUserSettings(HideCommentSpoilersUserSettingsResponseMock);
      serveMoviePlays([]);
      const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 1 }),
        commentResponse({ id: 2, variant: 'spoiler' }),
      ]);
      const { userLoaded, waitForLateRequests } = renderBlock();
      await userLoaded;
      await history.requested;
      history.release();

      await screen.findAllByRole('article');
      await waitForLateRequests();

      expect(await statesOf(2)).toEqual(['concealed', 'concealed']);
    });

    it('should reveal every comment on a watched Target, hidden comment spoilers or not', async () => {
      openAt(MOVIE_PATH);
      serveUserSettings(HideCommentSpoilersUserSettingsResponseMock);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 1 }),
        commentResponse({ id: 2, variant: 'spoiler' }),
      ]);
      const { userLoaded } = renderBlock();
      await userLoaded;

      await waitFor(async () =>
        expect(await statesOf(2)).toEqual(['revealed', 'revealed'])
      );
    });

    it('should treat a reply as a spoiler when the viewer hides comment spoilers', async () => {
      openAt(MOVIE_PATH);
      serveUserSettings(HideCommentSpoilersUserSettingsResponseMock);
      serveMoviePlays([]);
      const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: REPLIED_COMMENT_ID, replies: 1 }),
      ]);
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [
        commentResponse({ id: 2 }),
      ]);
      const { userLoaded, waitForLateRequests } = renderBlock();
      await userLoaded;
      await history.requested;
      history.release();

      await userEvent.click(
        await screen.findByRole('button', { name: '1 reply' }),
      );
      await waitFor(() =>
        expect(screen.getAllByRole('article')).toHaveLength(2)
      );
      await waitForLateRequests();

      expect(await statesOf(2)).toEqual(['concealed', 'concealed']);
    });

    it('should reveal a spoiler reply on a watched Target', async () => {
      openAt(MOVIE_PATH);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: REPLIED_COMMENT_ID, replies: 1 }),
      ]);
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [
        commentResponse({ id: 2, variant: 'spoiler' }),
      ]);
      renderBlock();

      await userEvent.click(
        await screen.findByRole('button', { name: '1 reply' }),
      );

      await waitFor(async () =>
        expect(await statesOf(2)).toEqual(['plain', 'revealed'])
      );
    });
  });

  describe('a deleted comment', () => {
    const serveComments = (count: number) =>
      recordSearches(
        HERETIC_COMMENTS_LIKES_URL,
        commentPage({ page: 1, count }),
      );

    it('should give its place to the next of the ten that were read', async () => {
      serveComments(10);
      const { removeComment } = renderBlock();
      await waitFor(() => expect(bodies()).toHaveLength(3));

      await removeComment(2);

      await waitFor(() =>
        expect(bodies()).toEqual(['Comment 1', 'Comment 3', 'Comment 4'])
      );
    });

    it('should stay when its delete fails', async () => {
      serveComments(3);
      holdCommentDelete(500).release();
      const { removeComment } = renderBlock();
      await waitFor(() => expect(bodies()).toHaveLength(3));

      expect(await removeComment(2)).toBe(false);

      expect(bodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3']);
    });

    it.each([
      { name: 'the next card', own: 2, next: 'Comment 3' },
      { name: 'the one before, as the last', own: 3, next: 'Comment 2' },
    ])(
      'should hand the focus of its bin to $name',
      async ({ own, next }) => {
        recordSearches(
          HERETIC_COMMENTS_LIKES_URL,
          [1, 2, 3].map((id) =>
            commentResponse({ id, variant: id === own ? 'own' : undefined })
          ),
        );
        renderBlock();
        await userEvent.click(
          await screen.findByRole('button', { name: 'Delete' }),
        );
        await answerDialog('Delete your comment?', 'Delete');

        await waitFor(() => expect(bodies()).toHaveLength(2));

        expect(document.activeElement?.closest('article'))
          .toHaveTextContent(next);
      },
    );

    it("should hand the focus of the replies toggle to the toggle's own card once the last reply is gone", async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: REPLIED_COMMENT_ID, replies: 1 }),
        commentResponse({ id: 4 }),
      ]);
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [
        commentResponse({ id: 2, variant: 'own' }),
      ]);
      const { requested, release } = holdCommentDelete();
      renderBlock();
      const toggle = await screen.findByRole('button', { name: '1 reply' });
      await userEvent.click(toggle);
      await userEvent.click(
        await screen.findByRole('button', { name: 'Delete' }),
      );
      await answerDialog('Delete your comment?', 'Delete');
      await requested;
      toggle.focus();

      release();

      await waitFor(() => expect(toggle).not.toBeInTheDocument());
      expect(document.activeElement).toHaveAttribute(
        'href',
        `/comments/${REPLIED_COMMENT_ID}`,
      );
    });

    it('should leave the empty state behind as the only one, and the focus on Add comment', async () => {
      serveComments(1);
      const { removeComment, rerender } = renderBlock();
      await waitFor(() => expect(bodies()).toEqual(['Comment 1']));
      screen.getByRole('button', { name: 'Share' }).focus();

      await removeComment(1);

      await waitFor(() =>
        expect(messageBox()).toMatch(/^No comments in English yet\./)
      );
      expect(trigger('Add comment')).toHaveFocus();

      await rerender(NONE);

      expect(messageBox()).toBe('No comments yet.');
      expect(trigger('Add comment')).toHaveFocus();
    });
  });

  describe('a new comment', () => {
    it('should open its form between the row of triggers and the cards, and close it on a second press', async () => {
      openAt(MOVIE_PATH);
      serveLikes();
      renderBlock();
      await shown(3);
      const add = await waitForEnabled(trigger('Add comment'));
      expect(follows(trigger('Language: English'), add)).toBe(true);
      expect(add).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(add);

      const form = screen.getByRole('form', { name: 'Add your comment' });
      expect(add).toHaveAttribute('aria-expanded', 'true');
      expect(follows(add, form)).toBe(true);
      expect(follows(form, commentCard(1))).toBe(true);

      await userEvent.click(add);

      expect(form).not.toBeInTheDocument();
      expect(add).toHaveAttribute('aria-expanded', 'false');
    });

    it("should have no form until the viewer's settings land", async () => {
      openAt(MOVIE_PATH);
      const { release } = holdRequest({
        method: 'get',
        url: USER_SETTINGS_URL,
      });
      renderBlock(NONE);
      const add = trigger('Add comment');
      expect(add).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(add);
      expect(screen.queryByRole('form')).toBeNull();

      release();

      await userEvent.click(await waitForEnabled(add));
      expect(screen.getByRole('form')).toBeVisible();
    });

    it('should stand first on its own title, with the focus', async () => {
      openAt(MOVIE_PATH);
      serveLikes();
      renderBlock();
      await shown(3);

      const sent = await postNewComment(9);

      expect(sent).toEqual([
        expect.objectContaining({
          movie: { ids: { trakt: HERETIC_ACTIONS_TARGET.id } },
        }),
      ]);
      expect(bodies()).toEqual([
        'Comment 9',
        'Comment 1',
        'Comment 2',
        'Comment 3',
      ]);
      await waitForCardFocus(9);
    });

    it('should stand over the three until a newer read gives three again', async () => {
      openAt(MOVIE_PATH);
      serveLikes();
      const { readAgain, waitForLateRequests } = renderBlock();
      await shown(3);
      await postNewComment(9);
      expect(bodies()).toHaveLength(4);

      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 9, variant: 'own' }),
        ...commentPage({ page: 1 }),
      ]);
      await readAgain();
      await waitForLateRequests();

      expect(bodies()).toEqual(['Comment 9', 'Comment 1', 'Comment 2']);
    });

    it.each([
      { name: 'the third card', id: REPLIED_COMMENT_ID },
      { name: "a reply in the third card's thread", id: 2 },
    ])('should keep a draft on $name as it lands', async ({ id }) => {
      openAt(MOVIE_PATH);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 5 }),
        commentResponse({ id: 6 }),
        commentResponse({ id: REPLIED_COMMENT_ID, replies: 1 }),
        commentResponse({ id: 7 }),
      ]);
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [commentResponse({ id: 2 })]);
      const post = holdResponse(answerNewComment({ id: 9, variant: 'own' }));
      recordBodies(COMMENTS_URL, { answer: post.answer });
      renderBlock();
      await shown(3);
      await userEvent.click(trigger('1 reply'));
      await shown(4);
      await draftComment(await waitForEnabled(trigger('Add comment')));
      await sendComment();
      await post.requested;
      await draftComment(
        within(commentCard(id)).getByRole('button', { name: 'Reply' }),
      );
      const form = screen.getByRole('form');

      post.release();
      await shown(5);

      expect(bodies().at(0)).toBe('Comment 9');
      expect(form).toBeInTheDocument();
      expect(form).toHaveTextContent(COMMENT_DRAFT);
    });

    it('should have failed comments read again, the focus back on Add comment', async () => {
      openAt(MOVIE_PATH);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [
        commentResponse({ id: 9, variant: 'own' }),
        ...commentPage({ page: 1 }),
      ]);
      failOnce(HERETIC_COMMENTS_LIKES_URL);
      const { waitForLateRequests } = renderBlock();
      await within(region()).findByRole('button', { name: 'Retry' });

      await postNewComment(9);

      expect(await shown(3)).toEqual(['Comment 9', 'Comment 1', 'Comment 2']);
      await waitForLateRequests();
      expect(trigger('Add comment')).toHaveFocus();
    });

    it('should keep its draft while the only comment goes and the count reads none', async () => {
      openAt(MOVIE_PATH);
      recordSearches(
        HERETIC_COMMENTS_LIKES_URL,
        commentPage({ page: 1, count: 1 }),
      );
      const { removeComment, rerender } = renderBlock();
      await shown(1);
      await draftComment(await waitForEnabled(trigger('Add comment')));
      const field = screen.getByRole('textbox', { name: 'Your comment' });

      await removeComment(1);
      await waitFor(() => expect(bodies()).toEqual([]));
      await rerender(NONE);

      expect(messageBox()).toBe('No comments yet.');
      expect(screen.getByRole('textbox', { name: 'Your comment' })).toBe(field);
      expect(field).toHaveTextContent(COMMENT_DRAFT);
      expect(field).toHaveFocus();
    });

    it('should show at a count of none, and keep the focus once the count and the comments are read again', async () => {
      openAt(MOVIE_PATH);
      const { rerender } = renderBlock(NONE);

      await postNewComment(9);

      expect(bodies()).toEqual(['Comment 9']);
      expect(messageBox()).toBeUndefined();
      const card = commentCard(9);
      await waitForCardFocus(9);
      const focused = document.activeElement;

      const { requested, release } = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
        answer: () =>
          HttpResponse.json([commentResponse({ id: 9, variant: 'own' })]),
      });
      await rerender({ ...MOVIE, status: { kind: 'ready', data: 1 } });
      await requested;

      expect(trigger('Filter: Popular')).toBeVisible();
      expect(commentCard(9)).toBe(card);
      expect(document.activeElement).toBe(focused);

      release();
      await waitFor(() => expect(pendingSpinnerOf(heading())).toBeNull());

      expect(commentCard(9)).toBe(card);
      expect(document.activeElement).toBe(focused);
    });
  });

  describe('a pick with a form open', () => {
    beforeEach(() => {
      followNavigations(MOVIE_PATH);
      recordSearches(HERETIC_COMMENTS_LIKES_URL, [commentResponse({ id: 1 })]);
      recordSearches(NEWEST_URL, [commentResponse({ id: 2 })]);
    });

    describePicksOverForm({
      picks: [
        {
          name: 'a pick in Filter',
          choose: () => pick('Filter', 'Popular', 'Recent'),
          url: `${MOVIE_PATH}?comments=recent`,
        },
        {
          name: 'a pick in Language',
          choose: () => pick('Language', 'English', 'French'),
          url: `${MOVIE_PATH}?language=fr`,
        },
      ],
      render: () => Promise.resolve(renderBlock()),
    });
  });
});
