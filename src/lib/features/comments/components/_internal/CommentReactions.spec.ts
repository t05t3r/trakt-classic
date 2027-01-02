import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { FAILED_WRITE_TOAST } from '#mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { COMMENT_REACTION_URL } from '#mocks/data/comments/COMMENT_REACTION_URL.ts';
import { OWN_COMMENT_REACTIONS_URL } from '#mocks/data/users/OWN_COMMENT_REACTIONS_URL.ts';
import { server } from '#mocks/server.ts';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { buttonNames } from '#test/beds/dom/buttonNames.ts';
import { mountElement } from '#test/beds/dom/mountElement.ts';
import { toastMessages } from '#test/beds/feedback/toastMessages.ts';
import { closeFromOutside } from '#test/beds/menus/closeFromOutside.ts';
import { expectClosedOn } from '#test/beds/menus/expectClosedOn.ts';
import { expectPanelLeft } from '#test/beds/menus/expectPanelLeft.ts';
import { openDialogByClick } from '#test/beds/menus/openDialogByClick.ts';
import { placeElement } from '#test/beds/menus/placeElement.ts';
import { placeMenuTrigger } from '#test/beds/menus/placeMenuTrigger.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { serveOwnReactions } from '#test/beds/request/serveOwnReactions.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import CommentReactions from './CommentReactions.svelte';

const COMMENT = mediaComment({ id: 1, reactions: { like: 2, love: 5 } });

const setLayout = fakeLayouts({
  desktop: null,
  phone: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const button = (name: string) => screen.getByRole('button', { name });
// Its panel, which may be open beside it, names its rows as the group names its parts.
const reactionGroup = () =>
  assertDefined(
    document.querySelector<HTMLElement>('.trakt-reaction-group'),
    'The comment has no reaction group.',
  );
const part = (name: string) =>
  within(reactionGroup()).getByRole('button', { name });
const drawnNames = () =>
  buttonNames(
    assertDefined(
      document.querySelector<HTMLElement>('.trakt-comment-reactions'),
      'No reactions are drawn.',
    ),
  );
const reactButton = () => screen.getByRole('button', { name: /React$|^Your/ });
const panel = (name: string) => screen.queryByRole('dialog', { name });

async function renderReactions(
  comment: MediaComment = COMMENT,
  row?: HTMLElement,
) {
  const result = renderComponent(CommentReactions, { props: { comment, row } });
  await waitFor(() =>
    expect(reactButton()).not.toHaveAttribute('aria-disabled')
  );
  return result;
}

const openPanel = async (opener: string, name: string) =>
  within(await openDialogByClick(opener, name));

const openReact = () => openPanel('React', 'React');
const openAll = () => openPanel('All reactions', 'Reactions');

const holdReaction = (method: 'post' | 'delete' = 'post') =>
  holdRequest({ method, url: COMMENT_REACTION_URL });

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
});

