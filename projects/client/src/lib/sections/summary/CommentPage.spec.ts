import { afterNavigate, goto } from '$app/navigation';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { REPLIED_COMMENT_ID } from '$mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '$mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { HERETIC_ENTRY } from '$mocks/data/movies/HERETIC_ENTRY.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HERETIC_STATS_URL } from '$mocks/data/movies/HERETIC_STATS_URL.ts';
import { SILO_ENTRY } from '$mocks/data/shows/SILO_ENTRY.ts';
import { SILO_EPISODE_ENTRY } from '$mocks/data/shows/SILO_EPISODE_ENTRY.ts';
import { SILO_SEASON_ENTRY } from '$mocks/data/shows/SILO_SEASON_ENTRY.ts';
import { HereticCollectionListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { COMMENT_URL } from '$mocks/data/comments/COMMENT_URL.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { waitForEnabled } from '$test/beds/buttons/waitForEnabled.ts';
import { commentBodies } from '$test/beds/comments/commentBodies.ts';
import { commentCard } from '$test/beds/comments/commentCard.ts';
import { commentShareButton } from '$test/beds/comments/commentShareButton.ts';
import { draftComment } from '$test/beds/comments/draftComment.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { sendComment } from '$test/beds/comments/sendComment.ts';
import { useRemoveById } from '$test/beds/comments/useRemoveById.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { answerDialog } from '$test/beds/dialogs/answerDialog.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { holdCompleteSiloProgress } from '$test/beds/progress/holdCompleteSiloProgress.ts';
import { nextFrame } from '$test/beds/promise/nextFrame.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { holdCommentDelete } from '$test/beds/request/holdCommentDelete.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveOwnReactions } from '$test/beds/request/serveOwnReactions.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { ELEMENT_TOP } from '$test/beds/scroll/ELEMENT_TOP.ts';
import { stubElementScroll } from '$test/beds/scroll/stubElementScroll.ts';
import { serveCommentTotal } from '$test/beds/summary/serveCommentTotal.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { guardNavigations } from '$test/beds/url/guardNavigations.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { fireNavigation } from '$test/beds/url/fireNavigation.ts';
import { RESIZE_OBSERVERS } from '$test/mocks/ResizeObserver.mock.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CommentPage from './CommentPage.svelte';
import type { CommentPageProps } from './CommentPageProps.ts';

const REPLIES = [commentResponse({ id: 2 }), commentResponse({ id: 3 })];

const TOP: MediaComment = {
  ...mediaComment({ id: REPLIED_COMMENT_ID }),
  replyCount: REPLIES.length,
};

const PROPS: CommentPageProps = {
  entry: HERETIC_ENTRY,
  comment: TOP,
  currentId: TOP.id,
};

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function renderPage(props: Partial<CommentPageProps> = {}) {
  const shown = { ...PROPS, ...props };
  const page = renderComponent(CommentPage, {
    props: shown,
    factory: () => ({
      waitForLateRequests: useWaitForLateRequests(),
      removeComment: useRemoveById(),
      removeReply: useRemoveById({ parent: () => shown.comment }),
    }),
  });

  return {
    ...page,
    waitForLateRequests: async () => (await page.hooks).waitForLateRequests(),
    removeTop: async () => (await page.hooks).removeComment(shown.comment.id),
    removeReply: async (id: number) => (await page.hooks).removeReply(id),
  };
}

const marks = () =>
  screen.getAllByRole('article').map((card) =>
    card.getAttribute('aria-current')
  );

const onwardLinks = () =>
  screen.queryAllByRole('link', { name: /^(All \S+|See all) comments?$/ });

const toggle = () => screen.findByRole('button', { name: '2 replies' });

const currentPage = () =>
  document.querySelector('[aria-current="page"]')?.textContent?.trim();

beforeEach(() => {
  setLayout('desktop');
  recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
});

