import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { ListsByType } from '#lib/features/summary/_internal/ListsByType.ts';
import type { ListsType } from '#lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { OFFICIAL_MEDIA_LIST } from '#mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { OWN_MEDIA_LIST } from '#mocks/data/lists/OWN_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '#mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { SECOND_PERSONAL_MEDIA_LIST } from '#mocks/data/lists/SECOND_PERSONAL_MEDIA_LIST.ts';
import { MOVIE_PATH } from '#mocks/data/navigation/MOVIE_PATH.ts';
import { HereticListsMappedMock } from '#mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';
import { MATRIX } from '#mocks/data/media-actions/MATRIX.ts';
import { LIST_RESPONSE } from '#mocks/data/users/LIST_RESPONSE.ts';
import { LISTS_EXACT_URL } from '#mocks/data/users/LISTS_EXACT_URL.ts';
import { server } from '#mocks/server.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { captionTag } from '#test/beds/badges/captionTag.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { pendingSpinnersOf } from '#test/beds/feedback/pendingSpinnersOf.ts';
import { listRowNames } from '#test/beds/lists/listRowNames.ts';
import { movieListsPath } from '#test/beds/lists/movieListsPath.ts';
import { progressLinkList } from '#test/beds/lists/progressLinkList.ts';
import { avatarImage } from '#test/beds/media/avatarImage.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '#test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '#test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '#test/beds/subnav/isTriggerChanged.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ListsBlock from './ListsBlock.svelte';

// A fourth list of one type, past the three the block shows.
const FOURTH_PERSONAL_LIST: MediaListSummary = {
  ...SECOND_PERSONAL_MEDIA_LIST,
  id: 7890,
  key: 'list-7890',
  slug: 'one-too-many',
  name: 'One too many',
};

const BOTH_TYPES = {
  official: [OFFICIAL_MEDIA_LIST],
  personal: [PERSONAL_MEDIA_LIST],
};

function renderBlock(status: SectionStatus<ListsByType>) {
  return renderComponent(ListsBlock, {
    props: { status, target: MATRIX, urlOf: movieListsPath },
  });
}

// The box's link is the block's only one, and leads to every type's page.
function expectOnlySeeAll(box: HTMLElement) {
  const link = screen.getByRole('link');

  expect(box).toContainElement(link);
  expect(link).toHaveAccessibleName('See all lists');
  expect(link).toHaveAttribute('href', movieListsPath('all'));
}

type ListsOfType = Partial<
  Record<ListsType, ReadonlyArray<MediaListSummary>>
>;

type CountsOfType = Partial<Record<ListsType, number>>;

function renderLists(
  { official = [], personal = [] }: ListsOfType,
  counts: CountsOfType = {},
) {
  return renderBlock({
    kind: 'ready',
    data: {
      official: { lists: official, count: counts.official },
      personal: { lists: personal, count: counts.personal },
    },
  });
}

const OWNERLESS_LIST: MediaListSummary = {
  ...PERSONAL_MEDIA_LIST,
  user: { ...PERSONAL_MEDIA_LIST.user, slug: null },
};

beforeEach(() => {
  stubClientRects();
  openAt(MOVIE_PATH);
});