describe('component: CommentReactions', () => {
  describe('the React button', () => {
    it('should open a panel of the seven kinds, in the order Trakt lists them', async () => {
      await renderReactions();

      const opened = await openReact();

      expect(button('React')).toHaveAttribute('aria-expanded', 'true');
      expect(opened.getByText('Add a reaction')).toBeInTheDocument();
      expect(
        opened.getByText('One reaction per comment; pick another to switch.'),
      )
        .toBeInTheDocument();
      expect(opened.getAllByRole('button').map((each) => each.ariaLabel))
        .toEqual([
          'Close',
          'Like',
          'Dislike',
          'Love',
          'Laugh',
          'Shocked',
          'Bravo',
          'Spoiler',
        ]);
    });

    it("should draw the viewer's own kind in its place, light it and say so in its name", async () => {
      serveOwnReactions([{ id: 1, type: 'love' }]);
      await renderReactions();

      const own = button('Your reaction: Love');

      expect(own).toHaveTextContent('❤️ Love');
      expect(own).toHaveAttribute('data-look', 'own');
    });

    it("should press the viewer's own kind alone in its panel", async () => {
      serveOwnReactions([{ id: 1, type: 'love' }]);
      await renderReactions();

      const opened = await openPanel('Your reaction: Love', 'React');

      expect(
        opened.getAllByRole('button', { pressed: true })
          .map((each) => each.ariaLabel),
      ).toEqual(['Love']);
    });

    it('should close its panel on Close and take the focus back', async () => {
      await renderReactions();
      const opened = await openReact();

      await userEvent.click(opened.getByRole('button', { name: 'Close' }));

      await expectClosedOn(() => panel('React'), () => button('React'));
    });

    it('should react with a pick, close the panel and keep the focus, busy until the answer', async () => {
      await renderReactions();
      const write = holdReaction();
      const opened = await openReact();
      serveOwnReactions([{ id: 1, type: 'laugh' }]);

      await userEvent.click(opened.getByRole('button', { name: 'Laugh' }));
      await write.requested;

      await expectClosedOn(
        () => panel('React'),
        () => button('Your reaction: Laugh'),
      );
      expect(button('Your reaction: Laugh'))
        .toHaveAttribute('aria-busy', 'true');
      expect(part('Laugh, 1')).toHaveAttribute('aria-pressed', 'true');
      // The panel's own button left with it, so no part is busy for it.
      expect(part('Laugh, 1')).not.toHaveAttribute('aria-busy');

      write.release();
      await waitFor(() =>
        expect(button('Your reaction: Laugh')).not.toHaveAttribute('aria-busy')
      );
    });
  });

  describe('the group', () => {
    it('should hold a part for each kind that has a count, most first, then "more"', async () => {
      await renderReactions();

      expect(drawnNames())
        .toEqual(['React', 'Love, 5', 'Like, 2', 'All reactions']);
    });

    it('should show the name of "more" in a tooltip', async () => {
      await renderReactions();

      expect(await hoverTooltipLines(button('All reactions')))
        .toEqual(['All reactions']);
    });

    it('should keep equal counts in the order Trakt lists the kinds', async () => {
      await renderReactions(
        mediaComment({ id: 1, reactions: { bravo: 3, like: 3, laugh: 4 } }),
      );

      expect(drawnNames())
        .toEqual(['React', 'Laugh, 4', 'Like, 3', 'Bravo, 3', 'All reactions']);
    });

    it('should not show on a comment with no reactions', async () => {
      await renderReactions(mediaComment({ id: 1 }));

      expect(drawnNames()).toEqual(['React']);
    });

    it('should hold at most the four kinds with the highest counts on a phone', async () => {
      setLayout('phone');
      await renderReactions(
        mediaComment({
          id: 1,
          reactions: { like: 1, dislike: 6, love: 5, laugh: 4, shocked: 3 },
        }),
      );

      expect(drawnNames()).toEqual([
        'React',
        'Dislike, 6',
        'Love, 5',
        'Laugh, 4',
        'Shocked, 3',
        'All reactions',
      ]);
    });

    it('should react with a press on a part, busy with the React button, and move no part', async () => {
      await renderReactions(
        mediaComment({ id: 1, reactions: { love: 5, like: 5 } }),
      );
      const write = holdReaction();

      await userEvent.click(part('Love, 5'));
      await write.requested;

      expect(drawnNames()).toEqual([
        'Your reaction: Love',
        'Like, 5',
        'Love, 6',
        'All reactions',
      ]);
      expect(part('Love, 6')).toHaveAttribute('aria-pressed', 'true');
      expect(part('Love, 6')).toHaveAttribute('aria-busy', 'true');
      expect(part('Love, 6')).toHaveFocus();
      expect(part('Like, 5')).toHaveAttribute('aria-pressed', 'false');
      expect(part('Like, 5')).not.toHaveAttribute('aria-busy');
      expect(button('Your reaction: Love'))
        .toHaveAttribute('aria-busy', 'true');

      write.release();
      await waitFor(() =>
        expect(part('Love, 6')).not.toHaveAttribute('aria-busy')
      );
    });

    it('should refuse a second press while one is pending, and leave the first part busy', async () => {
      await renderReactions();
      const writes = recordWrites();
      const write = holdReaction();
      await userEvent.click(part('Love, 5'));
      await write.requested;

      await userEvent.click(part('Like, 2'));
      await waitNegativeClaim();

      expect(writes).toEqual(['POST /comments/1/reactions/love']);
      expect(part('Like, 2')).not.toHaveAttribute('aria-busy');
      expect(part('Love, 6')).toHaveAttribute('aria-busy', 'true');
      write.release();
    });

    it("should take the viewer's own back with a press on its part", async () => {
      serveOwnReactions([{ id: 1, type: 'like' }]);
      await renderReactions();
      const write = holdReaction('delete');

      await userEvent.click(part('Like, 2'));
      await write.requested;

      expect(part('Like, 1')).toHaveAttribute('aria-pressed', 'false');
      expect(button('React')).not.toHaveAttribute('data-look');
      write.release();
    });

    it('should go back to what it was on a failure, and say so', async () => {
      await renderReactions();
      server.use(
        http.post(
          COMMENT_REACTION_URL,
          () => new HttpResponse(null, { status: 500 }),
        ),
      );

      await userEvent.click(part('Love, 5'));

      await waitFor(async () =>
        expect(await toastMessages()).toEqual([FAILED_WRITE_TOAST])
      );
      expect(drawnNames())
        .toEqual(['React', 'Love, 5', 'Like, 2', 'All reactions']);
      expect(part('Love, 5')).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('the Reactions panel', () => {
    it('should name the sum and hold a row for each of the seven kinds, by count as in the group', async () => {
      serveOwnReactions([{ id: 1, type: 'love' }]);
      await renderReactions();

      const opened = await openAll();

      expect(opened.getByText('7 reactions')).toBeInTheDocument();
      expect(
        opened.getByText('Pick one to react, or yours again to take it back.'),
      ).toBeInTheDocument();
      expect(opened.getAllByRole('button').map((each) => each.ariaLabel))
        .toEqual([
          'Close',
          'Love, 5, your reaction',
          'Like, 2',
          'Dislike, 0',
          'Laugh, 0',
          'Shocked, 0',
          'Bravo, 0',
          'Spoiler, 0',
        ]);
      expect(opened.getByRole('button', { pressed: true }))
        .toHaveAccessibleName('Love, 5, your reaction');
    });

    it('should name a sum of one in the singular', async () => {
      await renderReactions(mediaComment({ id: 1, reactions: { like: 1 } }));

      const opened = await openAll();

      expect(opened.getByText('1 reaction')).toBeInTheDocument();
    });

    // The fill's length is CSS that reads this share.
    it("should give each row's bar its share of the sum", async () => {
      await renderReactions(
        mediaComment({ id: 1, reactions: { like: 3, love: 1 } }),
      );

      const opened = await openAll();
      const shareOf = (name: string) =>
        opened.getByRole('button', { name })
          .querySelector<HTMLElement>('.reaction-bar')
          ?.style.getPropertyValue('--reaction-share');

      expect(shareOf('Like, 3')).toBe('75%');
      expect(shareOf('Laugh, 0')).toBe('0%');
    });

    it('should mark a kind with no reactions, which can be pressed as the others', async () => {
      await renderReactions();
      const opened = await openAll();
      const none = opened.getByRole('button', { name: 'Bravo, 0' });

      expect(none).toHaveClass('is-none');
      expect(opened.getByRole('button', { name: 'Like, 2' }))
        .not.toHaveClass('is-none');
      serveOwnReactions([{ id: 1, type: 'bravo' }]);

      await userEvent.click(none);

      expect(await screen.findByRole('button', { name: 'Bravo, 1' }))
        .toHaveAttribute('aria-pressed', 'true');
    });

    it('should close on a pick and give the focus back to "more"', async () => {
      await renderReactions();
      const opened = await openAll();
      serveOwnReactions([{ id: 1, type: 'like' }]);

      await userEvent.click(opened.getByRole('button', { name: 'Like, 2' }));

      await expectClosedOn(
        () => panel('Reactions'),
        () => button('All reactions'),
      );
      await waitFor(() => expect(button('Your reaction: Like')).toBeVisible());
      expect(button('All reactions')).toHaveFocus();
    });

    it('should close on a press on a part, which takes the focus and reacts', async () => {
      await renderReactions();
      await openAll();
      serveOwnReactions([{ id: 1, type: 'like' }]);

      await closeFromOutside(() => panel('Reactions'), part('Like, 2'));

      expect(part('Like, 2')).toHaveFocus();

      await userEvent.click(part('Like, 2'));

      await waitFor(() => expect(part('Like, 3')).toHaveFocus());
    });
  });

  describe('the place of the panels, above', () => {
    // The bed's panels are 210 wide in a view of 375.
    const renderPlaced = async () => {
      const row = mountElement('div');
      await renderReactions(COMMENT, row);
      placeMenuTrigger(row, { left: 10, width: 355 });
      placeElement(button('React'), { left: 20, width: 80 });
      placeElement(reactionGroup(), { left: 115, width: 130 });
      placeElement(button('All reactions'), { left: 215, width: 30 });
    };

    it.each(
      [
        { opener: 'React', name: 'React', layout: 'desktop', left: 20 },
        {
          opener: 'All reactions',
          name: 'Reactions',
          layout: 'desktop',
          left: 115,
        },
        { opener: 'React', name: 'React', layout: 'phone', left: 155 },
        {
          opener: 'All reactions',
          name: 'Reactions',
          layout: 'phone',
          left: 155,
        },
      ] as const,
    )(
      'should start $name where its button or its group does, and end it with the row on a phone, here at $left on a $layout',
      async ({ opener, name, layout, left }) => {
        setLayout(layout);
        await renderPlaced();

        await openPanel(opener, name);

        const opened = screen.getByRole('dialog', { name });
        await expectPanelLeft(opened, left);
        expect(opened).toHaveAttribute('data-side', 'top');
      },
    );

    it("should take the reaction panel's own width", async () => {
      await renderReactions();
      await openReact();

      expect(
        screen.getByRole('dialog', { name: 'React' })
          .style.getPropertyValue('--popover-width'),
      ).toBe('var(--reaction-panel-width)');
    });
  });

  describe('the focus, once its control has left', () => {
    const OWN_LIKE = { id: 1, type: 'like' } as const;

    it("should go to the React button from the viewer's own part, the last of the group", async () => {
      serveOwnReactions([OWN_LIKE]);
      await renderReactions(mediaComment({ id: 1, reactions: { like: 1 } }));
      serveOwnReactions([]);

      await userEvent.click(part('Like, 1'));

      await waitFor(() => expect(button('React')).toHaveFocus());
      expect(screen.queryByRole('button', { name: 'All reactions' }))
        .toBeNull();
    });

    it("should go to the React button from the viewer's own part, others staying", async () => {
      serveOwnReactions([OWN_LIKE]);
      await renderReactions(
        mediaComment({ id: 1, reactions: { like: 1, love: 5 } }),
      );
      serveOwnReactions([]);

      await userEvent.click(part('Like, 1'));

      await waitFor(() => expect(button('React')).toHaveFocus());
      expect(drawnNames())
        .toEqual(['React', 'Love, 5', 'All reactions']);
    });

    it('should go to the React button from the Reactions panel, whose "more" left', async () => {
      serveOwnReactions([OWN_LIKE]);
      await renderReactions(mediaComment({ id: 1, reactions: { like: 1 } }));
      const opened = await openAll();
      serveOwnReactions([]);

      await userEvent.click(
        opened.getByRole('button', { name: 'Like, 1, your reaction' }),
      );

      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'All reactions' }))
          .toBeNull()
      );
      await expectClosedOn(() => panel('Reactions'), () => button('React'));
    });

    it('should go to the React button once a failure takes a new part back', async () => {
      await renderReactions(mediaComment({ id: 1, reactions: { love: 5 } }));
      const write = holdRequest({
        method: 'post',
        url: COMMENT_REACTION_URL,
        answer: () => new HttpResponse(null, { status: 500 }),
      });
      const opened = await openReact();
      await userEvent.click(opened.getByRole('button', { name: 'Like' }));
      await write.requested;
      part('Like, 1').focus();

      write.release();

      await waitFor(() => expect(button('React')).toHaveFocus());
    });
  });

  describe("while the viewer's own reactions are not known", () => {
    it('should be inert, keep its place and take the focus, with no reason', async () => {
      const read = holdRequest({
        method: 'get',
        url: OWN_COMMENT_REACTIONS_URL,
      });
      const { container } = renderComponent(CommentReactions, {
        props: { comment: COMMENT, row: undefined },
      });
      await read.requested;
      const writes = recordWrites();

      for (const control of within(container).getAllByRole('button')) {
        await userEvent.click(control);

        expect(control).toHaveAttribute('aria-disabled', 'true');
        expect(control.className).toMatch(/is-blocked|is-inert/);
        expect(control).toHaveFocus();
      }
      expect(drawnNames())
        .toEqual(['React', 'Love, 5', 'Like, 2', 'All reactions']);
      expect(screen.queryByRole('dialog')).toBeNull();

      read.release();
      await waitFor(() =>
        expect(
          within(container).getAllByRole('button').map((control) =>
            control.ariaDisabled
          ),
        ).toEqual([null, null, null, null])
      );
      expect(writes).toEqual([]);
    });

    it('should open the React panel after a failed read, and read again on a pick', async () => {
      failOnce(OWN_COMMENT_REACTIONS_URL);
      await renderReactions();
      const opened = await openReact();
      const writes = recordWrites();
      const read = holdRequest({
        method: 'get',
        url: OWN_COMMENT_REACTIONS_URL,
      });

      await userEvent.click(opened.getByRole('button', { name: 'Like' }));
      await read.requested;
      read.release();

      await expectClosedOn(() => panel('React'), () => button('React'));
      expect(writes).toEqual([]);
    });
  });
});
