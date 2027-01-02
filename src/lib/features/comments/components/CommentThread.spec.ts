import { COMMENT_DRAFT } from '#mocks/data/comments/COMMENT_DRAFT.ts';
import { REPLIED_COMMENT_ID } from '#mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '#mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { FAILED_WRITE_TOAST } from '#mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { COMMENT_REPLIES_KEY } from '#lib/requests/queries/comments/COMMENT_REPLIES_KEY.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { server } from '#mocks/server.ts';
import { answerNewComment } from '#test/beds/comments/answerNewComment.ts';
import { commentBodies } from '#test/beds/comments/commentBodies.ts';
import { commentCard } from '#test/beds/comments/commentCard.ts';
import { commentShareButton } from '#test/beds/comments/commentShareButton.ts';
import { draftComment } from '#test/beds/comments/draftComment.ts';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { useRemoveById } from '#test/beds/comments/useRemoveById.ts';
import { renderBelowCommentForms } from '#test/beds/comments/renderBelowCommentForms.ts';
import { sendComment } from '#test/beds/comments/sendComment.ts';
import { waitForCardFocus } from '#test/beds/comments/waitForCardFocus.ts';
import { wholeCards } from '#test/beds/comments/wholeCards.ts';
import { stubClipboard } from '#test/beds/environment/stubClipboard.ts';
import { buttonNames } from '#test/beds/dom/buttonNames.ts';
import { observeMutations } from '#test/beds/dom/observeMutations.ts';
import { controlledBy } from '#test/beds/dom/controlledBy.ts';
import { stubOverflow } from '#test/beds/layout/stubOverflow.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { commentResponse } from '#test/beds/request/commentResponse.ts';
import { commentResponses } from '#test/beds/request/commentResponses.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { requestsLanded } from '#test/beds/request/fetchWatch.ts';
import { holdCommentDelete } from '#test/beds/request/holdCommentDelete.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { COMMENT_FACTS } from '#mocks/data/comments/COMMENT_FACTS.ts';
import { expectExpanderIcon } from '#test/beds/buttons/expectExpanderIcon.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { loadedRichTextEditor } from '#test/beds/rich-text/loadedRichTextEditor.ts';
import { toastMessages } from '#test/beds/feedback/toastMessages.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { act, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CommentThreadProps } from './_internal/CommentThreadProps.ts';
import CommentThread from './CommentThread.svelte';

const REPLIES = commentResponses(2, 3);

function commentWithReplies(replyCount: number): MediaComment {
  return mediaComment({ id: REPLIED_COMMENT_ID, replies: replyCount });
}

function renderThread(
  replyCount = 4,
  props: Partial<CommentThreadProps> = {},
) {
  const comment = commentWithReplies(replyCount);
  const thread = renderBelowCommentForms(CommentThread, {
    props: { comment, facts: COMMENT_FACTS, ...props },
    factory: () => ({
      waitForLateRequests: useWaitForLateRequests(),
      removeReply: useRemoveById({ parent: () => comment }),
      ...useInvalidator(),
    }),
  });

  return {
    ...thread,
    comment,
    waitForLateRequests: async () => (await thread.hooks).waitForLateRequests(),
    removeReply: async (id: number) => (await thread.hooks).removeReply(id),
    markRepliesStale: async () =>
      (await thread.hooks).markStale(COMMENT_REPLIES_KEY),
  };
}

function toggle() {
  return screen.getByRole('button', { name: '4 replies' });
}

const repliesToggle = () =>
  screen.getByRole('button', { name: /repl(y|ies)$/ });

