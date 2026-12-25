import { posterGridColumns } from '$test/beds/media/posterGridColumns.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { fadeCellOf } from '$test/beds/media/fadeCellOf.ts';
import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { SHOW_PATH } from '$mocks/data/navigation/SHOW_PATH.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { ShowSiloSeasonsWithSpecialsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsWithSpecialsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { ariaLabelsOf } from '$test/beds/dom/ariaLabelsOf.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import type { SeasonsBlockProps } from './_internal/SeasonsBlockProps.ts';
import SeasonsBlock from './SeasonsBlock.svelte';

// The list icon renders only once a layout matches.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

// A season's counts come from each test; its stats play no part.
const SEASON_PROGRESS = assertDefined(ShowSiloProgressMappedMock.seasons.at(0));

async function renderBlock(props: Partial<SeasonsBlockProps> = {}) {
  const rendered = renderComponent(SeasonsBlock, {
    props: {
      show: ShowSiloMappedMock,
      status: { kind: 'ready', data: ShowSiloSeasonsMappedMock },
      progress: { kind: 'ready', data: ShowSiloProgressMappedMock },
      count: 3,
      ...props,
    },
  });
  await screen.findByRole('heading', { level: 2 });
  return rendered;
}

function heading() {
  return screen.getByRole('heading', { level: 2 });
}

function cardTitles() {
  return screen.getAllByRole('heading', { level: 3 })
    .map((title) => title.textContent?.trim());
}

// Silo's history, with one Play of the first `played` episodes of each season given.
function serveSiloPlays(
  seasons: ReadonlyArray<{ number: number; played: number }>,
) {
  const playsOf = (played: number) =>
    Object.fromEntries(
      Array.from(
        { length: played },
        (_, index) => [index + 1, ['2025-05-10T20:00:00.000Z']],
      ),
    );

  servePaged({
    url: WATCHED_SHOWS_URL,
    body: {
      [ShowSiloMappedMock.id]: Object.fromEntries(
        seasons.map(({ number, played }) => [
          `${number}|${number}`,
          playsOf(played),
        ]),
      ),
    },
  });
}

const WITH_SPECIALS: Partial<SeasonsBlockProps> = {
  status: { kind: 'ready', data: ShowSiloSeasonsWithSpecialsMappedMock },
};