describe('component: ListsBlock', () => {
  it('should head the block Popular Lists', () => {
    renderLists(BOTH_TYPES);

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^Popular Lists$/);
  });

  it('should mark the block busy while the lists load', () => {
    renderBlock(LOADING_STATUS);

    expect(screen.getByRole('region', { name: 'Popular Lists' }))
      .toHaveAttribute('aria-busy', 'true');
  });

  it('should say the title is on no lists when there are none', () => {
    renderBlock({ kind: 'empty' });

    expect(screen.getByText('Not on any lists yet.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('should retry the lists once they fail', async () => {
    const retry = vi.fn();
    renderBlock({ kind: 'error', retry });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
  });

  it('should not spin beside the heading once the lists fail', () => {
    renderBlock(FAILED_STATUS);

    const block = screen.getByRole('region', { name: 'Popular Lists' });
    expect(pendingSpinnersOf(block)).toHaveLength(0);
    expect(block).toHaveAttribute('aria-busy', 'false');
  });

  describe('the type', () => {
    it('should show the official lists on a title that has some, the menu unlit', async () => {
      renderLists(BOTH_TYPES);

      expect(listRowNames()).toEqual([OFFICIAL_MEDIA_LIST.name]);
      expect(isTriggerChanged('Type: Official')).toBe(false);

      await openMenuByClick('Type: Official', 'Type');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Official',
        'Personal',
        'Mine',
      ]);
      expect(readCheckedMenuRow()).toBe('Official');
    });

    it('should set the menu in its own box under the title', () => {
      renderLists(BOTH_TYPES);

      expect(
        screen.getByRole('button', { name: 'Type: Official' })
          .closest('.lists-type-menu'),
      ).not.toBeNull();
    });

    it('should show the personal lists on a title with no official ones, the menu unlit', () => {
      renderLists({ personal: [PERSONAL_MEDIA_LIST] });

      expect(listRowNames()).toEqual([PERSONAL_MEDIA_LIST.name]);
      expect(isTriggerChanged('Type: Personal')).toBe(false);
    });

    it('should leave the menu unlit when the URL names Personal on a title with no official lists', () => {
      openAt(`${MOVIE_PATH}?lists=personal`);
      renderLists({ personal: [PERSONAL_MEDIA_LIST] });

      expect(isTriggerChanged('Type: Personal')).toBe(false);
    });

    it('should show the personal lists, the menu lit, when the URL names them on a title with official lists', () => {
      openAt(`${MOVIE_PATH}?lists=personal`);
      renderLists(BOTH_TYPES);

      expect(listRowNames()).toEqual([PERSONAL_MEDIA_LIST.name]);
      expect(isTriggerChanged('Type: Personal')).toBe(true);
    });

    it('should replace the URL with a picked type off the default and light the menu', async () => {
      followNavigations(MOVIE_PATH, '?actors=guest');
      renderLists(BOTH_TYPES);

      await openMenuByClick('Type: Official', 'Type');
      await pickMenuRadio('Personal');

      expectOneReplace();
      expect(lastReplace()).toBe(`${MOVIE_PATH}?actors=guest&lists=personal`);
      expect(
        await screen.findByRole('heading', { name: PERSONAL_MEDIA_LIST.name }),
      ).toBeInTheDocument();
      expect(listRowNames()).toEqual([PERSONAL_MEDIA_LIST.name]);
      expect(isTriggerChanged('Type: Personal')).toBe(true);
    });

    it('should take the type out of the URL when the default is picked', async () => {
      openAt(`${MOVIE_PATH}?lists=personal&actors=guest`);
      renderLists(BOTH_TYPES);

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('Official');

      expect(lastReplace()).toBe(`${MOVIE_PATH}?actors=guest`);
    });

    it('should put Official in the URL when it is picked on a title whose default is Personal', async () => {
      renderLists({ personal: [PERSONAL_MEDIA_LIST] });

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('Official');

      expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=official`);
    });

    it('should say the title is on no lists when the chosen type has none', () => {
      openAt(`${MOVIE_PATH}?lists=official`);
      renderLists({ personal: [PERSONAL_MEDIA_LIST] });

      expect(screen.getByText('Not on any lists yet.')).toBeInTheDocument();
      expect(listRowNames()).toEqual([]);
      expect(isTriggerChanged('Type: Official')).toBe(true);
    });

    // The state's class gives it a row's gap above, so the box clears the menu.
    it("should set the empty box in the rows' place, as a state standing in for them", () => {
      openAt(`${MOVIE_PATH}?lists=official`);
      renderLists({ personal: [PERSONAL_MEDIA_LIST] });

      expect(
        screen.getByText('Not on any lists yet.').closest(
          '.trakt-status-frame',
        ),
      ).toHaveClass('has-margin');
    });
  });

  describe('Mine', () => {
    // The default ids mock lists the Matrix in every List.
    it("should show the viewer's Lists that hold the title, the menu lit", async () => {
      openAt(`${MOVIE_PATH}?lists=me`);
      renderLists(BOTH_TYPES);

      expect(
        await screen.findByRole('heading', { name: LIST_RESPONSE.name }),
      ).toBeInTheDocument();
      expect(listRowNames()).toEqual([LIST_RESPONSE.name]);
      expect(isTriggerChanged('Type: Mine')).toBe(true);
    });

    it('should put Mine in the URL when it is picked', async () => {
      renderLists(BOTH_TYPES);

      await openMenuByClick('Type: Official', 'Type');
      await pickMenuRadio('Mine');

      expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=me`);
    });

    it.each(
      [
        { search: '', from: 'Official', to: 'Mine' },
        { search: '?lists=me', from: 'Mine', to: 'Official' },
      ] as const,
    )(
      'should keep the focus on the Type menu once $to is picked from $from',
      async ({ search, from, to }) => {
        followNavigations(MOVIE_PATH, search);
        renderLists(BOTH_TYPES);

        await openMenuByClick(`Type: ${from}`, 'Type');
        await pickMenuRadio(to);

        const trigger = await screen.findByRole('button', {
          name: `Type: ${to}`,
        });
        await waitFor(() => expect(trigger).toHaveFocus());
      },
    );

    it("should keep the menu and load in the rows' place while Mine's Lists load", () => {
      holdRequest({ method: 'get', url: LISTS_EXACT_URL });
      openAt(`${MOVIE_PATH}?lists=me`);
      const { container } = renderLists(BOTH_TYPES);

      const menu = screen.getByRole('button', { name: 'Type: Mine' });
      const busy = container.querySelector(
        '.list-rows-status [aria-busy="true"]',
      );
      expect(busy).not.toBeNull();
      expect(busy && follows(menu, busy)).toBe(true);
      expect(screen.queryByRole('link')).toBeNull();
    });

    it("should spin only beside the heading while Mine's Lists load", () => {
      holdRequest({ method: 'get', url: LISTS_EXACT_URL });
      openAt(`${MOVIE_PATH}?lists=me`);
      renderLists(BOTH_TYPES);

      const block = screen.getByRole('region', { name: 'Popular Lists' });
      const heading = screen.getByRole('heading', { level: 2 });
      expect(pendingSpinnerOf(heading)).not.toBeNull();
      expect(pendingSpinnersOf(block)).toHaveLength(1);
    });

    it('should spin only beside the heading once Mine is picked, until its Lists land', async () => {
      const mine = holdRequest({ method: 'get', url: LISTS_EXACT_URL });
      followNavigations(MOVIE_PATH);
      renderLists(BOTH_TYPES);

      await openMenuByClick('Type: Official', 'Type');
      await pickMenuRadio('Mine');
      await screen.findByRole('button', { name: 'Type: Mine' });

      const block = screen.getByRole('region', { name: 'Popular Lists' });
      expect(pendingSpinnerOf(screen.getByRole('heading', { level: 2 })))
        .not.toBeNull();
      expect(pendingSpinnersOf(block)).toHaveLength(1);

      mine.release();
      await screen.findByRole('heading', { name: LIST_RESPONSE.name });

      expect(pendingSpinnersOf(block)).toHaveLength(0);
    });

    it("should keep the menu and show the error box with retry in the rows' place when Mine's read fails", async () => {
      server.use(http.get(LISTS_EXACT_URL, notFound));
      openAt(`${MOVIE_PATH}?lists=me`);
      renderLists(BOTH_TYPES);

      const retry = await screen.findByRole('button', { name: 'Retry' });
      expect(follows(screen.getByRole('button', { name: 'Type: Mine' }), retry))
        .toBe(true);
    });

    it("should describe the retry of Mine's failed read by the block's heading", async () => {
      server.use(http.get(LISTS_EXACT_URL, notFound));
      openAt(`${MOVIE_PATH}?lists=me`);
      renderLists(BOTH_TYPES);

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toHaveAccessibleDescription('Popular Lists');
    });

    it("should switch back to a type once Mine's read fails", async () => {
      server.use(http.get(LISTS_EXACT_URL, notFound));
      followNavigations(MOVIE_PATH, '?lists=me');
      renderLists(BOTH_TYPES);
      await screen.findByRole('button', { name: 'Retry' });

      await openMenuByClick('Type: Mine', 'Type');
      await pickMenuRadio('Official');

      expect(
        await screen.findByRole('heading', { name: OFFICIAL_MEDIA_LIST.name }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
    });

    it("should say the title is on none of the viewer's Lists", async () => {
      openAt(`${MOVIE_PATH}?lists=me`);
      servePaged({ url: LISTS_EXACT_URL, body: [] });
      renderLists(BOTH_TYPES);

      expect(await screen.findByText('Not on any lists yet.'))
        .toBeInTheDocument();
      expect(listRowNames()).toEqual([]);
    });

    it('should read nothing of Mine until it is shown', async () => {
      const requests = await captureRequests(async () => {
        renderLists(BOTH_TYPES);
        await waitNegativeClaim();
      }, { pathIncludes: '/users/me/lists' });

      expect(requests).toEqual([]);
    });
  });

  describe('the link to the title lists page', () => {
    it("should count the shown type's lists and open its page", () => {
      renderLists(BOTH_TYPES, { official: 12, personal: 59822 });

      expect(screen.getByRole('link', { name: 'All 12 Lists' }))
        .toHaveAttribute('href', movieListsPath('official'));
    });

    it('should count the personal lists, grouped, when they are shown', () => {
      openAt(`${MOVIE_PATH}?lists=personal`);
      renderLists(BOTH_TYPES, { official: 12, personal: 59822 });

      expect(screen.getByRole('link', { name: 'All 59,822 Lists' }))
        .toHaveAttribute('href', movieListsPath('personal'));
    });

    it('should count one list in the singular', () => {
      renderLists(BOTH_TYPES, { official: 1 });

      expect(screen.getByRole('link', { name: 'All 1 List' }))
        .toBeInTheDocument();
    });

    it("should count Mine's Lists and open Mine's page", async () => {
      openAt(`${MOVIE_PATH}?lists=me`);
      renderLists(BOTH_TYPES);

      expect(await screen.findByRole('link', { name: 'All 1 List' }))
        .toHaveAttribute('href', movieListsPath('me'));
    });

    it('should read See all lists when the count is unknown', () => {
      renderLists(BOTH_TYPES);

      expect(screen.getByRole('link', { name: 'See all lists' }))
        .toHaveAttribute('href', movieListsPath('official'));
    });

    it('should link only every type, from the empty box, when the shown type has no lists', () => {
      openAt(`${MOVIE_PATH}?lists=official`);
      renderLists({ personal: [PERSONAL_MEDIA_LIST] }, { official: 0 });

      expectOnlySeeAll(screen.getByText('Not on any lists yet.'));
    });

    it('should link only every type, from the empty box, when the title is on none of Mine', async () => {
      openAt(`${MOVIE_PATH}?lists=me`);
      servePaged({ url: LISTS_EXACT_URL, body: [] });
      renderLists(BOTH_TYPES);

      expectOnlySeeAll(await screen.findByText('Not on any lists yet.'));
    });

    it('should show no link while the lists load', () => {
      renderBlock(LOADING_STATUS);

      expect(screen.queryByRole('link')).toBeNull();
    });
  });

  it('should show at most three lists of the chosen type, in order', () => {
    renderLists({
      personal: [
        PERSONAL_MEDIA_LIST,
        SECOND_PERSONAL_MEDIA_LIST,
        ...HereticListsMappedMock,
        FOURTH_PERSONAL_LIST,
      ],
    });

    expect(listRowNames()).toEqual([
      PERSONAL_MEDIA_LIST.name,
      SECOND_PERSONAL_MEDIA_LIST.name,
      ...HereticListsMappedMock.map(({ name }) => name),
    ]);
  });

  it('should link an official list to its official page', () => {
    renderLists({ official: [OFFICIAL_MEDIA_LIST] });

    expect(screen.getByRole('link', { name: OFFICIAL_MEDIA_LIST.name }))
      .toHaveAttribute('href', `/lists/official/${OFFICIAL_MEDIA_LIST.id}`);
  });

  it("should link a personal list to its owner's list page", () => {
    renderLists({ personal: [PERSONAL_MEDIA_LIST] });

    expect(screen.getByRole('link', { name: PERSONAL_MEDIA_LIST.name }))
      .toHaveAttribute(
        'href',
        `/users/${PERSONAL_MEDIA_LIST.user.slug}/lists/${PERSONAL_MEDIA_LIST.slug}`,
      );
  });

  it('should render a personal list plain when its owner has no slug', () => {
    renderLists({ personal: [OWNERLESS_LIST] });

    expect(screen.getByRole('heading', { name: PERSONAL_MEDIA_LIST.name }))
      .toBeInTheDocument();
    // The block's own link to the title lists page is the only one.
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href')))
      .toEqual([movieListsPath('personal')]);
  });

  it.each([
    {
      kind: 'an official',
      lists: { official: [OFFICIAL_MEDIA_LIST] },
      param: '2345',
    },
    {
      kind: 'a personal',
      lists: { personal: [PERSONAL_MEDIA_LIST] },
      param: 'harry_du_bois/5678',
    },
  ])(
    "should link $kind list to the viewer's progress narrowed to it",
    ({ lists, param }) => {
      const { container } = renderLists(lists);

      expect(progressLinkList(container)).toBe(param);
    },
  );

  it('should offer Share on a linked list', () => {
    renderLists({ personal: [PERSONAL_MEDIA_LIST] });

    expect(screen.getByRole('button', { name: 'Share "Silos"' }))
      .toBeInTheDocument();
  });

  it('should offer no actions on a personal list whose owner has no slug', () => {
    renderLists({ personal: [OWNERLESS_LIST] });

    expect(screen.queryByRole('button', { name: 'Share "Silos"' })).toBeNull();
  });

  it("should not link the owner's avatar", () => {
    const { container } = renderLists({ personal: [PERSONAL_MEDIA_LIST] });

    expect(avatarImage(container)?.closest('a')).toBeNull();
  });

  it("should tag the viewer's own list Me", async () => {
    const { userLoaded } = renderLists({ personal: [OWN_MEDIA_LIST] });
    await userLoaded;

    expect(captionTag('Me'))
      .toHaveAttribute('data-color', 'me');
  });

  it.each([
    { type: 'official', lists: { official: [OFFICIAL_MEDIA_LIST] } },
    { type: 'personal', lists: { personal: [PERSONAL_MEDIA_LIST] } },
  ])("should not tag another user's $type list Me", async ({ lists }) => {
    const { userLoaded } = renderLists(lists);
    await userLoaded;

    expect(screen.queryByText('Me')).toBeNull();
  });
});
