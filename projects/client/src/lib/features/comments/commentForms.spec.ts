import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { RouteId } from '$app/types';
import { MOVIE_COMMENTS_PATH } from '$mocks/data/navigation/MOVIE_COMMENTS_PATH.ts';
import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import CommentFormsHost from '$test/beds/comments/CommentFormsHost.svelte';
import { answerDialog } from '$test/beds/dialogs/answerDialog.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireUnload } from '$test/beds/url/fireUnload.ts';
import { guardNavigations } from '$test/beds/url/guardNavigations.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const PAGE_PATH = `${MOVIE_COMMENTS_PATH}?page=2`;
const NEXT_PAGE_PATH = `${MOVIE_COMMENTS_PATH}?page=3`;
const DRAFT = 'Not done yet';
const DISCARD = 'Discard your changes?';

const pressing = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }));

const field = () => screen.queryByRole('textbox', { name: 'Your comment' });
const cardOf = (id: number) =>
  within(screen.getByRole('article', { name: `Comment ${id}` }));
const question = () => screen.findByRole('dialog', { name: DISCARD });

function routeOf({ pathname }: URL): RouteId {
  if (pathname.startsWith('/comments/')) return '/(app)/comments/[id=integer]';
  if (pathname.endsWith('/comments')) {
    return '/(app)/movies/[slug=summarySlug]/comments';
  }
  return pathname.startsWith('/movies/')
    ? '/(app)/movies/[slug=summarySlug]'
    : '/(app)/dashboard';
}

function renderForms({ entries = [PAGE_PATH], cards = [1, 2] } = {}) {
  const tab = guardNavigations({
    entries,
    routeOf,
  });
  const onpick = vi.fn();
  const { rerender } = renderComponent(CommentFormsHost, {
    props: { cards, onpick },
  });

  return {
    ...tab,
    onpick,
    showCards: (cards: ReadonlyArray<number>) => rerender({ cards, onpick }),
  };
}

async function openForm(opener: string, text = '') {
  await userEvent.click(await screen.findByRole('button', { name: opener }));
  if (text) await userEvent.type(screen.getByRole('textbox'), text);
}

async function expectNoQuestion() {
  await waitNegativeClaim();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
}

const button = (name: string) => screen.getByRole('button', { name });

const NOTHING_TO_LOSE = [
  { state: 'with no draft', prepare: () => Promise.resolve() },
  {
    state: 'while the form sends',
    prepare: async () => {
      await userEvent.type(screen.getByRole('textbox'), DRAFT);
      await pressing('Post');
    },
  },
];