describe('component: SeasonsBlock', () => {
  it('should title the block with the count in strong', async () => {
    openAt(SHOW_PATH);
    await renderBlock({ count: 3 });

    expect(heading()).toHaveTextContent('3 Seasons');
    expect(heading().querySelector('strong')).toHaveTextContent('3');
  });

  it('should read Season for one season', async () => {
    openAt(SHOW_PATH);
    await renderBlock({ count: 1 });

    expect(heading()).toHaveTextContent('1 Season');
    expect(heading()).not.toHaveTextContent('Seasons');
  });

  it('should read the label alone while the count is unknown', async () => {
    openAt(SHOW_PATH);
    await renderBlock({ status: LOADING_STATUS, count: undefined });

    expect(heading()).toHaveTextContent(/^Seasons$/);
    expect(heading().querySelector('strong')).toBeNull();
  });

  it('should list the seasons by number, highest first, by default', async () => {
    openAt(SHOW_PATH);
    await renderBlock();

    expect(cardTitles()).toEqual(['Season 3', 'Season 2', 'Season 1']);
  });

  it('should sort the seasons as the URL asks', async () => {
    openAt(`${SHOW_PATH}?seasons=number,asc`);
    await renderBlock();

    expect(cardTitles()).toEqual(['Season 1', 'Season 2', 'Season 3']);
  });

  it('should list Number, Rating and Air date in the sort menu', async () => {
    stubClientRects();
    openAt(SHOW_PATH);
    await renderBlock();

    await openMenuByClick('Sort: Number', 'Sort by');

    expect(readMenuRows('menuitemradio'))
      .toEqual(['Number', 'Rating', 'Air date']);
  });

  it.each(['number,desc', 'rating,desc', 'aired,desc'])(
    'should leave the direction toggle unpressed at %s, its default direction',
    async (sort) => {
      openAt(`${SHOW_PATH}?seasons=${sort}`);
      await renderBlock();

      expect(screen.getByRole('button', { name: 'Sort direction' }))
        .toHaveAttribute('aria-pressed', 'false');
    },
  );

  // The column counts are CSS keyed on these properties.
  it('should lay the seasons out five, four, three and two across', async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock();

    const grid = posterGrid(container);
    expect(posterGridColumns(grid)).toEqual(['5', '4', '3', '2']);
  });

  it('should link a card to its season and print its episode count', async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock();

    const card = fadeCellOf(container, 'Season 3');
    expect(
      within(card).getAllByRole('link', { name: /Season 3$/ })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/shows/silo/seasons/3', '/shows/silo/seasons/3']);
    expect(within(card).getByRole('heading', { level: 4 }))
      .toHaveTextContent(/^1 episode$/);
    expect(fadeCellOf(container, 'Season 1').querySelector('h4'))
      .toHaveTextContent(/^10 episodes$/);
  });

  it('should leave the show line out of the cards', async () => {
    openAt(SHOW_PATH);
    await renderBlock();

    expect(screen.queryByRole('link', { name: ShowSiloMappedMock.title }))
      .toBeNull();
  });

  it("should set the viewer's rating in the corner of a rated season's poster only", async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock();

    const rated = fadeCellOf(container, 'Season 1');
    const corner = await within(rated).findByRole('img', {
      name: 'Your rating: 8',
    });

    expect(rated.querySelector('a.poster')).toContainElement(corner);
    expect(container.querySelectorAll('.trakt-corner-rating')).toHaveLength(1);
  });

  it('should give each season card, the specials included, watch and list icons named after the season and its show', async () => {
    stubClientRects();
    setLayout('desktop');
    openAt(SHOW_PATH);
    const { container } = await renderBlock(WITH_SPECIALS);

    const specialsCard = fadeCellOf(container, 'Specials');
    await within(specialsCard).findByRole('button', {
      name: 'Add or remove "Specials of Silo" from lists',
    });

    expect(ariaLabelsOf(specialsCard.querySelectorAll('.trakt-quick-icon')))
      .toEqual([
        'Mark "Specials of Silo" as watched',
        'Add or remove "Specials of Silo" from lists',
      ]);
    expect(
      within(fadeCellOf(container, 'Season 1')).getByRole('button', {
        name: 'Mark "Season 1 of Silo" as watched',
      }),
    ).toHaveAttribute('data-action', 'watch');
  });

  it('should show the watched share of each season under its poster', async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock();

    const bar = within(fadeCellOf(container, 'Season 2')).getByRole(
      'progressbar',
    );
    expect(bar).toHaveAccessibleName('1 of 7 episodes watched');
    expect(bar).toHaveAttribute('aria-valuenow', '14');
  });

  it("should keep the bar's room but hide it while nothing is watched", async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock({
      progress: {
        kind: 'ready',
        data: {
          ...ShowSiloProgressMappedMock,
          seasons: [{
            ...SEASON_PROGRESS,
            number: 1,
            total: 10,
            completed: 0,
            lastWatchedAt: null,
            episodes: [],
          }],
        },
      },
    });

    const card = fadeCellOf(container, 'Season 1');
    expect(within(card).queryByRole('progressbar')).toBeNull();
    expect(card.querySelector('.titles')).toHaveClass('has-progress');
  });

  it("should keep the bar's room on the specials but show no bar", async () => {
    openAt(SHOW_PATH);
    const { container } = await renderBlock(WITH_SPECIALS);

    const card = fadeCellOf(container, 'Specials');
    expect(within(card).queryByRole('progressbar')).toBeNull();
    expect(card.querySelector('.titles')).toHaveClass('has-progress');
  });

  it('should fade the watched seasons under Fade watched', async () => {
    serveSiloPlays([{ number: 1, played: 10 }, { number: 2, played: 1 }]);
    openAt(`${SHOW_PATH}?fade=watched`);
    const { container } = await renderBlock();

    await waitFor(() =>
      expect(fadeCellOf(container, 'Season 1')).toHaveClass('is-faded')
    );
    expect(fadeCellOf(container, 'Season 2')).not.toHaveClass('is-faded');
    expect(fadeCellOf(container, 'Season 3')).not.toHaveClass('is-faded');
  });

  // Season 3 has aired nothing, but an episode can be played before it airs.
  it('should not count a season with no aired episodes as watched', async () => {
    serveSiloPlays([{ number: 1, played: 10 }, { number: 3, played: 1 }]);
    openAt(`${SHOW_PATH}?fade=watched`);
    const { container } = await renderBlock();

    await waitFor(() =>
      expect(fadeCellOf(container, 'Season 1')).toHaveClass('is-faded')
    );
    expect(fadeCellOf(container, 'Season 3')).not.toHaveClass('is-faded');
  });

  it('should hide the watched seasons and keep the count', async () => {
    serveSiloPlays([{ number: 1, played: 10 }, { number: 2, played: 1 }]);
    openAt(`${SHOW_PATH}?hide=watched`);
    await renderBlock({ count: 3 });

    await waitFor(() => expect(cardTitles()).toEqual(['Season 3', 'Season 2']));
    expect(heading()).toHaveTextContent('3 Seasons');
  });

  // The user's data holds Season 1 as partly watched, rated and watchlisted.
  it.each([
    { state: 'watching', left: ['Season 3', 'Season 2'] },
    { state: 'rated', left: ['Season 3', 'Season 2'] },
    { state: 'watchlisted', left: ['Season 3', 'Season 2'] },
    { state: 'unwatched', left: ['Season 1'] },
    { state: 'unreleased', left: ['Season 2', 'Season 1'] },
  ])(
    'should judge each season by its own data under Hide $state',
    async ({ state, left }) => {
      openAt(`${SHOW_PATH}?hide=${state}`);
      await renderBlock();

      await waitFor(() => expect(cardTitles()).toEqual(left));
    },
  );

  describe('with the specials and season 1 watched', () => {
    const servePlays = () =>
      serveSiloPlays([{ number: 0, played: 10 }, { number: 1, played: 10 }]);

    it('should fade the specials under Fade watched, as any season', async () => {
      servePlays();
      openAt(`${SHOW_PATH}?fade=watched`);
      const { container } = await renderBlock(WITH_SPECIALS);

      await waitFor(() =>
        expect(fadeCellOf(container, 'Season 1')).toHaveClass('is-faded')
      );
      expect(fadeCellOf(container, 'Specials')).toHaveClass('is-faded');
    });

    it('should hide the specials under Hide watched, as any season', async () => {
      servePlays();
      openAt(`${SHOW_PATH}?hide=watched`);
      await renderBlock(WITH_SPECIALS);

      await waitFor(() =>
        expect(cardTitles()).toEqual(['Season 3', 'Season 2'])
      );
    });
  });

  it.each<SeasonsBlockProps['progress']>([
    LOADING_STATUS,
    FAILED_STATUS,
    EMPTY_STATUS,
  ])(
    'should hide the watched seasons whatever the progress reads, $kind included',
    async (progress) => {
      serveSiloPlays([{ number: 1, played: 10 }]);
      openAt(`${SHOW_PATH}?hide=watched`);
      await renderBlock({ progress });

      await waitFor(() =>
        expect(cardTitles()).toEqual(['Season 3', 'Season 2'])
      );
    },
  );

  describe.each(['hide', 'fade'])('under %s watched', (filter) => {
    it('should show every season for a show with no plays', async () => {
      servePaged({ url: WATCHED_SHOWS_URL, body: {} });
      openAt(`${SHOW_PATH}?${filter}=watched`);
      const { container } = await renderBlock();

      await waitFor(() =>
        expect(cardTitles()).toEqual(['Season 3', 'Season 2', 'Season 1'])
      );
      expect(container.querySelectorAll('.is-faded')).toHaveLength(0);
    });
  });

  it('should say so when the show has no seasons', async () => {
    openAt(SHOW_PATH);
    await renderBlock({ status: { kind: 'empty' } });

    expect(screen.getByText('No seasons.')).toBeInTheDocument();
  });
});