describe('section: CommentPage', () => {
  it.each([
    { name: 'a shout', isReview: false, current: 'Shout by User 1' },
    { name: 'a review', isReview: true, current: 'Review by User 1' },
  ])(
    'should lead the breadcrumb and the document title with $name and its author',
    async ({ isReview, current }) => {
      renderPage({ comment: { ...TOP, isReview } });
      await findBreadcrumb();

      expect(currentPage()).toBe(current);
      expect(screen.getByRole('heading', { level: 1 }))
        .toHaveTextContent('Heretic');
      await waitFor(() =>
        expect(document.title).toBe(
          `${current}: Heretic (2024) · Trakt Classic`,
        )
      );
    },
  );

  it('should lead both with the kind an edit gives the comment', async () => {
    recordBodies(COMMENT_URL, {
      method: 'put',
      answer: () =>
        HttpResponse.json({
          ...commentResponse({ id: TOP.id, variant: 'own' }),
          review: true,
        }),
    });
    renderPage({ comment: mediaComment({ id: TOP.id, variant: 'own' }) });
    await findBreadcrumb();
    expect(currentPage()).toBe('Shout by User 1');

    await draftComment(await screen.findByRole('button', { name: 'Edit' }));
    await sendComment('Save');

    await waitFor(() => expect(currentPage()).toBe('Review by User 1'));
    await waitFor(() =>
      expect(document.title).toBe(
        'Review by User 1: Heretic (2024) · Trakt Classic',
      )
    );
  });

  it("should name its section Comments, not by its breadcrumb's page, with no heading level skipped down to the replies", async () => {
    renderPage();
    await waitFor(() => expect(commentBodies()).toHaveLength(3));

    expect(currentPage()).toBe('Shout by User 1');
    expect(screen.getAllByRole('heading', { level: 3 })).not.toHaveLength(0);
    expect(skippedHeadings()).toEqual([]);
    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveAccessibleName('Comments');
  });

  it('should hold no toolbar', async () => {
    const { container } = renderPage();
    await toggle();

    expect(container.querySelector('#info-wrapper'))
      .not.toHaveClass('has-band');
  });

  it('should show the comment on top whole over its replies, open on arrival, marking none', async () => {
    stubOverflow();
    renderPage();

    await waitFor(() =>
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3'])
    );

    expect(await toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(marks()).toEqual([null, null, null]);
    expect(screen.getAllByRole('button', { name: 'Read more' }))
      .toHaveLength(2);
  });

  it('should show a reaction to the comment on top, which its load read, once the write lands', async () => {
    renderPage({
      comment: {
        ...mediaComment({ id: REPLIED_COMMENT_ID, reactions: { like: 4 } }),
        replyCount: REPLIES.length,
      },
    });
    await waitForEnabled(
      await screen.findByRole('button', { name: 'Like, 4' }),
    );
    serveOwnReactions([{ id: REPLIED_COMMENT_ID, type: 'like' }]);

    await userEvent.click(screen.getByRole('button', { name: 'Like, 4' }));

    const own = await screen.findByRole('button', {
      name: 'Your reaction: Like',
    });
    await waitFor(() => expect(own).not.toHaveAttribute('aria-busy'));
    expect(screen.getByRole('button', { name: 'Like, 5' }))
      .toHaveAttribute('aria-pressed', 'true');
  });

  it("should open the whole thread at a reply's address, named by the comment on top, with that reply marked", async () => {
    renderPage({ currentId: 3 });

    await waitFor(() =>
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3'])
    );

    expect(currentPage()).toBe('Shout by User 1');
    expect(marks()).toEqual([null, null, 'true']);
  });

  it('should mark nothing at the address of a reply past the first hundred', async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    const { waitForLateRequests } = renderPage({ currentId: 101 });

    await waitFor(() => expect(commentBodies()).toHaveLength(3));
    await waitForLateRequests();

    expect(searches.map((search) => search.get('limit'))).toEqual(['100']);
    expect(marks()).toEqual([null, null, null]);
  });

  it('should show a comment with no replies alone, the link onward under it', async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
    const { waitForLateRequests } = renderPage({
      comment: { ...TOP, replyCount: 0 },
    });

    await waitFor(() => expect(commentBodies()).toEqual(['Comment 1']));
    await waitForLateRequests();

    expect(searches).toHaveLength(0);
    expect(screen.queryByRole('button', { name: /repl(y|ies)$/ })).toBeNull();
    expect(onwardLinks()).toHaveLength(1);
  });

  it("should send no read of the title's own, only of what its head and its link lack", async () => {
    const requests = await captureRequests(async () => {
      const { waitForLateRequests } = renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      await waitForLateRequests();
    }, { pathIncludes: '/heretic-2024' });

    expect(requests.toSorted()).toEqual([
      'GET /movies/heretic-2024/lists/official/popular',
      'GET /movies/heretic-2024/stats',
    ]);
  });

  describe('the link to all of the comments', () => {
    it.each(['desktop', 'mobile'] as const)(
      'should stand once on %s, with the total once it lands, and never be current',
      async (layout) => {
        setLayout(layout);
        serveCommentTotal(81);
        const { requested, release } = holdRequest({
          method: 'get',
          url: HERETIC_STATS_URL,
        });
        renderPage();
        await requested;

        expect(onwardLinks().map((link) => link.textContent?.trim()))
          .toEqual(['See all comments']);

        release();

        const link = await screen.findByRole('link', {
          name: 'All 81 comments',
        });
        expect(onwardLinks()).toEqual([link]);
        expect(link).toHaveAttribute('href', '/movies/heretic-2024/comments');
        expect(link).not.toHaveAttribute('aria-current');
      },
    );
  });

  describe('another comment under the page', () => {
    it('should leave nothing of the old comment and its title for one on another kind of title', async () => {
      servePaged({
        url: HERETIC_OFFICIAL_LISTS_URL,
        body: HereticCollectionListsResponseMock,
      });
      serveCommentTotal(81);
      const { rerender, container } = renderPage();
      await screen.findByRole('link', { name: 'All 81 comments' });
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      expect(container.innerHTML).toContain('heretic-2024');

      await rerender({
        entry: SILO_EPISODE_ENTRY,
        comment: { ...mediaComment({ id: 7 }), isReview: true },
        currentId: 7,
      });

      expect(currentPage()).toBe('Review by User 7');
      expect(await findBreadcrumb()).toHaveTextContent('Silo');
      expect(onwardLinks().map((link) => link.getAttribute('href')))
        .toEqual(['/shows/silo/seasons/1/episodes/1/comments']);
      expect(screen.queryByRole('link', { name: 'All 81 comments' }))
        .toBeNull();
      expect(container.innerHTML).not.toMatch(/heretic/i);
      await waitFor(() => expect(commentBodies()).toEqual(['Comment 7']));
    });

    it('should open the thread afresh at the address of one of its replies', async () => {
      const { rerender } = renderPage();
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      await userEvent.click(await toggle());
      expect(commentBodies()).toEqual(['Comment 1']);

      await rerender({ ...PROPS, currentId: 2 });

      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      expect(marks()).toEqual([null, 'true', null]);
    });
  });

  describe('the scroll to a linked reply', () => {
    // jsdom never scrolls or resizes, so each test does both itself.
    function controlPage() {
      const { resize } = controlResize();
      const { scroll, scrollTo } = stubElementScroll();

      return {
        scroll,
        grow: () => resize(document.body),
        scrollBy: (reader: number) => {
          scrollTo(reader);
          window.dispatchEvent(new Event('scroll'));
        },
      };
    }

    const holdReplies = () =>
      holdRequest({
        method: 'get',
        url: REPLIED_COMMENT_REPLIES_URL,
        answer: () => HttpResponse.json(REPLIES),
      });

    const repliesLanded = () =>
      waitFor(() => expect(commentBodies()).toHaveLength(1 + REPLIES.length));

    // A page's navigation ends a frame before its hold can start.
    const navigated = async (type: 'link' | 'popstate') => {
      fireNavigation(afterNavigate, { type });
      await nextFrame();
    };

    const bodyObservers = () =>
      [...RESIZE_OBSERVERS].filter(({ targets }) => targets.has(document.body));

    it('should scroll to the reply once it has landed, and hold it there while the page fills', async () => {
      const replies = holdReplies();
      const { scroll, grow } = controlPage();
      renderPage({ currentId: 3 });
      await navigated('link');
      grow();
      const early = scroll.mock.calls.length;

      replies.release();
      await repliesLanded();
      grow();
      grow();

      expect(early).toBe(0);
      expect(scroll.mock.contexts).toEqual([commentCard(3), commentCard(3)]);
      expect(scroll).toHaveBeenCalledWith({ block: 'start' });
    });

    it('should scroll to a reply that landed before its navigation ended, only once it has', async () => {
      const { scroll } = controlPage();
      renderPage({ currentId: 3 });
      await repliesLanded();
      const early = scroll.mock.calls.length;

      await navigated('link');

      expect(early).toBe(0);
      expect(new Set(scroll.mock.contexts)).toEqual(new Set([commentCard(3)]));
    });

    it('should end on the reply after a reload, which restores its scroll once its navigation ended', async () => {
      const { scroll, grow, scrollBy } = controlPage();
      renderPage({ currentId: 3 });
      await repliesLanded();

      fireNavigation(afterNavigate, { type: 'link' });
      await Promise.resolve();
      scrollBy(40);
      await nextFrame();
      scroll.mockClear();
      grow();

      expect(scroll.mock.contexts).toEqual([commentCard(3)]);
      expect(window.scrollY).toBe(ELEMENT_TOP);
    });

    it('should leave the focus where it was', async () => {
      const { scroll, grow } = controlPage();
      renderPage({ currentId: 3 });
      await navigated('link');
      const focused = document.activeElement;

      await repliesLanded();
      grow();

      expect(scroll).toHaveBeenCalled();
      expect(document.activeElement).toBe(focused);
    });

    it('should not scroll to it after a scroll of the reader before it landed', async () => {
      const replies = holdReplies();
      const { scroll, grow, scrollBy } = controlPage();
      renderPage({ currentId: 3 });
      await navigated('link');

      scrollBy(200);
      replies.release();
      await repliesLanded();
      grow();

      expect(scroll).not.toHaveBeenCalled();
    });

    it('should let it go at a scroll of the reader after it landed', async () => {
      const replies = holdReplies();
      const { scroll, grow, scrollBy } = controlPage();
      renderPage({ currentId: 3 });
      await navigated('link');
      replies.release();
      await repliesLanded();
      grow();
      const before = scroll.mock.calls.length;

      scrollBy(200);
      grow();

      expect(before).toBe(1);
      expect(scroll).toHaveBeenCalledTimes(before);
    });

    it('should scroll nowhere on Back or Forward, whose own scroll is restored', async () => {
      const { scroll, grow } = controlPage();
      renderPage({ currentId: 3 });
      await navigated('popstate');

      await repliesLanded();
      grow();

      expect(scroll).not.toHaveBeenCalled();
    });

    it.each([
      { name: 'the comment on top', currentId: TOP.id },
      { name: 'a reply past the first hundred', currentId: 101 },
    ])(
      'should scroll nowhere at the address of $name',
      async ({ currentId }) => {
        const { scroll, grow } = controlPage();
        renderPage({ currentId });
        await navigated('link');

        await repliesLanded();
        grow();

        expect(scroll).not.toHaveBeenCalled();
      },
    );

    it('should scroll to another reply once its address opens, and hold the first no more', async () => {
      const { scroll, grow } = controlPage();
      const { rerender } = renderPage({ currentId: 3 });
      await navigated('link');
      await repliesLanded();
      grow();
      scroll.mockClear();

      await rerender({ ...PROPS, currentId: 2 });
      await navigated('link');
      await repliesLanded();
      scroll.mockClear();
      grow();

      expect(scroll.mock.contexts).toEqual([commentCard(2)]);
    });

    it('should let the reply go once Back leaves its address for another', async () => {
      const { scroll, grow } = controlPage();
      const { rerender } = renderPage({ currentId: 3 });
      await navigated('link');
      await repliesLanded();

      await rerender({ ...PROPS, currentId: 2 });
      await navigated('popstate');
      await repliesLanded();
      scroll.mockClear();
      grow();

      expect(scroll).not.toHaveBeenCalled();
    });

    it('should hold nothing once the page is left', async () => {
      const { scroll, grow } = controlPage();
      const { unmount } = renderPage({ currentId: 3 });
      await navigated('link');
      await repliesLanded();

      unmount();
      scroll.mockClear();
      grow();

      expect(bodyObservers()).toEqual([]);
      expect(scroll).not.toHaveBeenCalled();
    });

    it('should start no hold once the page is left in the frame its navigation ends in', async () => {
      const { scroll } = controlPage();
      const { unmount } = renderPage({ currentId: 3 });
      await repliesLanded();
      fireNavigation(afterNavigate, { type: 'link' });

      unmount();
      await nextFrame();

      expect(bodyObservers()).toEqual([]);
      expect(scroll).not.toHaveBeenCalled();
    });
  });

  describe('a deleted comment', () => {
    async function renderThread(props: Partial<CommentPageProps> = {}) {
      const page = renderPage(props);
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      return page;
    }

    it("should go to the title's comments page in place of the entry, once Trakt has accepted the delete of the one on top", async () => {
      const { requested, release } = holdCommentDelete();
      const { removeTop } = await renderThread();

      const removed = removeTop();
      await requested;
      await waitNegativeClaim();
      expect(goto).not.toHaveBeenCalled();
      expect(commentBodies()).toHaveLength(3);

      release();
      await removed;

      await waitFor(() =>
        expect(vi.mocked(goto).mock.calls).toEqual([
          [
            '/movies/heretic-2024/comments',
            { replaceState: true, noScroll: false, keepFocus: false },
          ],
        ])
      );
      expect(commentBodies()).toEqual([]);
    });

    it('should go nowhere once the viewer has left the page', async () => {
      const { requested, release } = holdCommentDelete();
      const { removeTop, unmount } = await renderThread();
      const removed = removeTop();
      await requested;

      unmount();
      release();
      await removed;
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should leave a navigation under way alone, and go nowhere once it lands on another comment', async () => {
      const { removeTop, rerender } = await renderThread();
      const { land } = startNavigation();

      await removeTop();
      await waitNegativeClaim();
      expect(goto).not.toHaveBeenCalled();

      await rerender({
        ...PROPS,
        comment: mediaComment({ id: 7 }),
        currentId: 7,
      });
      land();
      await waitNegativeClaim();
      expect(goto).not.toHaveBeenCalled();
    });

    it('should go nowhere once a navigation under way when the delete landed has left the page', async () => {
      const { removeTop, unmount } = await renderThread();
      const { land } = startNavigation();
      await removeTop();

      unmount();
      land();
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should put the address of the comment on top in place of a deleted reply it names, with no scroll and the focus on the next card', async () => {
      const { removeReply, rerender } = await renderThread({ currentId: 2 });
      const top = commentCard(1);
      const next = commentCard(3);
      commentShareButton(2).focus();

      await removeReply(2);

      await waitFor(() =>
        expect(vi.mocked(goto).mock.calls).toEqual([
          [
            '/comments/1',
            { replaceState: true, noScroll: true, keepFocus: true },
          ],
        ])
      );
      expect(document.activeElement).toHaveAttribute('href', '/comments/3');
      await rerender(PROPS);

      expect(commentBodies()).toEqual(['Comment 1', 'Comment 3']);
      expect(commentCard(1)).toBe(top);
      expect(commentCard(3)).toBe(next);
      expect(document.activeElement).toHaveAttribute('href', '/comments/3');
      expect(goto).toHaveBeenCalledOnce();
    });

    it('should keep the focus on the comment on top as its only reply leaves and its date stops being a link', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [commentResponse({ id: 2 })]);
      const props = { comment: { ...TOP, replyCount: 1 }, currentId: 2 };
      const { removeReply, rerender } = renderPage(props);
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      commentShareButton(2).focus();

      await removeReply(2);
      await waitFor(() =>
        expect(document.activeElement).toHaveAttribute('href', '/comments/1')
      );
      await rerender({ ...PROPS, ...props, currentId: 1 });

      expect(commentCard(1)).toContainElement(
        document.activeElement as HTMLElement,
      );
      expect(screen.queryByRole('button', { name: /repl/ })).toBeNull();
    });

    it('should hand the focus of the replies toggle to the comment on top once the last reply is gone', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [commentResponse({ id: 2 })]);
      const { removeReply } = renderPage({
        comment: { ...TOP, replyCount: 1 },
      });
      await waitFor(() => expect(commentBodies()).toHaveLength(2));
      const toggle = screen.getByRole('button', { name: '1 reply' });
      toggle.focus();

      await removeReply(2);

      await waitFor(() => expect(toggle).not.toBeInTheDocument());
      expect(commentCard(1)).toContainElement(
        document.activeElement as HTMLElement,
      );
    });

    it("should still go to the title's comments when the comment on top goes before the reply's address has", async () => {
      const { removeReply, removeTop } = await renderThread({ currentId: 2 });

      await removeReply(2);
      await removeTop();

      await waitFor(() =>
        expect(vi.mocked(goto).mock.calls.map(([href]) => href))
          .toEqual(['/comments/1', '/movies/heretic-2024/comments'])
      );
    });

    it('should keep the address when another reply is deleted', async () => {
      const { removeReply } = await renderThread({ currentId: 2 });

      await removeReply(3);
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
      expect(marks()).toEqual([null, 'true']);
    });

    it.each([
      { name: 'the comment on top', currentId: 1 },
      { name: 'the reply it names', currentId: 2 },
    ])(
      'should keep every card and the address when the delete of $name fails',
      async ({ currentId }) => {
        holdCommentDelete(500).release();
        const page = await renderThread({ currentId });

        const isRemoved = currentId === 1
          ? await page.removeTop()
          : await page.removeReply(2);
        await waitNegativeClaim();

        expect(isRemoved).toBe(false);
        expect(goto).not.toHaveBeenCalled();
        expect(commentBodies()).toHaveLength(3);
      },
    );
  });

  describe('a draft on one of its cards', () => {
    // The viewer's own comment on top, a reply begun on the card of `id`.
    async function openDraft(id: number) {
      const tab = guardNavigations({
        entries: ['/movies/heretic-2024', '/comments/1'],
        routeOf: ({ pathname }) =>
          pathname.startsWith('/comments/')
            ? '/(app)/comments/[id=integer]'
            : '/(app)/movies/[slug=summarySlug]/comments',
      });
      renderPage({
        comment: {
          ...mediaComment({ id: TOP.id, variant: 'own' }),
          createdAt: new Date(),
          replyCount: REPLIES.length,
        },
      });
      await waitFor(() => expect(commentBodies()).toHaveLength(3));
      await draftComment(
        within(commentCard(id)).getByRole('button', { name: 'Reply' }),
      );

      return tab;
    }

    it('should ask before a link leaves the page', async () => {
      const { follow, shownPath } = await openDraft(2);

      follow('/movies/heretic-2024/comments');
      expect(shownPath()).toBe('/comments/1');
      await answerDialog('Discard your changes?', 'Discard');

      await waitFor(() =>
        expect(shownPath()).toBe('/movies/heretic-2024/comments')
      );
    });

    it.each([
      { name: 'the one on top', id: TOP.id },
      { name: 'one of its replies', id: 2 },
    ])(
      "should ask Delete's own question alone when the comment on top goes with a draft on $name",
      async ({ id }) => {
        const { shownPath } = await openDraft(id);

        await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await answerDialog('Delete your comment?', 'Delete');

        await waitFor(() =>
          expect(shownPath()).toBe('/movies/heretic-2024/comments')
        );
        await waitNegativeClaim();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(goto).toHaveBeenCalledOnce();
      },
    );
  });

  describe('spoilers', () => {
    const SPOILER = mediaComment({
      id: REPLIED_COMMENT_ID,
      variant: 'spoiler',
    });

    const reveal = () =>
      screen.queryByRole('button', { name: 'Reveal Spoilers' });

    it("should spin with no card until the viewer's settings land", async () => {
      const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
      const { container } = renderPage({ comment: SPOILER });
      await settings.requested;

      expect(screen.queryByRole('article')).toBeNull();
      expect(pendingSpinnerOf(container)).not.toBeNull();

      settings.release();

      await waitFor(() => expect(reveal()).toBeInTheDocument());
      expect(pendingSpinnerOf(container)).toBeNull();
    });

    it.each([
      { name: 'a show', entry: SILO_ENTRY },
      { name: 'a season', entry: SILO_SEASON_ENTRY },
    ])(
      'should show them in clear on $name once its progress comes in complete',
      async ({ entry }) => {
        const progress = holdCompleteSiloProgress();
        renderPage({ entry, comment: SPOILER });
        await waitFor(() => expect(reveal()).toBeInTheDocument());

        progress.release();

        await waitFor(() => expect(reveal()).toBeNull());
        expect(screen.getByRole('article')).toBeInTheDocument();
      },
    );
  });
});
