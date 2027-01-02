import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { OwnerlessListSummaryResponseMock } from '#mocks/data/lists/response/OwnerlessListSummaryResponseMock.ts';
import { DEVS } from '#mocks/data/media-actions/DEVS.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { MATRIX } from '#mocks/data/media-actions/MATRIX.ts';
import { SILO } from '#mocks/data/media-actions/SILO.ts';
import { WATCHLIST_URL } from '#mocks/data/sync/WATCHLIST_URL.ts';
import { COLLABORATIONS_URL } from '#mocks/data/users/COLLABORATIONS_URL.ts';
import { LIST_RESPONSE } from '#mocks/data/users/LIST_RESPONSE.ts';
import { WATCH_NEXT_ITEMS_URL } from '#mocks/data/users/WATCH_NEXT_ITEMS_URL.ts';
import { WATCH_NEXT_LIST_ID } from '#mocks/data/users/WATCH_NEXT_LIST_ID.ts';
import { listItemsUrl } from '#mocks/data/users/listItemsUrl.ts';
import { LISTS_EXACT_URL } from '#mocks/data/users/LISTS_EXACT_URL.ts';
import { SHARED_LIST_RESPONSE } from '#mocks/data/users/SHARED_LIST_RESPONSE.ts';
import { SECOND_LIST_RESPONSE } from '#mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { WATCH_NEXT_LIST_RESPONSE } from '#mocks/data/users/WATCH_NEXT_LIST_RESPONSE.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { requestsLanded } from '#test/beds/request/fetchWatch.ts';
import { controlResize } from '#test/beds/resize/controlResize.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { pendingSpinnersOf } from '#test/beds/feedback/pendingSpinnersOf.ts';
import { emulateFocusVisible } from '#test/beds/focus/emulateFocusVisible.ts';
import ListMenuHost from '#test/beds/media-actions/ListMenuHost.svelte';
import { expectClosedOn } from '#test/beds/menus/expectClosedOn.ts';
import { expectPanelLeft } from '#test/beds/menus/expectPanelLeft.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { openDialogFromKeyboard } from '#test/beds/menus/openDialogFromKeyboard.ts';
import { placeElement } from '#test/beds/menus/placeElement.ts';
import { placeMenuTrigger } from '#test/beds/menus/placeMenuTrigger.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdPost } from '#test/beds/request/holdPost.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { serveEmptyWatchNext } from '#test/beds/request/serveEmptyWatchNext.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { ListResponse } from '@trakt/api';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function serveLists() {
  servePaged({
    url: LISTS_EXACT_URL,
    body: [LIST_RESPONSE, WATCH_NEXT_LIST_RESPONSE],
  });
  servePaged({ url: COLLABORATIONS_URL, body: [] });
  serveEmptyWatchNext();
}

const row = (name: string) => screen.getByRole('checkbox', { name });
const watchlistRow = () => row('Watchlist');

// An unknown row also reads aria-checked false, so wait for its spinner to go.
const settledRow = async (name: string, checked: boolean) => {
  await waitFor(() => {
    expect(row(name)).toHaveAttribute('aria-checked', String(checked));
    expect(pendingSpinnerOf(row(name))).toBeNull();
  });
  return row(name);
};

const rowNames = () =>
  screen.getAllByRole('checkbox').map((row) => row.textContent?.trim());

const button = (name: string) => screen.getByRole('button', { name });
const searchButton = () => button('Filter lists');
const field = () => screen.queryByRole('textbox', { name: 'Filter lists' });

const openSearch = async () => {
  await userEvent.click(searchButton());
  await waitFor(() => expect(field()).toHaveFocus());
};

// The menu holds a second status, for its no-match line, outside the rows.
const loadingStatus = (menu: HTMLElement) =>
  within(within(menu).getByRole('list')).getByRole('status');

const trigger = () => screen.findByRole('button', { name: 'Lists' });
const dialog = () => screen.queryByRole('dialog', { name: 'Add to lists' });