// A thread read with `replyCount`, open over its two replies.
async function openThread(replyCount: number) {
  recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
  const thread = renderThread(replyCount);
  await userEvent.click(repliesToggle());
  await waitFor(() => expect(commentBodies()).toHaveLength(3));
  return thread;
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

    expectExpanderIcon(toggle().querySelector('.bordered-button-caret'), {
      control: toggle(),
      isOpen: false,
    });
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

  it.each([
    {
      name: 'the comment on top alone at its own address',
      currentId: REPLIED_COMMENT_ID,
      whole: [true, false, false],
    },
    {
      name: 'the reply the address points at and the comment on top',
      currentId: 3,
      whole: [true, false, true],
    },
  ])('should show whole $name', async ({ currentId, whole }) => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    renderThread(4, { currentId });

    await screen.findByText('Comment 2');

    expect(wholeCards()).toEqual(whole);
  });

  it('should keep what the viewer opened in a reply as the address comes to it and leaves it', async () => {
    stubOverflow();
    recordSearches(REPLIED_COMMENT_REPLIES_URL, [
      commentResponse({ id: 2 }),
      {
        ...commentResponse({ id: 3 }),
        comment: 'Comment 3 [spoiler]he dies[/spoiler]',
      },
    ]);
    const { rerender, comment } = renderThread(4, { currentId: 2 });
    await screen.findByText('Comment 2');
    const card = commentCard(3);
    const reply = within(card);
    await userEvent.click(reply.getByRole('button', { name: 'Show spoiler' }));
    await userEvent.click(reply.getByRole('button', { name: 'Read more' }));

    const expectOpened = () => {
      expect(commentCard(3)).toBe(card);
      expect(reply.getByText('he dies').closest('[inert]')).toBeNull();
      expect(reply.queryByRole('button', { name: 'Show spoiler' })).toBeNull();
      expect(reply.getByRole('button', { name: 'Read less' }))
        .toHaveAttribute('aria-expanded', 'true');
    };

    await rerender({ comment, facts: COMMENT_FACTS, currentId: 3 });

    expect(wholeCards()).toEqual([true, false, true]);
    expectOpened();

    await rerender({ comment, facts: COMMENT_FACTS, currentId: 2 });

    expect(wholeCards()).toEqual([true, true, false]);
    expectOpened();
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

    await screen.findByText('Comment 3');

    expect(commentCard(3)).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: '2 replies' }))
      .toHaveAttribute('aria-expanded', 'true');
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
      commentResponse({ id: 2, replies: 3 }),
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
    const replies = [
      ...container.querySelectorAll<HTMLElement>('.comment-reply'),
    ];

    expect(replies.map((reply) => reply.classList.contains('is-op')))
      .toEqual([true, false]);
    expect(
      replies.map((reply) => within(reply).queryByText('OP')),
    ).toEqual([expect.any(HTMLElement), null]);
    expect(screen.getAllByText('OP')).toHaveLength(1);
  });

  it("should hide a reply by the viewer's setting, as its comment", async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, [commentResponse({ id: 2 })]);
    const { rerender } = renderThread();
    await rerender({
      comment: commentWithReplies(4),
      facts: { ...COMMENT_FACTS, hidesSpoilers: true },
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

  it('should offer no toggle under a comment with no replies', () => {
    renderThread(0);

    expect(buttonNames()).toEqual([
      'React',
      'Reply',
      'Report',
      'Share',
    ]);
    expect(screen.queryByText(/replies/)).toBeNull();
    expect(screen.queryByRole('button', { name: /replies/ })).toBeNull();
  });

  it('should name a single reply in the singular', () => {
    renderThread(1);

    expect(screen.getByRole('button', { name: '1 reply' })).toBeInTheDocument();
  });

  it('should open the thread at the address of another reply after it was folded at the first', async () => {
    recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
    const { rerender, comment } = renderThread(4, { currentId: 2 });
    await waitFor(() => expect(commentBodies()).toHaveLength(3));
    await userEvent.click(toggle());
    expect(commentBodies()).toEqual(['Comment 1']);

    await rerender({ comment, facts: COMMENT_FACTS, currentId: 3 });

    await waitFor(() => expect(commentBodies()).toHaveLength(3));
  });

  describe('a cached count that is not the number of its replies', () => {
    it('should count the replies once they are more than it, and keep that number while folded', async () => {
      await openThread(1);
      const opened = repliesToggle().textContent;

      await userEvent.click(repliesToggle());

      expect(opened).toBe(repliesToggle().textContent);
      expect(repliesToggle()).toHaveAccessibleName('2 replies');
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'false');
      expect(commentBodies()).toEqual(['Comment 1']);
    });

    it('should keep it over the fewer replies a thread shows', async () => {
      await openThread(250);

      expect(repliesToggle()).toHaveAccessibleName('250 replies');
    });

    it('should stay open over the reply that is left once the count has stepped to none', async () => {
      const { removeReply } = await openThread(1);

      await removeReply(2);

      await waitFor(() =>
        expect(repliesToggle()).toHaveAccessibleName('1 reply')
      );
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'true');
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 3']);
    });

    it('should lower the number for a delete that lands while folded', async () => {
      const { requested, release } = holdCommentDelete();
      const { removeReply } = await openThread(1);
      const removed = removeReply(2);
      await requested;
      await userEvent.click(repliesToggle());

      release();
      await removed;

      await waitFor(() =>
        expect(repliesToggle()).toHaveAccessibleName('1 reply')
      );
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should go back to it once a later read of the replies comes back empty', async () => {
      const { markRepliesStale } = await openThread(1);
      recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
      await markRepliesStale();

      await userEvent.click(repliesToggle());
      await userEvent.click(repliesToggle());

      expect(await screen.findByText('No replies to show.'))
        .toBeInTheDocument();
      expect(repliesToggle()).toHaveAccessibleName('1 reply');
    });

    it('should leave the thread open over the others once the reply an address pointed at is deleted', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
      const { removeReply, rerender, comment } = renderThread(0, {
        currentId: 3,
      });
      await screen.findByText('Comment 3');

      await removeReply(3);
      await rerender({
        comment,
        facts: COMMENT_FACTS,
        currentId: REPLIED_COMMENT_ID,
      });

      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2']);
      expect(repliesToggle()).toHaveAccessibleName('1 reply');
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('a deleted reply', () => {
    it("should leave its thread, and the toggle's number go down by one", async () => {
      const { removeReply } = await openThread(2);

      await removeReply(2);

      expect(await screen.findByRole('button', { name: '1 reply' }))
        .toHaveAttribute('aria-expanded', 'true');
      expect(commentBodies()).toEqual(['Comment 1', 'Comment 3']);
    });

    it.each([
      { name: 'counted', replyCount: 2 },
      { name: 'more than the count', replyCount: 1 },
    ])(
      'should close the thread as the last one of replies $name, with no toggle and no word of no replies on the way',
      async ({ replyCount }) => {
        const { removeReply, container } = await openThread(replyCount);
        const texts: Array<string | null> = [];
        observeMutations(() => texts.push(container.textContent));

        await removeReply(2);
        await removeReply(3);

        await waitFor(() =>
          expect(screen.queryByRole('button', { name: /repl/ })).toBeNull()
        );
        expect(commentBodies()).toEqual(['Comment 1']);
        expect(container.querySelector('.thread-replies'))
          .toBeEmptyDOMElement();
        expect(container.querySelector('.is-open')).toBeNull();
        expect(texts).not.toContainEqual(
          expect.stringContaining('No replies to show.'),
        );
      },
    );

    it('should stay, with its number, when its delete fails', async () => {
      holdCommentDelete(500).release();
      const { removeReply } = await openThread(2);

      expect(await removeReply(2)).toBe(false);

      expect(commentBodies()).toEqual(['Comment 1', 'Comment 2', 'Comment 3']);
      expect(screen.getByRole('button', { name: '2 replies' }))
        .toBeInTheDocument();
    });
  });

  describe('Delete', () => {
    const QUESTION = 'Delete your comment?';
    const bin = () => screen.getByRole('button', { name: /^Delete/ });
    const ownComment = (replies: number) =>
      mediaComment({ id: REPLIED_COMMENT_ID, variant: 'own', replies });
    const statesOf = (row: ParentNode) =>
      [...row.querySelectorAll('.comment-actions button')]
        .map((button) => button.getAttribute('aria-disabled'));

    async function openOwnReply() {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, [
        commentResponse({ id: 2, variant: 'own' }),
      ]);
      const thread = renderThread(1);
      await userEvent.click(screen.getByRole('button', { name: '1 reply' }));
      await screen.findByText('Comment 2');
      return thread;
    }

    it('should fade the card until the answer, with every action inert and the focus on its bin', async () => {
      const held = holdCommentDelete(500);
      const comment = {
        ...ownComment(3),
        createdAt: new Date(),
        reactions: mediaComment({ id: 1, reactions: { love: 2 } }).reactions,
      };
      const { container } = renderThread(3, { comment });
      await waitForEnabled(screen.getByRole('button', { name: 'React' }));
      const card = assertDefined(container.querySelector('article'));

      await userEvent.click(bin());
      await answerDialog(QUESTION, 'Delete');
      await held.requested;

      // React, Love, "more", Reply, the replies toggle, Edit, Delete and Share.
      expect(statesOf(card)).toEqual(Array(8).fill('true'));
      expect(card).toHaveClass('is-leaving');
      expect(card.closest('[inert]')).toBeNull();
      expect(card.querySelector('[inert]')).toBeNull();
      expect(bin()).toHaveFocus();
      expect(await toastMessages()).toEqual([]);

      held.release();

      await waitFor(() => expect(card).not.toHaveClass('is-leaving'));
      expect(statesOf(card)).toEqual(Array(8).fill(null));
      expect(bin()).toHaveFocus();
      expect(await toastMessages()).toEqual([FAILED_WRITE_TOAST]);
    });

    it("should say Trakt's refusal of an old comment in its own words", async () => {
      holdCommentDelete(409).release();
      renderThread(0, { comment: ownComment(0) });

      await userEvent.click(bin());
      await answerDialog(QUESTION, 'Delete');

      await waitFor(async () =>
        expect(await toastMessages()).toEqual([
          "Comments older than two weeks with replies can't be deleted.",
        ])
      );
    });

    it("should take a reply out of its thread, and step the toggle's number down", async () => {
      const writes = recordWrites();
      await openOwnReply();

      await userEvent.click(bin());
      await answerDialog(QUESTION, 'Delete');
      await requestsLanded();

      expect(commentBodies()).toEqual(['Comment 1']);
      expect(screen.queryByRole('button', { name: /repl/ })).toBeNull();
      expect(writes).toEqual(['DELETE /comments/2/']);
    });

    it('should be open again on an old comment once its last reply is deleted', async () => {
      const { removeReply } = renderThread(1, { comment: ownComment(1) });
      const blocked = bin().getAttribute('aria-disabled');

      await removeReply(2);

      expect(blocked).toBe('true');
      await waitFor(() => expect(bin()).toHaveAccessibleName('Delete'));
      expect(bin()).not.toHaveAttribute('aria-disabled');
    });
  });

  describe('Reply and Edit', () => {
    const DISCARD = 'Discard your changes?';
    const NEW_ID = 9;

    const form = () => screen.queryByRole('form');
    const replyTo = (id: number) =>
      within(commentCard(id)).getByRole('button', { name: 'Reply' });
    const standsBetween = (first: Node, second: Node) =>
      follows(first, assertDefined(form())) &&
      follows(assertDefined(form()), second);

    const serveReply = () =>
      recordBodies(REPLIED_COMMENT_REPLIES_URL, {
        answer: answerNewComment({ id: NEW_ID, variant: 'own' }),
      });

    async function openForm(opener: HTMLElement) {
      await userEvent.click(opener);
      return loadedRichTextEditor();
    }

    it('should open the form of a reply under its card, the open replies after it', async () => {
      await openThread(2);

      await openForm(replyTo(1));

      expect(form()).toHaveAccessibleName('Reply to User 1');
      expect(standsBetween(commentCard(1), commentCard(2))).toBe(true);
      expect(commentCard(1)).not.toContainElement(form());
    });

    it('should open a thread of none on the new reply, count it and give it the focus', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
      serveReply();
      renderThread(0);
      await draftComment(replyTo(1));

      await sendComment();

      await waitFor(() =>
        expect(commentBodies()).toEqual(['Comment 1', `Comment ${NEW_ID}`])
      );
      expect(form()).toBeNull();
      expect(screen.getByRole('button', { name: '1 reply' }))
        .toHaveAttribute('aria-expanded', 'true');
      await waitForCardFocus(NEW_ID);
    });

    it('should open a folded thread with the new reply at its end, the focus on it once the others have loaded', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
      serveReply();
      renderThread(2);
      await draftComment(replyTo(1));

      await sendComment();

      await waitFor(() =>
        expect(commentBodies()).toEqual([
          'Comment 1',
          'Comment 2',
          'Comment 3',
          `Comment ${NEW_ID}`,
        ])
      );
      expect(repliesToggle()).toHaveAccessibleName('3 replies');
      await waitForCardFocus(NEW_ID);
    });

    it('should leave the focus where the viewer has moved it while the replies load', async () => {
      const held = holdRequest({
        method: 'get',
        url: REPLIED_COMMENT_REPLIES_URL,
        answer: () => HttpResponse.json(REPLIES),
      });
      serveReply();
      renderThread(2);
      await draftComment(replyTo(1));
      await sendComment();
      await waitFor(() => expect(form()).toBeNull());

      const share = commentShareButton(1);
      act(() => share.focus());
      held.release();

      await waitFor(() => expect(commentBodies()).toHaveLength(4));
      await waitNegativeClaim();
      expect(share).toHaveFocus();
    });

    it('should have failed replies read again, the focus back on Reply', async () => {
      failOnce(REPLIED_COMMENT_REPLIES_URL);
      serveReply();
      const { waitForLateRequests } = renderThread(2);
      await userEvent.click(repliesToggle());
      await screen.findByRole('button', { name: 'Retry' });
      recordSearches(REPLIED_COMMENT_REPLIES_URL, REPLIES);
      await draftComment(replyTo(1));

      await sendComment();

      await waitFor(() =>
        expect(commentBodies()).toEqual([
          'Comment 1',
          'Comment 2',
          'Comment 3',
          `Comment ${NEW_ID}`,
        ])
      );
      await waitForLateRequests();
      expect(replyTo(1)).toHaveFocus();
    });

    it('should leave the focus on Reply when the thread it opens cannot be read', async () => {
      server.use(http.get(REPLIED_COMMENT_REPLIES_URL, notFound));
      serveReply();
      renderThread(2);
      await draftComment(replyTo(1));

      await sendComment();

      await screen.findByRole('button', { name: 'Retry' });
      expect(replyTo(1)).toHaveFocus();
    });

    it('should open the form of a reply to a reply as a row after it, send it to the comment on top and end the thread with it', async () => {
      const bodies = serveReply();
      await openThread(2);

      await draftComment(replyTo(2));

      expect(form()).toHaveAccessibleName('Reply to User 2');
      expect(standsBetween(commentCard(2), commentCard(3))).toBe(true);
      expect(
        screen.getAllByRole('listitem').map((row) =>
          row.contains(form()) ? 'form' : 'reply'
        ),
      ).toEqual(['reply', 'form', 'reply']);

      await sendComment();

      await waitFor(() =>
        expect(commentBodies()).toEqual([
          'Comment 1',
          'Comment 2',
          'Comment 3',
          `Comment ${NEW_ID}`,
        ])
      );
      expect(bodies).toEqual([
        { comment: `@user-2 ${COMMENT_DRAFT}`, spoiler: false },
      ]);
      expect(repliesToggle()).toHaveAccessibleName('3 replies');
      await waitForCardFocus(NEW_ID);
    });

    it('should put the focus in the new field once a draft is discarded for another form', async () => {
      await openThread(2);
      await draftComment(replyTo(1));

      await userEvent.click(replyTo(2));
      await answerDialog(DISCARD, 'Discard');
      await waitFor(() =>
        expect(form()).toHaveAccessibleName('Reply to User 2')
      );
      await loadedRichTextEditor();

      expect(screen.getByRole('textbox')).toHaveFocus();
      expect(screen.getByRole('textbox')).toHaveTextContent('@user-2');
    });

    it('should ask before the thread folds over a draft on one of its replies', async () => {
      await openThread(2);
      await draftComment(replyTo(2));

      await userEvent.click(repliesToggle());
      await answerDialog(DISCARD, 'Keep writing');

      expect(screen.getByRole('textbox'))
        .toHaveTextContent(COMMENT_DRAFT);
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(repliesToggle());
      await answerDialog(DISCARD, 'Discard');

      await waitFor(() => expect(commentBodies()).toEqual(['Comment 1']));
      expect(form()).toBeNull();
      expect(repliesToggle()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should fold under a draft on the comment on top, asking nothing', async () => {
      await openThread(2);
      await draftComment(replyTo(1));

      await userEvent.click(repliesToggle());

      await waitFor(() => expect(commentBodies()).toEqual(['Comment 1']));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('textbox'))
        .toHaveTextContent(COMMENT_DRAFT);
    });

    it.each(['Reply', 'Edit'])(
      "should ask Delete's own question alone when a reply goes with a draft of its %s",
      async (opener) => {
        recordSearches(REPLIED_COMMENT_REPLIES_URL, [
          commentResponse({ id: 2, variant: 'own' }),
          commentResponse({ id: 3 }),
        ]);
        renderThread(2);
        await userEvent.click(repliesToggle());
        await waitFor(() => expect(commentBodies()).toHaveLength(3));
        const card = within(commentCard(2));
        await draftComment(card.getByRole('button', { name: opener }));

        await userEvent.click(card.getByRole('button', { name: 'Delete' }));
        await answerDialog('Delete your comment?', 'Delete');
        await requestsLanded();

        expect(commentBodies()).toEqual(['Comment 1', 'Comment 3']);
        expect(form()).toBeNull();
        await waitNegativeClaim();
        expect(screen.queryByRole('dialog')).toBeNull();
      },
    );
  });
});