describe('context: commentForms', () => {
  describe('one form at a time', () => {
    it('should open a form, and close it by a second press on its opener', async () => {
      renderForms();

      await openForm('Add comment');
      const whileOpen = field();
      await pressing('Add comment');

      expect(whileOpen).not.toBeNull();
      expect(field()).not.toBeInTheDocument();
    });

    it('should close the open form as another opens, which the close leaves open', async () => {
      renderForms();

      await openForm('Reply to 1');
      await openForm('Edit 2');
      await waitNegativeClaim();

      expect(screen.getAllByRole('textbox')).toEqual([
        cardOf(2).getByRole('textbox'),
      ]);
    });

    it('should open the other form of the same card', async () => {
      renderForms();

      await openForm('Reply to 1', DRAFT);
      await openForm('Edit 1');
      await answerDialog(DISCARD, 'Discard');

      await waitFor(() => expect(field()).toHaveValue(''));
    });

    it('should close with the card it stands on, its draft too', async () => {
      const { showCards } = renderForms();
      await openForm('Reply to 1', DRAFT);

      await showCards([2]);
      await showCards([1, 2]);

      expect(field()).not.toBeInTheDocument();
      await expectNoQuestion();
    });
  });

  describe('the focus', () => {
    it('should go back to the opener of a form that is cancelled', async () => {
      renderForms();
      await openForm('Edit 2');

      await pressing('Cancel');

      await waitFor(() => expect(button('Edit 2')).toHaveFocus());
    });

    it('should go back to it once a draft is discarded', async () => {
      renderForms();
      await openForm('Reply to 1', DRAFT);

      await pressing('Cancel');
      await answerDialog(DISCARD, 'Discard');

      await waitFor(() => expect(button('Reply to 1')).toHaveFocus());
    });

    it('should go back to the one pressed last, after a question too', async () => {
      renderForms();
      await openForm('Reply to 1', DRAFT);
      await pressing('Edit 2');
      await answerDialog(DISCARD, 'Discard');

      await userEvent.click(await cardOf(2).findByText('Cancel'));

      await waitFor(() => expect(button('Edit 2')).toHaveFocus());
    });

    it('should go back to it from a form sent with no new card', async () => {
      renderForms();
      await openForm('Edit 2', DRAFT);

      await pressing('Accept edit');

      await waitFor(() => expect(button('Edit 2')).toHaveFocus());
    });
  });

  describe('sent', () => {
    it('should close the form unasked, the focus on its opener until the new card takes it', async () => {
      const { showCards } = renderForms();
      await openForm('Reply to 1', DRAFT);

      await pressing('Accept');
      await waitFor(() => expect(button('Reply to 1')).toHaveFocus());
      await showCards([1, 2, 9]);

      expect(button('Reply to 9')).toHaveFocus();
      expect(field()).not.toBeInTheDocument();
      await expectNoQuestion();
    });

    it('should leave the focus to a form opened before the new card shows', async () => {
      const { showCards } = renderForms();
      await openForm('Reply to 1', DRAFT);
      await pressing('Accept');

      await openForm('Reply to 1');
      await showCards([1, 2, 9]);

      expect(button('Reply to 1')).toHaveFocus();
      expect(screen.getAllByRole('textbox')).toHaveLength(1);
      await expectNoQuestion();
    });

    it('should give the new card no focus once the page has changed before it shows', async () => {
      const tab = renderForms({ entries: [PAGE_PATH] });
      await openForm('Reply to 1', DRAFT);
      await pressing('Accept');

      tab.follow(NEXT_PAGE_PATH);
      await tab.showCards([3]);
      tab.goBack();
      await tab.showCards([1, 2, 9]);

      expect(button('Reply to 9')).toBeInTheDocument();
      expect(document.body).toHaveFocus();
    });
  });

  // Each press that would take the form away, and what it leaves once it applied.
  const PRESSES = [
    {
      name: 'Cancel',
      opener: 'Reply to 1',
      press: 'Cancel',
      picks: 0,
      fields: 0,
    },
    {
      name: 'a second press on Add comment',
      opener: 'Add comment',
      press: 'Add comment',
      picks: 0,
      fields: 0,
    },
    {
      name: 'opening another form',
      opener: 'Add comment',
      press: 'Reply to 2',
      picks: 0,
      fields: 1,
    },
    {
      name: 'a pick over a form on a card',
      opener: 'Reply to 1',
      press: 'Pick',
      picks: 1,
      fields: 0,
    },
    {
      name: 'folding a thread over a form on its reply',
      opener: 'Edit 2',
      press: 'Fold over 2',
      picks: 1,
      fields: 0,
    },
  ];

  describe.each(PRESSES)('$name', ({ opener, press, picks, fields }) => {
    it('should ask over a draft, and apply once it is discarded', async () => {
      const { onpick } = renderForms();
      await openForm(opener, DRAFT);

      await pressing(press);
      await question();
      const whileAsking = onpick.mock.calls.length;
      await answerDialog(DISCARD, 'Discard');

      await waitFor(() =>
        expect(screen.queryAllByRole('textbox')).toHaveLength(fields)
      );
      expect(screen.queryByDisplayValue(DRAFT)).not.toBeInTheDocument();
      expect(whileAsking).toBe(0);
      expect(onpick).toHaveBeenCalledTimes(picks);
      await expectNoQuestion();
    });

    it('should leave the draft and apply nothing once the viewer keeps writing', async () => {
      const { onpick, shownPath } = renderForms();
      await openForm(opener, DRAFT);

      await pressing(press);
      await answerDialog(DISCARD, 'Keep writing');
      await waitNegativeClaim();

      expect(screen.getAllByRole('textbox')).toHaveLength(1);
      expect(field()).toHaveValue(DRAFT);
      expect(onpick).not.toHaveBeenCalled();
      expect(shownPath()).toBe(PAGE_PATH);
    });

    it.each(NOTHING_TO_LOSE)(
      'should ask nothing and apply $state',
      async ({ prepare }) => {
        const { onpick } = renderForms();
        await openForm(opener);
        await prepare();

        await pressing(press);

        expect(onpick).toHaveBeenCalledTimes(picks);
        expect(screen.queryAllByRole('textbox')).toHaveLength(fields);
        expect(screen.queryByDisplayValue(DRAFT)).not.toBeInTheDocument();
        await expectNoQuestion();
      },
    );
  });

  it.each([
    {
      name: "a pick, over a new comment's",
      opener: 'Add comment',
      press: 'Pick',
    },
    {
      name: "a fold, over one outside the thread's replies",
      opener: 'Reply to 1',
      press: 'Fold over 2',
    },
  ])('should keep the form and its draft through $name', async (
    { opener, press },
  ) => {
    const { onpick } = renderForms();
    await openForm(opener, DRAFT);

    await pressing(press);

    expect(onpick).toHaveBeenCalledOnce();
    await expectNoQuestion();
    expect(field()).toHaveValue(DRAFT);
  });

  type Tab = ReturnType<typeof renderForms>;

  // Each way to another address, from a page opened from the title's.
  const WAYS = [
    {
      name: 'a link away from the page',
      opener: 'Add comment',
      leave: ({ follow }: Tab) => follow('/movies/the-matrix-1999'),
      lands: '/movies/the-matrix-1999',
    },
    {
      name: "the app's own goto away from the page",
      opener: 'Reply to 1',
      leave: () => void goto(resolve('/dashboard')),
      lands: '/dashboard',
    },
    {
      name: 'Back away from the page',
      opener: 'Add comment',
      leave: ({ goBack }: Tab) => goBack(),
      lands: MOVIE_PATH,
    },
    {
      name: 'a page link, with the form on a card',
      opener: 'Edit 1',
      leave: ({ follow }: Tab) => follow(NEXT_PAGE_PATH),
      lands: NEXT_PAGE_PATH,
    },
    {
      name: 'Back to another page, with the form on a card',
      opener: 'Reply to 1',
      entries: [NEXT_PAGE_PATH, PAGE_PATH],
      leave: ({ goBack }: Tab) => goBack(),
      lands: NEXT_PAGE_PATH,
    },
    {
      name: "a link from one comment's page to another's",
      opener: 'Reply to 1',
      entries: ['/comments/1'],
      leave: ({ follow }: Tab) => follow('/comments/2'),
      lands: '/comments/2',
    },
  ];

  describe.each(WAYS)(
    '$name',
    ({ opener, leave, lands, entries = [MOVIE_PATH, PAGE_PATH] }) => {
      it('should ask once over a draft, and go there once it is discarded', async () => {
        const tab = renderForms({ entries });
        await openForm(opener, DRAFT);

        leave(tab);
        await question();
        const whileAsking = tab.shownPath();
        await answerDialog(DISCARD, 'Discard');

        await waitFor(() => expect(tab.shownPath()).toBe(lands));
        expect(whileAsking).toBe(entries.at(-1));
        expect(field()).not.toBeInTheDocument();
        await expectNoQuestion();
      });

      it('should leave the address, the draft and the focus once the viewer keeps writing', async () => {
        const tab = renderForms({ entries });
        await openForm(opener, DRAFT);

        leave(tab);
        await answerDialog(DISCARD, 'Keep writing');
        await waitNegativeClaim();

        expect(tab.shownPath()).toBe(entries.at(-1));
        expect(field()).toHaveValue(DRAFT);
        expect(field()).toHaveFocus();
      });

      it.each(NOTHING_TO_LOSE)(
        'should ask nothing $state',
        async ({ prepare }) => {
          const tab = renderForms({ entries });
          await openForm(opener);
          await prepare();

          leave(tab);

          expect(tab.shownPath()).toBe(lands);
          await expectNoQuestion();
          expect(field()).not.toBeInTheDocument();
        },
      );
    },
  );

  it('should go back in the history once a draft is discarded, not on to a new entry', async () => {
    const tab = renderForms({ entries: [MOVIE_PATH, PAGE_PATH] });
    await openForm('Add comment', DRAFT);

    tab.goBack();
    await answerDialog(DISCARD, 'Discard');
    await waitFor(() => expect(tab.shownPath()).toBe(MOVIE_PATH));
    window.history.go(1);

    expect(tab.shownPath()).toBe(PAGE_PATH);
    expect(goto).not.toHaveBeenCalled();
  });

  it('should keep the draft when Back is pressed again over the question', async () => {
    const tab = renderForms({ entries: [MOVIE_PATH, PAGE_PATH] });
    await openForm('Add comment', DRAFT);

    tab.goBack();
    await question();
    tab.goBack();

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    await expectNoQuestion();
    expect(tab.shownPath()).toBe(PAGE_PATH);
    expect(field()).toHaveValue(DRAFT);
  });

  it.each([
    {
      name: "a page link, over a new comment's",
      opener: 'Add comment',
      from: PAGE_PATH,
      move: ({ follow }: Tab) => follow(NEXT_PAGE_PATH),
      lands: NEXT_PAGE_PATH,
    },
    {
      name: 'a link to a place on the page',
      opener: 'Reply to 1',
      from: PAGE_PATH,
      move: ({ follow }: Tab) => follow(`${PAGE_PATH}#comments`),
      lands: PAGE_PATH,
    },
    {
      name: "the app's own goto to another search of the page",
      opener: 'Reply to 1',
      from: PAGE_PATH,
      move: () => void goto(resolve(NEXT_PAGE_PATH), { replaceState: true }),
      lands: NEXT_PAGE_PATH,
    },
    {
      name: "the app's own goto to the thread's own address",
      opener: 'Reply to 1',
      from: '/comments/2',
      move: () => void goto(resolve('/comments/1'), { replaceState: true }),
      lands: '/comments/1',
    },
  ])('should keep the form and its draft through $name', async (
    { opener, from, move, lands },
  ) => {
    const tab = renderForms({ entries: [from] });
    await openForm(opener, DRAFT);

    move(tab);

    expect(tab.shownPath()).toBe(lands);
    await expectNoQuestion();
    expect(field()).toHaveValue(DRAFT);
  });

  it("should ask nothing as the delete of a comment's page's top comment leaves it", async () => {
    const tab = renderForms({ entries: ['/comments/1'], cards: [1] });
    await openForm('Reply to 1', DRAFT);

    await tab.showCards([]);
    void goto(resolve(MOVIE_COMMENTS_PATH), { replaceState: true });

    expect(tab.shownPath()).toBe(MOVIE_COMMENTS_PATH);
    await expectNoQuestion();
  });

  it.each([
    { name: 'a reload or a closed tab', to: undefined },
    { name: 'a link out of the app', to: '/auth/logout' },
  ])('should let $name through', async ({ to }) => {
    renderForms();
    await openForm('Reply to 1', DRAFT);

    const isCancelled = fireUnload(to);

    expect(isCancelled).toBe(false);
    await expectNoQuestion();
    expect(field()).toHaveValue(DRAFT);
  });
});
