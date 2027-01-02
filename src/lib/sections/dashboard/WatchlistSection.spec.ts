import { expectLoadingHeader } from '#test/beds/dashboard/expectLoadingHeader.ts';
import { EarlyRatingsUserSettingsResponseMock } from '#mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { serveUserSettings } from '#test/beds/auth/serveUserSettings.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { useRowCount } from '#lib/stores/useRowCount.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { ShowDevsResponseMock } from '#mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { WATCHLIST_MOVIE_ROW } from '#mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { SYNC_WATCHLIST_URL } from '#mocks/data/sync/SYNC_WATCHLIST_URL.ts';
import { SYNC_WATCHLIST_REMOVE_URL } from '#mocks/data/sync/SYNC_WATCHLIST_REMOVE_URL.ts';
import { WATCHLIST_URL } from '#mocks/data/sync/WATCHLIST_URL.ts';
import { server } from '#mocks/server.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { cards } from '#test/beds/dashboard/cards.ts';
import { readyCards } from '#test/beds/dashboard/readyCards.ts';
import { renderSection } from '#test/beds/dashboard/renderSection.ts';
import { ariaLabelsOf } from '#test/beds/dom/ariaLabelsOf.ts';
import { findDroppedDevs } from '#test/beds/media-card/findDroppedDevs.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { collapsedCells } from '#test/beds/pagination/collapsedCells.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { useWaitForQueriesIdle } from '#test/beds/query/useWaitForQueriesIdle.ts';
import { movieReleasesQuery } from '#lib/requests/queries/movies/movieReleasesQuery.ts';
import { cleanup, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import WatchlistSection from './WatchlistSection.svelte';

// The list icon renders only once a layout matches.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

type WatchlistResponse = typeof WatchlistPreviewResponseMock;

const UNRELEASED_BATMAN_LIST: WatchlistResponse = [WATCHLIST_MOVIE_ROW].map((
  item,
) =>
  item.movie
    ? { ...item, movie: { ...item.movie, released: '2999-01-01' } }
    : item
);

// Eighteen copies of the first movie fill the three desktop rows of six.
const EIGHTEEN_ITEMS: WatchlistResponse = Array.from(
  { length: 18 },
  (_, index) => ({ ...WATCHLIST_MOVIE_ROW, id: index + 1, rank: index + 1 }),
);

// The strip's preview, and the ids-only watchlist Snapshot beside it.
function serve(
  answer: () => Response | Promise<Response>,
  snapshot: () => WatchlistResponse = () => [],
) {
  server.use(
    http.get(SYNC_WATCHLIST_URL, answer),
    http.get(WATCHLIST_URL, () => pagedResponse({ body: snapshot() })),
  );
}

const SECTION = { component: WatchlistSection, name: 'Watchlist' };

const CARD_SELECTOR = '.trakt-poster-card';

// The fixture's movie, movie, show, show, season and episode cards.
async function readyFixtureCards() {
  const region = await renderSection(SECTION);
  const ready = await readyCards({
    region,
    selector: CARD_SELECTOR,
    count: 6,
  });
  const movie = assertDefined(ready.at(0), 'no cards');
  const show = assertDefined(ready.at(2), 'no cards');
  const season = assertDefined(ready.at(4), 'no cards');
  const episode = assertDefined(ready.at(5), 'no cards');

  return { region, movie, show, season, episode };
}

const BATMAN_RELEASES_QUERIES = {
  queryKey: movieReleasesQuery({
    slug: assertDefined(WATCHLIST_MOVIE_ROW.movie).ids.slug,
  })
    .queryKey,
};

// The unreleased movie's card, once any releases read it started has landed, so none leaks into the next case.
async function readyUnreleasedBatman() {
  serve(() => pagedResponse({ body: UNRELEASED_BATMAN_LIST }));
  const { region, hooks } = await renderSection({
    ...SECTION,
    factory: () => ({ waitForQueriesIdle: useWaitForQueriesIdle() }),
  });
  const movie = assertDefined(
    (await readyCards({
      region,
      selector: CARD_SELECTOR,
      count: 1,
    })).at(0),
    'no card',
  );

  await within(movie).findByRole('button', {
    name: 'Add or remove "The Batman" from lists',
  });
  await hooks.waitForQueriesIdle(BATMAN_RELEASES_QUERIES);

  return movie;
}

function seeMore(region: HTMLElement) {
  return within(region).getByRole('link', { name: /on your watchlist$/ });
}

function helpLine(region: HTMLElement) {
  return region.querySelector('.help-text');
}

function subtitleLines(card: HTMLElement) {
  return [...card.querySelectorAll('.card-subtitle')].map((line) =>
    line.textContent
  );
}

describe('section: WatchlistSection', () => {
  beforeEach(() => setLayout('desktop'));

  describe('header', () => {
    it('should hold the header with its spinner, no help line and no body while loading', async () => {
      serve(holdResponse(() => pagedResponse({ body: [] })).answer);

      const region = await renderSection(SECTION);

      expectLoadingHeader(region, 'Watchlist');
      expect(helpLine(region)).toBeNull();
      expect(cards(region, CARD_SELECTOR)).toEqual([]);
    });

    it.each([
      {
        sortBy: 'rank',
        sortHow: 'asc',
        text: 'Sorted by Rank Ascending',
        arrow: 'up',
      },
      {
        sortBy: 'added',
        sortHow: 'desc',
        text: 'Sorted by Added Date Descending',
        arrow: 'down',
      },
      {
        sortBy: 'imdb_rating',
        sortHow: 'desc',
        text: 'Sorted by List order Descending',
        arrow: 'down',
      },
    ])(
      'should name the order $sortBy $sortHow and its direction in the help line, which ends with the $arrow arrow',
      async ({ sortBy, sortHow, text, arrow }) => {
        serve(() =>
          pagedResponse({ body: WatchlistPreviewResponseMock, sortBy, sortHow })
        );
        const region = await renderSection(SECTION);
        await readyCards({ region, selector: CARD_SELECTOR, count: 6 });

        expect(helpLine(region)?.textContent?.trim()).toBe(text);
        const icon = helpLine(region)?.querySelector('svg');
        expect(icon).toHaveClass(`tabler-icon-arrow-${arrow}`);
        expect(icon).toHaveAttribute('aria-hidden', 'true');
      },
    );

    it('should drop the gap under its help text', async () => {
      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 6 });

      expect(region.querySelector('.trakt-section-header'))
        .toHaveAttribute('data-help-text-gap', 'none');
    });

    it('should link the see-more to the watchlist page, its label and name holding the item count', async () => {
      serve(() =>
        pagedResponse({ body: WatchlistPreviewResponseMock, itemCount: 69 })
      );

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 6 });

      expect(seeMore(region)).toHaveAttribute('href', '/users/me/watchlist');
      expect(seeMore(region)).toHaveTextContent('All 69 items');
      expect(seeMore(region))
        .toHaveAccessibleName('All 69 items on your watchlist');
    });

    it("should group the thousands of the see-more's count in its label and name", async () => {
      serve(() =>
        pagedResponse({ body: WatchlistPreviewResponseMock, itemCount: 1234 })
      );

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 6 });

      expect(seeMore(region)).toHaveTextContent('All 1,234 items');
      expect(seeMore(region))
        .toHaveAccessibleName('All 1,234 items on your watchlist');
    });

    it('should label and name the see-more without a count while loading', async () => {
      serve(holdResponse(() => pagedResponse({ body: [] })).answer);

      const region = await renderSection(SECTION);

      expect(seeMore(region)).toHaveAttribute('href', '/users/me/watchlist');
      expect(seeMore(region)).toHaveTextContent('All items');
      expect(seeMore(region))
        .toHaveAccessibleName('All items on your watchlist');
    });

    it('should label the see-more without a count when the answer carries none', async () => {
      serve(() => pagedResponse({ body: WatchlistPreviewResponseMock }));

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 6 });

      expect(seeMore(region)).toHaveTextContent('All items');
    });
  });

  describe('states', () => {
    it('should show the empty box, with no help line, keeping the see-more with its count of 0, for an empty watchlist', async () => {
      serve(() => pagedResponse({ body: [], itemCount: 0 }));

      const region = await renderSection(SECTION);

      expect(await within(region).findByText('Your watchlist is empty.'))
        .toBeVisible();
      expect(region).toHaveAttribute('aria-busy', 'false');
      expect(helpLine(region)).toBeNull();
      expect(seeMore(region)).toHaveAttribute('href', '/users/me/watchlist');
      expect(seeMore(region)).toHaveTextContent('All 0 items');
      expect(seeMore(region))
        .toHaveAccessibleName('All 0 items on your watchlist');
    });

    it('should show the error box, no help line, the see-more without a count, and load the cards on Retry', async () => {
      serve(notFound);
      const region = await renderSection(SECTION);
      const retry = await within(region).findByRole('button', {
        name: 'Retry',
      });
      expect(region).toHaveTextContent("Couldn't load this section.");
      expect(helpLine(region)).toBeNull();
      expect(seeMore(region)).toHaveTextContent('All items');

      serve(() =>
        pagedResponse({ body: WatchlistPreviewResponseMock, itemCount: 69 })
      );
      await userEvent.click(retry);

      await readyCards({ region, selector: CARD_SELECTOR, count: 6 });
      expect(seeMore(region)).toHaveTextContent('All 69 items');
    });
  });

  describe('cards', () => {
    it("should badge a dropped show with its drop date, with no rating of the viewer's", async () => {
      const show = assertDefined(
        WatchlistPreviewResponseMock.find(({ show }) => show),
      );
      serve(() =>
        pagedResponse({ body: [{ ...show, show: ShowDevsResponseMock }] })
      );

      const region = await renderSection(SECTION);

      expect(await findDroppedDevs(region)).toBeVisible();
      expect(region.querySelector('.trakt-corner-rating')).toBeNull();
    });

    it('should render one card per item, in the order they come', async () => {
      const region = await renderSection(SECTION);

      expect(
        (await readyCards({ region, selector: CARD_SELECTOR, count: 6 })).map((
          card,
        ) => card.querySelector('h3')?.textContent?.trim()),
      ).toEqual([
        'The Batman',
        'Se7en',
        'Slow Horses',
        'Shōgun',
        'Season 3',
        '1x01 The Heirs of the Dragon',
      ]);
      expect(region).toHaveAttribute('aria-busy', 'false');
    });

    it('should link each card to its own page', async () => {
      const { movie, show, season, episode } = await readyFixtureCards();

      expect(
        [movie, show, season, episode].map((card) =>
          card.querySelector('a.poster')?.getAttribute('href')
        ),
      ).toEqual([
        '/movies/the-batman-2022',
        '/shows/slow-horses',
        '/shows/silo/seasons/3',
        '/shows/house-of-the-dragon/seasons/1/episodes/1',
      ]);
    });

    it('should give a movie or show card no line under its title', async () => {
      const { movie, show } = await readyFixtureCards();

      expect(subtitleLines(movie)).toEqual([]);
      expect(subtitleLines(show)).toEqual([]);
    });

    it('should give a season or episode card its show link as its one line', async () => {
      const { season, episode } = await readyFixtureCards();

      expect(subtitleLines(season)).toEqual(['Silo']);
      expect(within(season).getByRole('link', { name: 'Silo' }))
        .toHaveAttribute('href', '/shows/silo');
      expect(subtitleLines(episode)).toEqual(['House of the Dragon']);
      expect(within(episode).getByRole('link', { name: 'House of the Dragon' }))
        .toHaveAttribute('href', '/shows/house-of-the-dragon');
    });

    it("should show a season's own poster and an episode's show poster", async () => {
      const { season, episode } = await readyFixtureCards();

      expect(within(season).getByRole('img', { name: '"Silo" poster' }))
        .toHaveAttribute(
          'src',
          '/img/seasons/000/456/019/posters/thumb/279e86a7d7.jpg.webp',
        );
      expect(
        within(episode).getByRole('img', {
          name: '"House of the Dragon" poster',
        }),
      ).toHaveAttribute(
        'src',
        '/img/shows/000/154/574/posters/thumb/5fea83a517.jpg.webp',
      );
    });

    it('should tag an episode card with its type, and no other card', async () => {
      const { region, episode } = await readyFixtureCards();

      expect(region.querySelectorAll('.trakt-episode-type-tag'))
        .toHaveLength(1);
      expect(
        episode.querySelector('.trakt-art-corner-tag .trakt-episode-type-tag'),
      ).toHaveTextContent('Series Premiere');
    });

    it('should give a movie card the smaller watch and list icons and the community rating', async () => {
      const { movie } = await readyFixtureCards();

      const icons = await waitFor(() => {
        const found = [...movie.querySelectorAll('.trakt-quick-icon')];
        expect(found).toHaveLength(2);
        return found;
      });

      expect(ariaLabelsOf(icons)).toEqual([
        'Mark "The Batman" as watched',
        'Add or remove "The Batman" from lists',
      ]);
      expect(movie.querySelector('.trakt-quick-actions'))
        .toHaveAttribute('data-size', 'smaller');
      expect(movie.querySelector('.trakt-community-rating'))
        .toHaveTextContent('80%');
      expect(movie.querySelector('.trakt-community-rating'))
        .toHaveAttribute('data-variant', 'smaller');
    });

    it('should select the list icon of an item on the watchlist', async () => {
      serve(
        () =>
          pagedResponse({ body: WatchlistPreviewResponseMock, itemCount: 69 }),
        () => [WATCHLIST_MOVIE_ROW],
      );
      const { movie } = await readyFixtureCards();

      await waitFor(() =>
        expect(
          within(movie).getByRole('button', {
            name: 'Add or remove "The Batman" from lists',
          }),
        ).toHaveClass('is-selected')
      );
    });

    it('should give a season card the smaller watch and list icons, named after the season and its show, and the community rating', async () => {
      const { season } = await readyFixtureCards();

      const icons = await waitFor(() => {
        const found = [...season.querySelectorAll('.trakt-quick-icon')];
        expect(found).toHaveLength(2);
        return found;
      });

      expect(ariaLabelsOf(icons)).toEqual([
        'Mark "Season 3 of Silo" as watched',
        'Add or remove "Season 3 of Silo" from lists',
      ]);
      expect(season.querySelector('.trakt-quick-actions'))
        .toHaveAttribute('data-size', 'smaller');
      expect(season.querySelector('.trakt-community-rating'))
        .toHaveTextContent('82%');
      expect(season.querySelector('.trakt-community-rating'))
        .toHaveAttribute('data-variant', 'smaller');
    });

    it('should hide the community rating of an unreleased movie', async () => {
      const movie = await readyUnreleasedBatman();

      expect(movie.querySelector('.trakt-community-rating')).toBeNull();
    });

    it('should show the community rating of an unreleased movie to a user who displays early ratings', async () => {
      serveUserSettings(EarlyRatingsUserSettingsResponseMock);
      const movie = await readyUnreleasedBatman();

      expect(movie.querySelector('.trakt-community-rating'))
        .toHaveTextContent('80%');
    });

    it('should remove the card unticked from the Watchlist and hand the focus to the section', async () => {
      stubClientRects();
      const listed = { items: WatchlistPreviewResponseMock };
      serve(
        () =>
          pagedResponse({ body: listed.items, itemCount: listed.items.length }),
        () => listed.items,
      );
      server.use(
        http.post(SYNC_WATCHLIST_REMOVE_URL, () => {
          listed.items = WatchlistPreviewResponseMock.slice(1);
          return HttpResponse.json({});
        }),
      );
      const { region, movie } = await readyFixtureCards();
      const listIcon = within(movie).getByRole('button', {
        name: 'Add or remove "The Batman" from lists',
      });
      await waitFor(() => expect(listIcon).toHaveClass('is-selected'));

      await userEvent.click(listIcon);
      const menu = await screen.findByRole('dialog', { name: 'Add to lists' });
      const watchlist = within(menu).getByRole('checkbox', {
        name: 'Watchlist',
      });
      await waitFor(() =>
        expect(watchlist).toHaveAttribute('aria-checked', 'true')
      );
      await userEvent.click(watchlist);

      await waitFor(() => expect(movie.isConnected).toBe(false));
      await waitFor(() => expect(document.activeElement).toBe(region));
      expect(cards(region, CARD_SELECTOR)).toHaveLength(5);
    });
  });

  describe('rows', () => {
    it('should lay the cards out as a poster grid of six, four and two up, with the gap below', async () => {
      const { region } = await readyFixtureCards();

      const grid = region.querySelector('.trakt-row-reveal-grid');
      expect(grid).toHaveAttribute('data-variant', 'posters');
      const cells = region.querySelector('.trakt-row-reveal-cells');
      expect(cells?.getAttribute('style')).toBe(
        '--row-reveal-columns-desktop: 6; --row-reveal-columns-tablet: 4; --row-reveal-columns-mobile: 2;',
      );
    });

    it('should open two rows of six by default, with less and more', async () => {
      serve(() => pagedResponse({ body: EIGHTEEN_ITEMS, itemCount: 69 }));

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 18 });

      expect(collapsedCells(region)).toHaveLength(6);
      expect(within(region).getByRole('button', { name: 'less' }))
        .toBeVisible();
      expect(within(region).getByRole('button', { name: 'more' }))
        .toBeVisible();
    });

    it('should keep its row count for its next render', async () => {
      serve(() => pagedResponse({ body: EIGHTEEN_ITEMS, itemCount: 69 }));
      const first = await renderSection(SECTION);
      await readyCards({ region: first, selector: CARD_SELECTOR, count: 18 });
      await userEvent.click(
        within(first).getByRole('button', { name: 'more' }),
      );
      cleanup();

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 18 });
      expect(collapsedCells(region)).toHaveLength(0);
    });

    it("should open the row count set under Classic's list key", async () => {
      const store = await renderStore(() =>
        useRowCount({ key: 'list', rowMax: 3, defaultCount: 2 })
      );
      store.setRowCount(3);
      cleanup();
      serve(() => pagedResponse({ body: EIGHTEEN_ITEMS, itemCount: 69 }));

      const region = await renderSection(SECTION);
      await readyCards({ region, selector: CARD_SELECTOR, count: 18 });

      expect(collapsedCells(region)).toHaveLength(0);
    });
  });
});
