import { REPLIED_COMMENT_ID } from '$mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '$mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { server } from '$mocks/server.ts';
import { commentBodies } from '$test/beds/comments/commentBodies.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
import type { CommentThreadProps } from './_internal/CommentThreadProps.ts';
import CommentThread from './CommentThread.svelte';

const FACTS: CommentFacts = { isWatched: false, hidesSpoilers: false };

const REPLIES = [commentResponse({ id: 2 }), commentResponse({ id: 3 })];

function commentWithReplies(replyCount: number): MediaComment {
  return { ...mediaComment({ id: REPLIED_COMMENT_ID }), replyCount };
}

function renderThread(
  replyCount = 4,
  props: Partial<CommentThreadProps> = {},
) {
  const thread = renderComponent(CommentThread, {
    props: { comment: commentWithReplies(replyCount), facts: FACTS, ...props },
    factory: useWaitForLateRequests,
  });

  return { ...thread, waitForLateRequests: async () => (await thread.hooks)() };
}

function toggle() {
  return screen.getByRole('button', { name: '4 replies' });
}

describe('component: CommentThread', () => {
  it('should offer its reply count as a collapsed toggle', () => {
    renderThread();

    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle().querySelector('svg')).toHaveClass(
      'tabler-icon-messages',
    );
  });

  it('should turn its caret up while the replies are open, and keep the figure on a phone', () => {
    renderThread();

    expect(toggle().querySelector('.bordered-button-caret'))
      .toHaveClass('trakt-icon-expander');
    expect(toggle()).toHaveClass('is-label-hidden-on-phone');
    expect(toggle().querySelector('.bordered-button-figure'))
      .toHaveTextContent('4');
    expect(toggle().querySelector('.bordered-button-label'))
      .toHaveTextContent('replies');
  });

  it('should ask for no replies until the toggle is pressed', async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    const { waitForLateRequests } = renderThread();

    await waitForLateRequests();

    expect(searches).toHaveLength(0);
  });

  it('should expand the replies under the comment, then collapse them', async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread();

    await userEvent.click(toggle());
    await waitFor(() =>
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3'])
    );
    const expanded = toggle().getAttribute('aria-expanded');
    await userEvent.click(toggle());

    expect(searches).toHaveLength(1);
    expect(expanded).toBe('true');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(commentBodies()).toEqual(['Comment 1']);
  });

  it('should control the box that holds the replies', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread();

    await userEvent.click(toggle());
    const [reply] = await screen.findAllByText('Comment 2');
    const box = controlledBy(toggle());

    expect(box).toContainElement(reply ?? null);
  });

  it('should render each reply as a reply card', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread();

    await userEvent.click(toggle());
    await screen.findAllByText('Comment 2');

    expect(
      [...document.querySelectorAll('.trakt-comment-card')].map((card) =>
        card.getAttribute('data-placement')
      ),
    ).toEqual(['block', 'reply', 'reply']);
  });

  it('should cut the comment on top as its replies off its own page', async () => {
    stubOverflow();
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread();

    await userEvent.click(toggle());
    await screen.findByText('Comment 2');

    expect(screen.getAllByRole('button', { name: 'Read more' })).toHaveLength(
      3,
    );
  });

  it("should show the comment on top whole on a comment's own page and still cut its replies", async () => {
    stubOverflow();
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    const { container } = renderThread(4, { currentId: REPLIED_COMMENT_ID });

    await screen.findByText('Comment 2');

    expect(
      [...container.querySelectorAll<HTMLElement>('.trakt-comment-card')].map(
        (card) =>
          within(card).queryAllByRole('button', { name: 'Read more' }).length,
      ),
    ).toEqual([0, 1, 1]);
  });

  it.each([
    { name: 'the reply', currentId: 3, marks: [null, null, 'true'] },
    {
      name: 'no reply when it is the comment on top',
      currentId: REPLIED_COMMENT_ID,
      marks: [null, null, null],
    },
    {
      name: 'no reply when it is not among them',
      currentId: 999,
      marks: [null, null, null],
    },
  ])(
    'should mark $name the address points at',
    async ({ currentId, marks }) => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
      renderThread(4, { currentId });

      await screen.findByText('Comment 2');

      expect(
        screen.getAllByRole('article').map((card) =>
          card.getAttribute('aria-current')
        ),
      ).toEqual(marks);
    },
  );

  it.each([
    {
      name: 'every comment off its own page',
      currentId: undefined,
      dates: ['/comments/1', '/comments/2', '/comments/3'],
    },
    {
      name: 'the replies alone at the address of the comment on top',
      currentId: REPLIED_COMMENT_ID,
      dates: [undefined, '/comments/2', '/comments/3'],
    },
    {
      name: 'the others at the address of a reply',
      currentId: 3,
      dates: ['/comments/1', '/comments/2', undefined],
    },
  ])('should link the date of $name', async ({ currentId, dates }) => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread(4, { currentId });
    if (currentId === undefined) await userEvent.click(toggle());

    await screen.findByText('Comment 2');

    expect(
      screen.getAllByRole('article').map((card) =>
        within(card).queryByRole('link')?.getAttribute('href')
      ),
    ).toEqual(dates);
  });

  it("should open its replies on arrival on a comment's own page, for the toggle to fold", async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread(4, { currentId: REPLIED_COMMENT_ID });

    await waitFor(() =>
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3'])
    );
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle());

    expect(searches).toHaveLength(1);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(commentBodies()).toEqual(['Comment 1']);
  });

  it('should show the reply an address points at when the comment on top still counts none', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread(0, { currentId: 3 });

    const linked = await screen.findByText('Comment 3');

    expect(linked.closest('article')).toHaveAttribute('aria-current', 'true');
    expect(screen.queryByRole('button', { name: /repl(y|ies)$/ })).toBeNull();
  });

  it("should open and ask for nothing on a comment's own page when it has no replies", async () => {
    const searches = recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
    const { container, waitForLateRequests } = renderThread(0, {
      currentId: REPLIED_COMMENT_ID,
    });

    await waitForLateRequests();

    expect(searches).toHaveLength(0);
    expect(screen.queryByRole('button', { name: /repl(y|ies)$/ })).toBeNull();
    expect(container.querySelector('.thread-replies'))
      .toBeEmptyDOMElement();
    expect(container.querySelector('.thread-replies'))
      .not.toHaveClass('is-open');
  });

  it("should copy each comment's own address from its Share", async () => {
    const written = stubClipboard();
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread();
    await userEvent.click(toggle());
    await screen.findByText('Comment 2');
    const [top, reply] = screen.getAllByRole('button', { name: 'Share' });

    await userEvent.click(assertDefined(top));
    await userEvent.click(assertDefined(reply));

    await waitFor(() =>
      expect(written).toEqual([
        `${window.location.origin}/comments/1`,
        `${window.location.origin}/comments/2`,
      ])
    );
  });

  it('should give a reply no toggle of its own', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, [
      { ...commentResponse({ id: 2 }), replies: 3 },
    ]);
    renderThread();

    await userEvent.click(toggle());
    await screen.findByText('Comment 2');

    expect(screen.getAllByRole('button', { name: /repl(y|ies)$/ }))
      .toEqual([toggle()]);
  });

  it("should tag a reply by the comment's author as OP, and colour its line", async () => {
    const byAuthor = commentResponse({ id: 2 });
    recordSearches(REPLIED_COMMENT_REPLIES_URL, [
      {
        ...byAuthor,
        user: {
          ...byAuthor.user,
          ids: { ...byAuthor.user.ids, trakt: REPLIED_COMMENT_ID },
        },
      },
      commentResponse({ id: 3 }),
    ]);
    const { container } = renderThread();

    await userEvent.click(toggle());
    await screen.findByText('Comment 2');
    const replies = [...container.querySelectorAll('.comment-reply')];

    expect(replies.map((reply) => reply.classList.contains('is-op')))
      .toEqual([true, false]);
    expect(
      replies.map((reply) => within(reply as HTMLElement).queryByText('OP')),
    ).toEqual([expect.any(HTMLElement), null]);
    expect(screen.getAllByText('OP')).toHaveLength(1);
  });

  it("should hide a reply by the viewer's setting, as its comment", async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, [commentResponse({ id: 2 })]);
    const { rerender } = renderThread();
    await rerender({
      comment: commentWithReplies(4),
      facts: { ...FACTS, hidesSpoilers: true },
    });

    await userEvent.click(toggle());
    await screen.findByText('Comment 2');

    expect(screen.getAllByRole('button', { name: 'Reveal Spoilers' }))
      .toHaveLength(2);
  });

  it('should spin while the replies load', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    const replies = holdRequest({
      method: 'get',
      url: REPLIED_COMMENT_REPLIES_URL,
    });
    const { container } = renderThread();

    await userEvent.click(toggle());
    await replies.requested;
    const spinner = pendingSpinnerOf(container);
    replies.release();

    expect(spinner).not.toBeNull();
    expect(await screen.findByText('Comment 2')).toBeInTheDocument();
    expect(pendingSpinnerOf(container)).toBeNull();
  });

  it('should offer a retry when the replies fail, and hold the focus in their box', async () => {
    server.use(http.get(REPLIED_COMMENT_REPLIES_URL, notFound));
    renderThread();
    await userEvent.click(toggle());
    const retry = await screen.findByRole('button', { name: 'Retry' });
    const box = controlledBy(toggle())?.firstElementChild;
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);

    retry.focus();
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByText('Comment 2')).toBeInTheDocument();
    expect(box).toHaveFocus();
  });

  it("should describe the replies' retry by the comment's heading", async () => {
    server.use(http.get(REPLIED_COMMENT_REPLIES_URL, notFound));
    renderThread();
    await userEvent.click(toggle());

    const retry = await screen.findByRole('button', { name: 'Retry' });

    expect(retry).toHaveAccessibleDescription(
      `Shout by User ${REPLIED_COMMENT_ID}`,
    );
  });

  it('should say so under the comment when its replies come back empty', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
    const { container } = renderThread();

    await userEvent.click(toggle());
    const empty = await screen.findByText('No replies to show.');

    expect(empty).toHaveClass('trakt-empty-state');
    expect(controlledBy(toggle())).toContainElement(empty);
    expect(container.querySelectorAll('.trakt-comment-card')).toHaveLength(1);
  });

  it('should offer Share alone, with no toggle, under a comment with no replies', () => {
    renderThread(0);

    expect(buttonNames()).toEqual(['Share']);
    expect(screen.queryByText(/replies/)).toBeNull();
    expect(screen.queryByRole('button', { name: /replies/ })).toBeNull();
  });

  it('should name a single reply in the singular', () => {
    renderThread(1);

    expect(screen.getByRole('button', { name: '1 reply' })).toBeInTheDocument();
  });
});
