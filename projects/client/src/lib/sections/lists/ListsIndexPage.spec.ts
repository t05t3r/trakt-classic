import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewMappedMock } from '$mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { LISTS_URL } from '$mocks/data/users/LISTS_URL.ts';
import { PersonalListsResponseMock } from '$mocks/data/users/response/PersonalListsResponseMock.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { hideByStyle } from '$test/beds/css/hideByStyle.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { listRowNamed } from '$test/beds/lists/listRowNamed.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { likedNamedList } from '$test/beds/request/likedNamedList.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { serveLikedLists } from '$test/beds/request/serveLikedLists.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { rankBadges } from '$test/beds/media-card/rankBadges.ts';
import { expectEscapeClosesPanel } from '$test/beds/subnav/expectEscapeClosesPanel.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import SubnavToolbarHost from '$test/beds/subnav/SubnavToolbarHost.svelte';
import { toolbarSpinnerOf } from '$test/beds/subnav/toolbarSpinnerOf.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { goto } from '$app/navigation';
import type { RouteId } from '$app/types';
import { page } from '$app/state';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { holdFirstNavigation } from '$test/beds/url/holdFirstNavigation.ts';
import { landNavigations } from '$test/beds/url/landNavigations.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { userEvent } from '@testing-library/user-event';
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import ListsIndexPage from './ListsIndexPage.svelte';
import type { ListsIndexView } from './ListsIndexPageProps.ts';

const SLUG = ExtendedUserSettingsMappedMock.slug;

async function renderPage(view: ListsIndexView = 'personal') {
  const { container, userLoaded } = renderComponent(ListsIndexPage, {
    props: { slug: SLUG, view },
  });
  await userLoaded;

  return container;
}