async function openMenu() {
  await userEvent.click(await trigger());
  return screen.findByRole('dialog', { name: 'Add to lists' });
}

const openFromKeyboard = async () =>
  openDialogFromKeyboard({
    trigger: await trigger(),
    dialog: 'Add to lists',
    focused: 'Filter lists',
  });

describe('component: ListMenu', () => {
  beforeEach(() => {
    stubClientRects();
    serveLists();
  });

  describe('its popover', () => {
    // Safari drops the list role of a list with no markers unless it is explicit.
    it('should keep an explicit list role on the rows in the menu', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();

      expect(within(menu).getByRole('list')).toHaveAttribute('role', 'list');
    });

    it('should open from a trigger that says it opens a dialog', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });

      expect(await trigger()).toHaveAttribute('aria-haspopup', 'dialog');
      expect(await openMenu()).toBeVisible();
    });

    it.each(
      [
        { from: 'desktop', to: 'mobile' },
        { from: 'mobile', to: 'desktop' },
      ] as const,
    )(
      'should stay open as the layout goes from $from to $to',
      async ({ from, to }) => {
        setLayout(from);
        renderComponent(ListMenuHost, { props: MATRIX });
        const menu = await openMenu();

        setLayout(to);
        await waitNegativeClaim();

        expect(dialog()).toBe(menu);
        expect(menu).toBeVisible();
        expect(await trigger()).toHaveAttribute('aria-expanded', 'true');
      },
    );

    it('should start at its trigger, at a width of its own', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      placeMenuTrigger(await trigger(), { left: 50, width: 30 });

      const menu = await openMenu();

      await expectPanelLeft(menu, 50);
      expect(menu.style.getPropertyValue('--popover-width'))
        .toBe('var(--list-menu-width)');
    });

    it('should focus its first control as it opens', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();

      await waitFor(() => expect(searchButton()).toHaveFocus());
    });

    it.each([
      { by: 'the ×', close: () => userEvent.click(button('Close')) },
      { by: 'Escape', close: () => userEvent.keyboard('{Escape}') },
      {
        by: 'Escape with the search open',
        close: async () => {
          await openSearch();
          await userEvent.keyboard('heist{Escape}');
        },
      },
    ])('should close on $by and focus its trigger', async ({ close }) => {
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();
      await waitFor(() => expect(searchButton()).toHaveFocus());

      await close();

      await expectClosedOn(dialog, trigger);
    });

    it('should close on one Escape when it opened from the keyboard', async () => {
      emulateFocusVisible();
      renderComponent(ListMenuHost, { props: MATRIX });
      await openFromKeyboard();
      await waitFor(() =>
        expect(searchButton()).toHaveAccessibleDescription('Filter lists')
      );
      expect(searchButton()).toHaveFocus();

      await userEvent.keyboard('{Escape}');

      await expectClosedOn(dialog, trigger);
    });

    it('should keep Tab inside from its last arrow and its first button, their tooltips open', async () => {
      emulateFocusVisible();
      renderComponent(ListMenuHost, { props: MATRIX });
      await openFromKeyboard();
      await settledRow('Watchlist', true);
      await requestsLanded();
      const lastArrow = assertDefined(screen.getAllByRole('link').at(-1));
      lastArrow.focus();
      await waitFor(() => expect(lastArrow).toHaveAccessibleDescription());

      await userEvent.tab();

      expect(searchButton()).toHaveFocus();
      await waitFor(() =>
        expect(searchButton()).toHaveAccessibleDescription('Filter lists')
      );

      await userEvent.tab({ shift: true });

      expect(lastArrow).toHaveFocus();
    });

    it('should focus the field as the search opens, and the button as it closes', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();

      await openSearch();
      expect(field()).toHaveAttribute('placeholder', 'Filter lists');
      expect(searchButton()).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(searchButton());

      expect(field()).not.toBeInTheDocument();
      expect(searchButton()).toHaveFocus();
      expect(searchButton()).toHaveAttribute('aria-expanded', 'false');
      expect(menu).toBeVisible();
    });
  });

  describe('its rows', () => {
    it('should list Watchlist first, then the personal lists, each ticked from its store', async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();

      await waitFor(() => {
        expect(pendingSpinnerOf(menu)).toBeNull();
        expect(
          screen.getAllByRole('checkbox').map((row) => [
            row.textContent?.trim(),
            row.getAttribute('aria-checked'),
          ]),
        ).toEqual([
          ['Watchlist', 'true'],
          ['My personal list', 'true'],
          ['Watch next', 'false'],
        ]);
      });
    });

    it('should show one row under Watchlist, announced as loading, while the lists load', async () => {
      holdRequest({
        method: 'get',
        url: LISTS_EXACT_URL,
      });
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await waitFor(() =>
        expect(watchlistRow()).toHaveAttribute('aria-checked', 'true')
      );

      expect(screen.getAllByRole('checkbox')).toEqual([watchlistRow()]);
      expect(pendingSpinnersOf(menu)).toHaveLength(0);
      const status = loadingStatus(menu);
      expect(follows(watchlistRow(), status)).toBe(true);
      expect(watchlistRow()).not.toContainElement(status);
      expect(status).toHaveTextContent('Loading lists…');
    });

    it.each([
      {
        name: 'Watch next',
        target: MATRIX,
        checked: false,
        write: `POST /users/me/lists/${WATCH_NEXT_LIST_ID}/items`,
      },
      {
        name: 'My personal list',
        target: MATRIX,
        checked: true,
        write: `POST /users/me/lists/${LIST_RESPONSE.ids.trakt}/items/remove`,
      },
      {
        name: 'Watchlist',
        // Off the watchlist mock.
        target: DEVS,
        checked: false,
        write: 'POST /sync/watchlist',
      },
      {
        name: 'Watchlist',
        target: MATRIX,
        checked: true,
        write: 'POST /sync/watchlist/remove',
      },
    ])(
      'should send $write from $name when checked is $checked, and stay open',
      async ({ name, target, checked, write }) => {
        const writes = recordWrites();
        renderComponent(ListMenuHost, { props: target });
        const menu = await openMenu();

        await userEvent.click(await settledRow(name, checked));

        await waitFor(() => expect(writes).toEqual([write]));
        expect(menu).toBeVisible();
      },
    );

    it.each([
      {
        name: 'Watch next',
        url: WATCH_NEXT_ITEMS_URL,
      },
      {
        name: 'Watchlist',
        url: WATCHLIST_URL,
      },
    ])(
      'should ignore a click on $name while its state is unknown',
      async ({ name, url }) => {
        const known = holdRequest({
          method: 'get',
          url,
          answer: () => pagedResponse({ body: [] }),
        });
        const writes = recordWrites();
        renderComponent(ListMenuHost, { props: MATRIX });
        const menu = await openMenu();
        const unknownRow = await screen.findByRole('checkbox', {
          name,
        });

        await userEvent.click(unknownRow);

        expect(unknownRow).toHaveAttribute('aria-checked', 'false');
        expect(pendingSpinnerOf(unknownRow)).not.toBeNull();
        expect(menu).toBeVisible();
        known.release();
        await settledRow(name, false);
        await waitNegativeClaim();
        expect(writes).toEqual([]);
      },
    );

    it('should flip a row on click, before its write lands', async () => {
      const write = holdPost(listItemsUrl(WATCH_NEXT_LIST_ID));
      const writes = recordWrites();
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();

      await userEvent.click(await settledRow('Watch next', false));

      await waitFor(() =>
        expect(row('Watch next')).toHaveAttribute('aria-checked', 'true')
      );
      expect(writes).toEqual([
        `POST /users/me/lists/${WATCH_NEXT_LIST_ID}/items`,
      ]);

      // Its items read still lists nothing, so false again means it settled.
      write.release();
      await settledRow('Watch next', false);
    });

    it("should keep the clicked row's element while its toggle refetches the lists", async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();
      await settledRow('Watch next', false);
      // The refetch puts a new list first, so the clicked row's index moves.
      servePaged({
        url: LISTS_EXACT_URL,
        body: [
          SECOND_LIST_RESPONSE,
          LIST_RESPONSE,
          WATCH_NEXT_LIST_RESPONSE,
        ],
      });

      const before = await settledRow('My personal list', true);
      await userEvent.click(before);
      await screen.findByRole('checkbox', {
        name: SECOND_LIST_RESPONSE.name,
      });

      expect(row('My personal list')).toBe(before);
      // Its items read lists the Matrix, so true again means the write settled.
      await settledRow('My personal list', true);
    });
  });

  describe('its groups', () => {
    const headings = () =>
      screen.getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent);
    const groupRows = (name: string) =>
      within(screen.getByRole('list', { name })).getAllByRole('checkbox')
        .map((row) => row.textContent?.trim());
    const serveCollaborations = (...body: ReadonlyArray<ListResponse>) =>
      servePaged({ url: COLLABORATIONS_URL, body });

    it('should put the lists the viewer collaborates on under a heading of their own', async () => {
      serveCollaborations(SHARED_LIST_RESPONSE);
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();
      await settledRow(SHARED_LIST_RESPONSE.name, true);
      await requestsLanded();

      expect(headings()).toEqual(['Your lists', 'Collaborating']);
      expect(groupRows('Your lists'))
        .toEqual(['Watchlist', 'My personal list', 'Watch next']);
      expect(groupRows('Collaborating')).toEqual([SHARED_LIST_RESPONSE.name]);
    });

    it('should leave out a list whose owner has no slug, and its heading and its count with it', async () => {
      serveCollaborations(OwnerlessListSummaryResponseMock);
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await waitFor(() => expect(menu).toHaveTextContent('On 2 of 3'));

      expect(headings()).toEqual(['Your lists']);
      expect(rowNames()).toEqual([
        'Watchlist',
        'My personal list',
        'Watch next',
      ]);
    });

    it('should give each kind of list its icon', async () => {
      servePaged({
        url: LISTS_EXACT_URL,
        body: [
          { ...LIST_RESPONSE, privacy: 'private' },
          { ...WATCH_NEXT_LIST_RESPONSE, privacy: 'friends' },
        ],
      });
      serveCollaborations(SHARED_LIST_RESPONSE);
      // On none of them, so no row has a tick beside its icon.
      renderComponent(ListMenuHost, { props: DEVS });
      await openMenu();
      const iconOf = async (name: string) =>
        glyphClasses(await settledRow(name, false));

      expect(await iconOf('Watchlist'))
        .toEqual([expect.stringContaining('tabler-icon-bookmark')]);
      expect(await iconOf('My personal list'))
        .toEqual([expect.stringContaining('tabler-icon-lock')]);
      expect(await iconOf('Watch next'))
        .toEqual([expect.stringMatching(/tabler-icon-list(\s|$)/)]);
      expect(await iconOf(SHARED_LIST_RESPONSE.name))
        .toEqual([expect.stringContaining('tabler-icon-users')]);
    });

    it("should link each row's arrow to its list, in a new tab, as its tooltip says", async () => {
      serveCollaborations(SHARED_LIST_RESPONSE);
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();
      await settledRow(SHARED_LIST_RESPONSE.name, true);
      await requestsLanded();

      const arrows = screen.getAllByRole('link');
      expect(
        arrows.map((arrow) => [
          arrow.getAttribute('aria-label'),
          arrow.getAttribute('href'),
          arrow.getAttribute('target'),
        ]),
      ).toEqual([
        ['Open Watchlist in a new tab', '/users/me/watchlist', '_blank'],
        [
          'Open My personal list in a new tab',
          `/users/me/lists/${LIST_RESPONSE.ids.slug}`,
          '_blank',
        ],
        [
          'Open Watch next in a new tab',
          '/users/me/lists/watch-next',
          '_blank',
        ],
        [
          'Open Precinct 41 Movie Nights in a new tab',
          `/users/${SHARED_LIST_RESPONSE.user.ids.slug}/lists/precinct-41-movie-nights`,
          '_blank',
        ],
      ]);
      const arrow = screen.getByRole('link', {
        name: 'Open Watch next in a new tab',
      });
      await userEvent.hover(arrow);
      await waitFor(() =>
        expect(arrow)
          .toHaveAccessibleDescription('Open Watch next in a new tab')
      );
    });

    it.each([
      { target: SILO, checked: false, path: 'items' },
      { target: MATRIX, checked: true, path: 'items/remove' },
    ])(
      "should send a write from a collaborating list's row to its owner's $path",
      async ({ target, checked, path }) => {
        serveCollaborations(SHARED_LIST_RESPONSE);
        const writes = recordWrites();
        renderComponent(ListMenuHost, { props: target });
        await openMenu();

        await userEvent.click(
          await settledRow(SHARED_LIST_RESPONSE.name, checked),
        );

        const { user, ids } = SHARED_LIST_RESPONSE;
        await waitFor(() =>
          expect(writes).toEqual([
            `POST /users/${user.ids.slug}/lists/${ids.trakt}/${path}`,
          ])
        );
      },
    );
  });

  describe('its count', () => {
    it("should show once every list's state is known", async () => {
      const held = holdRequest({
        method: 'get',
        url: WATCH_NEXT_ITEMS_URL,
        answer: () => pagedResponse({ body: [] }),
      });
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await settledRow('Watchlist', true);
      await settledRow('My personal list', true);
      await held.requested;
      await waitFor(() => expect(menu).not.toHaveTextContent('Loading lists…'));

      expect(menu).not.toHaveTextContent(/On \d/);

      held.release();
      await waitFor(() => expect(menu).toHaveTextContent('On 2 of 3'));
    });

    it('should flip with a row, before its write lands', async () => {
      const write = holdPost(listItemsUrl(WATCH_NEXT_LIST_ID));
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await waitFor(() => expect(menu).toHaveTextContent('On 2 of 3'));

      await userEvent.click(row('Watch next'));

      await waitFor(() => expect(menu).toHaveTextContent('On 3 of 3'));
      write.release();
      // Its items read still lists nothing.
      await waitFor(() => expect(menu).toHaveTextContent('On 2 of 3'));
    });

    it('should give way to the loading line while either read of the lists loads', async () => {
      const held = holdRequest({
        method: 'get',
        url: COLLABORATIONS_URL,
        answer: () => pagedResponse({ body: [SHARED_LIST_RESPONSE] }),
      });
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await settledRow('My personal list', true);

      expect(within(menu).getAllByText('Loading lists…')).toHaveLength(2);
      expect(menu).not.toHaveTextContent(/On \d/);

      held.release();
      await waitFor(() => expect(menu).toHaveTextContent('On 3 of 4'));
      expect(menu).not.toHaveTextContent('Loading lists…');
    });
  });

  describe('its search', () => {
    beforeEach(() => {
      servePaged({ url: COLLABORATIONS_URL, body: [SHARED_LIST_RESPONSE] });
    });

    const openSearched = async (term: string) => {
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await settledRow(SHARED_LIST_RESPONSE.name, true);
      await openSearch();
      await userEvent.keyboard(term);
      return menu;
    };

    it.each([
      { term: 'LÍST', names: ['Watchlist', 'My personal list'] },
      { term: ' movie nights ', names: [SHARED_LIST_RESPONSE.name] },
    ])(
      'should keep the lists whose name holds "$term" as it is typed',
      async ({ term, names }) => {
        const menu = await openSearched(term);

        expect(rowNames()).toEqual(names);
        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
        // The count stays that of every list.
        expect(menu).toHaveTextContent('On 3 of 4');
      },
    );

    // A screen reader announces only what changes in a status it already knows.
    it('should say that no list matches in the status it holds while some do', async () => {
      const menu = await openSearched('w');
      const status = within(menu).getByRole('status');
      expect(rowNames()).toEqual(['Watchlist', 'Watch next']);
      expect(status).toBeEmptyDOMElement();

      await userEvent.keyboard('estern');
      expect(screen.queryAllByRole('checkbox')).toEqual([]);
      expect(status).toBeInTheDocument();
      expect(status).toHaveTextContent('No list matches “western”.');
    });

    it('should say that no list matches, and bring every list back as it closes', async () => {
      const menu = await openSearched('western ');

      expect(screen.queryAllByRole('checkbox')).toEqual([]);
      expect(screen.queryAllByRole('heading', { level: 3 })).toEqual([]);
      expect(menu).toHaveTextContent('No list matches “western”.');

      await userEvent.click(searchButton());
      expect(rowNames()).toHaveLength(4);
      expect(menu).not.toHaveTextContent('No list matches');

      await openSearch();
      expect(field()).toHaveValue('');
    });

    it('should keep the write of a row it filters out', async () => {
      const write = holdPost(listItemsUrl(WATCH_NEXT_LIST_ID));
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await userEvent.click(await settledRow('Watch next', false));
      await write.requested;

      await openSearch();
      await userEvent.keyboard('personal');

      expect(rowNames()).toEqual(['My personal list']);
      expect(menu).toHaveTextContent('On 4 of 4');
    });

    it('should not say that no list matches while the lists load', async () => {
      holdRequest({ method: 'get', url: LISTS_EXACT_URL });
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await openSearch();
      await userEvent.keyboard('western');

      expect(screen.queryAllByRole('checkbox')).toEqual([]);
      expect(loadingStatus(menu)).toHaveTextContent('Loading lists…');
      expect(menu).not.toHaveTextContent('No list matches');
    });

    // The panel's least height, which keeps a menu that opened upward from sinking under its button.
    it('should keep the tallest height the panel had while it is open', async () => {
      const { resize } = controlResize();
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();
      await settledRow(SHARED_LIST_RESPONSE.name, true);
      const panel = assertDefined(
        menu.querySelector<HTMLElement>('.trakt-list-menu-panel'),
      );
      const keptHeight = () =>
        panel.style.getPropertyValue('--list-menu-kept-height');
      const resizeTo = async (height: number) => {
        placeElement(panel, { left: 0, width: 340, height });
        resize(panel);
        await tick();
      };

      await resizeTo(300);
      expect(keptHeight()).toBe('');

      await openSearch();
      expect(keptHeight()).toBe('300px');
      await resizeTo(346);
      expect(keptHeight()).toBe('346px');
      await resizeTo(120);
      expect(keptHeight()).toBe('346px');

      await userEvent.click(searchButton());
      expect(keptHeight()).toBe('');
      await resizeTo(200);
      await openSearch();
      expect(keptHeight()).toBe('200px');
    });
  });

  describe('a failed read', () => {
    const retry = () => screen.findByRole('button', { name: 'Retry' });

    // The first page of "Watch next" holds one movie, and the page after it fails once.
    const failFurtherPage = (listed: number) =>
      serveTwoPages({
        url: WATCH_NEXT_ITEMS_URL,
        first: [movieListItem(listed)],
        second: vi.fn(() =>
          pagedResponse({
            body: [movieListItem(MATRIX.id)],
            page: 2,
            pageCount: 2,
          })
        ).mockImplementationOnce(notFound),
      });

    it.each([
      {
        what: 'its own read',
        fail: () => failOnce(WATCH_NEXT_ITEMS_URL),
        checked: false,
        count: 'On 2 of 3',
      },
      {
        what: 'a further page of its items',
        fail: () => failFurtherPage(HERETIC.id),
        checked: true,
        count: 'On 3 of 3',
      },
    ])(
      "should leave a list's name and arrow alone when $what fails, until a retry",
      async ({ fail, checked, count }) => {
        fail();
        renderComponent(ListMenuHost, { props: MATRIX });
        const menu = await openMenu();
        const button = await retry();

        expect(rowNames()).toEqual(['Watchlist', 'My personal list']);
        const name = screen.getByText('Watch next');
        const arrow = screen.getByRole('link', {
          name: 'Open Watch next in a new tab',
        });
        expect(follows(name, arrow)).toBe(true);
        expect(follows(arrow, button)).toBe(true);
        const item = assertDefined(name.closest('li'));
        expect(within(item).queryByRole('button')).toBeNull();
        expect(glyphClasses(item)).toEqual([
          expect.stringMatching(/tabler-icon-list(\s|$)/),
          expect.stringContaining('tabler-icon-chevron-right'),
        ]);
        expect(menu).not.toHaveTextContent(/On \d/);

        await userEvent.click(button);

        await settledRow('Watch next', checked);
        await waitFor(() => expect(menu).toHaveTextContent(count));
      },
    );

    it('should keep a list that holds the title ticked and at work when a further page fails', async () => {
      failFurtherPage(MATRIX.id);
      const writes = recordWrites();
      renderComponent(ListMenuHost, { props: MATRIX });
      await openMenu();
      const button = await retry();

      const ticked = await settledRow('Watch next', true);
      expect(follows(ticked, button)).toBe(true);
      await userEvent.click(ticked);

      await waitFor(() =>
        expect(writes).toEqual([
          `POST /users/me/lists/${WATCH_NEXT_LIST_ID}/items/remove`,
        ])
      );
    });

    it.each([
      {
        what: "the viewer's lists",
        url: LISTS_EXACT_URL,
        left: ['Watchlist', SHARED_LIST_RESPONSE.name],
      },
      {
        what: 'the collaborations',
        url: COLLABORATIONS_URL,
        left: ['Watchlist', 'My personal list', 'Watch next'],
      },
    ])(
      'should keep the loaded rows over one error when the read of $what fails',
      async ({ url, left }) => {
        servePaged({ url: COLLABORATIONS_URL, body: [SHARED_LIST_RESPONSE] });
        failOnce(url);
        renderComponent(ListMenuHost, { props: MATRIX });
        const menu = await openMenu();
        const button = await retry();

        expect(rowNames()).toEqual(left);
        const lastRow = assertDefined(screen.getAllByRole('checkbox').at(-1));
        expect(follows(lastRow, button)).toBe(true);
        expect(menu).not.toHaveTextContent(/On \d|Loading lists…/);
      },
    );

    it('should read again on Retry, with the focus kept in the menu', async () => {
      failOnce(LISTS_EXACT_URL);
      failOnce(COLLABORATIONS_URL);
      renderComponent(ListMenuHost, { props: MATRIX });
      const menu = await openMenu();

      await userEvent.click(await retry());

      await waitFor(() => expect(menu).toHaveTextContent('On 2 of 3'));
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
      expect(menu.querySelector('.trakt-list-menu-panel')).toHaveFocus();
    });
  });

  it('should read no lists until it opens', async () => {
    const requests = await captureRequests(async () => {
      renderComponent(ListMenuHost, { props: MATRIX });
      await trigger();
      await waitNegativeClaim();
    }, { pathIncludes: '/lists' });

    expect(requests).toEqual([]);
  });

  it('should finish a write under way as it closes, and show it as it opens again', async () => {
    const write = holdPost(listItemsUrl(WATCH_NEXT_LIST_ID));
    renderComponent(ListMenuHost, { props: MATRIX });
    await openMenu();
    await userEvent.click(await settledRow('Watch next', false));
    await write.requested;

    await userEvent.keyboard('{Escape}');
    await expectClosedOn(dialog, trigger);
    servePaged({ url: WATCH_NEXT_ITEMS_URL, body: [movieListItem(MATRIX.id)] });
    write.release();
    await openMenu();

    await settledRow('Watch next', true);
  });
});