describe('section: ListsIndexPage', () => {
  it('should title the document Lists', async () => {
    await renderPage();

    expect(document.title).toBe('Lists · Trakt Classic');
  });

  it('should draw the first watchlist item as the cover, under the Lists tab, with no fade', async () => {
    const container = await renderPage();

    const cover = toListItemCover(
      assertDefined(WatchlistPreviewMappedMock.at(0)),
    );
    await waitFor(() =>
      expect(container.querySelector(`img[src="${cover}"]`))
        .toHaveAttribute('data-position', 'cover')
    );
    expect(screen.getByRole('link', { current: 'page' }))
      .toHaveTextContent('Lists');
    expect(container.querySelector('.cover-shade')).toBeNull();
  });

  it('should list the Built-in rows, then the personal lists', async () => {
    await renderPage();

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: 'My personal list',
      }),
    ).toBeInTheDocument();
    expect(listRowNames()).toEqual([
      'Watchlist',
      'Favorites',
      'My personal list',
    ]);
  });

  it.each<ListsIndexView>(['personal', 'liked-personal', 'liked-official'])(
    'should name its section Lists on the %s view, with no heading level skipped down to the rows',
    async (view) => {
      await renderPage(view);
      await waitFor(() => expect(listRowNames()).not.toHaveLength(0));

      expect(skippedHeadings()).toEqual([]);
      expect(screen.getByRole('heading', { level: 2 }))
        .toHaveAccessibleName('Lists');
    },
  );

  it('should close the phone panel on an Escape from a row', async () => {
    await renderPage();

    await expectEscapeClosesPanel(
      await screen.findByRole('link', { name: 'Watchlist' }),
    );
  });

  describe('count', () => {
    it('should count the personal lists alone, by the align-left glyph', async () => {
      await renderPage();

      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      expect(glyphClasses(countStat('List'))).toEqual([
        expect.stringContaining('tabler-icon-align-left'),
      ]);
    });

    it('should show the larger glyph and the word beside the count', async () => {
      await renderPage();

      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      expect(countStat('List')).toHaveAttribute('data-size', 'lg');
      expect(countStat('List')).toHaveAttribute('data-label', 'wide');
    });

    it('should count no lists as 0', async () => {
      servePaged({ url: LISTS_URL, body: [] });
      await renderPage();

      await waitFor(() =>
        expect(countStat('Lists')).toHaveTextContent(/^0 Lists$/)
      );
    });

    it('should show no count while the lists load', async () => {
      holdRequest({
        method: 'get',
        url: LISTS_URL,
      });
      const container = await renderPage();

      expect(container.querySelector('.trakt-status-frame'))
        .toHaveAttribute('aria-busy', 'true');
      expect(queryCountStat('Lists')).toBeNull();
    });

    it('should show no count when the lists fail', async () => {
      failOnce(LISTS_URL);
      await renderPage();

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expect(queryCountStat('Lists')).toBeNull();
    });

    it('should show no count once a refetch fails on a later page, the last count known', async () => {
      const { userLoaded, hooks: invalidate } = renderComponent(
        ListsIndexPage,
        {
          props: { slug: SLUG, view: 'personal' },
          factory: () => useInvalidator().invalidate,
        },
      );
      await userLoaded;
      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      serveTwoPages({
        url: LISTS_URL,
        first: PersonalListsResponseMock,
        second: notFound,
      });

      await (await invalidate)(InvalidateAction.Listed);

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expect(queryCountStat('List')).toBeNull();
    });

    it('should spin in the toolbar, not in the rows, while the lists load', async () => {
      holdRequest({
        method: 'get',
        url: LISTS_URL,
      });
      const container = await renderPage();

      expect(container.querySelector('.trakt-status-frame'))
        .toHaveAttribute('aria-busy', 'true');
      expect(toolbarSpinnerOf(container)).not.toBeNull();
      expect(
        pendingSpinnerOf(
          assertDefined(container.querySelector('.trakt-status-frame')),
        ),
      ).toBeNull();
    });
  });

  describe('view menu', () => {
    beforeEach(() => {
      stubClientRects();
    });

    it.each<[ListsIndexView, string, boolean]>([
      ['personal', 'Lists: Personal', false],
      ['liked-personal', 'Liked: Personal', true],
      ['liked-official', 'Liked: Official', true],
    ])(
      'should read the %s view on its trigger, lit and dotting the gear only off Personal',
      async (view, trigger, changed) => {
        await renderPage(view);

        expect(screen.getByRole('button', { name: trigger }))
          .toHaveTextContent(new RegExp(`^${trigger}$`));
        expect([isTriggerChanged(trigger), isGearDotted()])
          .toEqual([changed, changed]);
      },
    );

    it.each<[ListsIndexView, string, string, string]>([
      ['personal', 'Lists: Personal', 'Lists', 'Personal'],
      ['liked-personal', 'Liked: Personal', 'Liked', 'Personal'],
      ['liked-official', 'Liked: Official', 'Liked', 'Official'],
    ])(
      'should list Personal under Lists, Personal and Official under Liked, on the %s view checking its own row',
      async (view, trigger, group, row) => {
        await renderPage(view);

        await openMenuByClick(trigger, 'View');

        expect(readMenuRows(
          'menuitemradio',
          screen.getByRole('group', { name: 'Lists' }),
        )).toEqual(['Personal']);
        expect(readMenuRows(
          'menuitemradio',
          screen.getByRole('group', { name: 'Liked' }),
        )).toEqual(['Personal', 'Official']);
        expect(readCheckedMenuRow()).toBe(row);
        expect(readCheckedMenuRow(screen.getByRole('group', { name: group })))
          .toBe(row);
      },
    );

    it.each<[string, string, string, ListsIndexView, string]>([
      [
        'Liked',
        'Official',
        '/users/me/liked-lists/official',
        'personal',
        'Lists: Personal',
      ],
      [
        'Liked',
        'Personal',
        '/users/me/liked-lists',
        'liked-official',
        'Liked: Official',
      ],
      [
        'Lists',
        'Personal',
        '/users/me/lists',
        'liked-personal',
        'Liked: Personal',
      ],
    ])(
      'should push %s %s to %s on a pick',
      async (group, row, path, view, trigger) => {
        await renderPage(view);
        await openMenuByClick(trigger, 'View');

        await pickMenuRadio(row, screen.getByRole('group', { name: group }));

        await waitFor(() => expect(lastPush()).toBe(path));
      },
    );

    it('should keep the current search on a pick, the page dropped', async () => {
      openAt('/users/me/lists?genres=drama&page=2');
      await renderPage();
      await openMenuByClick('Lists: Personal', 'View');

      await pickMenuRadio('Official');

      await waitFor(() =>
        expect(lastPush()).toBe('/users/me/liked-lists/official?genres=drama')
      );
    });

    describe('focus after a pick', () => {
      // Each view is a route of its own, and the users layout redirects `me` to the slug.
      const ROUTES = {
        personal: { id: '/(app)/users/[user]/lists', segment: 'lists' },
        'liked-personal': {
          id: '/(app)/users/[user]/liked-lists',
          segment: 'liked-lists',
        },
        'liked-official': {
          id: '/(app)/users/[user]/liked-lists/official',
          segment: 'liked-lists/official',
        },
      } as const satisfies Record<
        ListsIndexView,
        { id: RouteId; segment: string }
      >;

      beforeEach(() => {
        page.route.id = ROUTES.personal.id;
      });

      const remount = (view: ListsIndexView) => {
        page.route.id = ROUTES[view].id;
        openAt(`/users/${SLUG}/${ROUTES[view].segment}`);
        cleanup();
        renderComponent(ListsIndexPage, { props: { slug: SLUG, view } });
      };

      type Landing = {
        view: ListsIndexView;
        onRemounted?: () => void;
      };

      const remountOnPick = ({ view, onRemounted = NOOP_FN }: Landing) =>
        landNavigations({
          onLanded: () => {
            remount(view);
            onRemounted();
          },
        });

      const pickLiked = async (row: string) => {
        await openMenuByClick('Lists: Personal', 'View');
        await pickMenuRadio(row, screen.getByRole('group', { name: 'Liked' }));
      };

      const pickOfficialAndSettle = async () => {
        await pickLiked('Official');
        await waitFor(() =>
          expect(lastPush()).toBe('/users/me/liked-lists/official')
        );
        await waitNegativeClaim();
      };

      it("should focus the new page's view menu trigger once the pick lands, the gear hidden", async () => {
        hideByStyle('.trakt-options-gear');
        await renderPage();
        remountOnPick({ view: 'liked-official' });

        await pickLiked('Official');

        await waitFor(() =>
          expect(screen.getByRole('button', { name: 'Liked: Official' }))
            .toHaveFocus()
        );
      });

      it("should focus the new page's gear once a phone pick lands, its panel closed", async () => {
        hideByStyle('.toolbar-panel:not(.is-open)');
        await renderPage();
        remountOnPick({ view: 'liked-personal' });
        const gear = screen.getByRole('button', { name: 'Options' });
        await userEvent.click(gear);

        await pickLiked('Personal');

        await waitFor(() => {
          expect(gear).not.toBeInTheDocument();
          expect(screen.getByRole('button', { name: 'Options' })).toHaveFocus();
        });
      });

      it('should leave the focus where the user moved it while the pick landed', async () => {
        const outside = mountElement('button');
        await renderPage();
        remountOnPick({
          view: 'liked-official',
          onRemounted: () => outside.focus(),
        });

        await pickOfficialAndSettle();

        expect(outside).toHaveFocus();
      });

      it('should leave the focus alone when another navigation overtook the pushed pick', async () => {
        await renderPage();
        const trigger = screen.getByRole('button', { name: 'Lists: Personal' });
        remountOnPick({ view: 'personal' });

        await pickOfficialAndSettle();

        expect(trigger).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Lists: Personal' }))
          .toBeInTheDocument();
        expect(document.activeElement).toBe(document.body);
      });

      it('should leave the focus alone when the landed page has no root', async () => {
        await renderPage();
        landNavigations({
          onLanded: () => {
            page.route.id = ROUTES['liked-official'].id;
            cleanup();
            render(SubnavToolbarHost);
          },
        });

        await pickOfficialAndSettle();

        expect(screen.getByRole('button', { name: 'Options' }))
          .toBeInTheDocument();
        expect(document.activeElement).toBe(document.body);
      });

      it('should leave the focus alone when another route took the pick over', async () => {
        await renderPage();
        const navigation = startNavigation();

        await pickLiked('Official');
        remount('liked-personal');
        navigation.land();
        await waitNegativeClaim();

        expect(goto).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(document.body);
      });

      it('should leave the focus alone when the pick was dropped and the route stayed', async () => {
        await renderPage();
        const held = holdFirstNavigation();
        const trigger = screen.getByRole('button', { name: 'Lists: Personal' });

        await pickLiked('Official');
        await waitFor(() => expect(trigger).toHaveFocus());
        trigger.blur();
        held.resolve();
        await waitFor(() =>
          expect(lastPush()).toBe('/users/me/liked-lists/official')
        );
        await waitNegativeClaim();

        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('liked views', () => {
    it.each<[ListsIndexView, string]>([
      ['liked-personal', 'Digitally Released Series'],
      ['liked-official', 'Heretic Collection'],
    ])(
      'should list only the liked lists of the %s view, unranked, with no Built-ins or rule',
      async (view, name) => {
        const container = await renderPage(view);

        await screen.findByRole('heading', { level: 3, name });

        expect(listRowNames()).toEqual([name]);
        expect(container.querySelector('hr')).toBeNull();
        expect(rankBadges(container)).toEqual([]);
      },
    );

    it('should link no avatar on a liked row', async () => {
      const container = await renderPage('liked-personal');

      await screen.findByRole('heading', {
        level: 3,
        name: 'Digitally Released Series',
      });

      expect(container.querySelector('.owner-avatar-link')).toBeNull();
    });

    it.each<[ListsIndexView, string, RegExp]>([
      ['liked-personal', 'Lists', /^2 Lists$/],
      ['liked-official', 'List', /^1 List$/],
    ])("should count the %s view's lists alone", async (view, unit, count) => {
      serveLikedLists({ added: 1 });
      await renderPage(view);

      await waitFor(() => expect(countStat(unit)).toHaveTextContent(count));
    });

    it.each<[ListsIndexView, string]>([
      ['liked-personal', 'You have no liked personal lists yet.'],
      ['liked-official', 'You have no liked official lists yet.'],
    ])('should say so when the %s view has no lists', async (view, empty) => {
      servePaged({ url: LIKED_LISTS_URL, body: [] });
      await renderPage(view);

      expect(await screen.findByText(empty)).toBeInTheDocument();
    });

    describe('a row that leaves with the focus', () => {
      const NAMES = ['Aliens', 'Brazil', 'Cube'];

      // Each List keeps its ids across reads, so a refetch drops only the one left out.
      const serveLiked = (names: ReadonlyArray<string>) =>
        servePaged({
          url: LIKED_LISTS_URL,
          body: names.map((name) =>
            likedNamedList(NAMES.indexOf(name) + 1, name)
          ),
        });

      const nameLink = (name: string) =>
        within(listRowNamed(name)).getByRole('link', { name });

      const renderLiked = async (names: ReadonlyArray<string>) => {
        serveLiked(names);
        await renderPage('liked-personal');
        await screen.findByRole('heading', { level: 3, name: 'Aliens' });
      };

      // The refetch the unlike starts reads the List gone.
      const unlike = async (name: string, names: ReadonlyArray<string>) => {
        const likes = within(listRowNamed(name))
          .getByRole('button', { name: /Likes$/ });
        await waitFor(() =>
          expect(likes).toHaveAttribute('aria-pressed', 'true')
        );
        serveLiked(names.filter((kept) => kept !== name));

        await userEvent.click(likes);
        await waitFor(() =>
          expect(screen.queryByRole('heading', { level: 3, name }))
            .not.toBeInTheDocument()
        );
      };

      it.each(REMOVALS)(
        'should move the focus to the next row, where removal $removal',
        async ({ emulate }) => {
          await renderLiked(NAMES);
          emulate();

          await unlike('Brazil', NAMES);

          expect(nameLink('Cube')).toHaveFocus();
        },
      );

      it.each(REMOVALS)(
        'should move the focus to the previous row at the end, where removal $removal',
        async ({ emulate }) => {
          await renderLiked(NAMES);
          emulate();

          await unlike('Cube', NAMES);

          expect(nameLink('Brazil')).toHaveFocus();
        },
      );

      it.each(REMOVALS)(
        'should hold the focus in the rows when the last row leaves, where removal $removal',
        async ({ emulate }) => {
          await renderLiked(['Aliens']);
          emulate();

          await unlike('Aliens', ['Aliens']);

          expect(
            await screen.findByText('You have no liked personal lists yet.'),
          ).toBeInTheDocument();
          expect(document.querySelector('.list-rows-status')).toHaveFocus();
        },
      );
    });
  });
});
