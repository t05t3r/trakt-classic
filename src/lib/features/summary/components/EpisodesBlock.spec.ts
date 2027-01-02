import { posterGridColumns } from '#test/beds/media/posterGridColumns.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import { fadeCellOf } from '#test/beds/media/fadeCellOf.ts';
import { fadeCells } from '#test/beds/media/fadeCells.ts';
import { captionTags } from '#test/beds/media-card/captionTags.ts';
import { fanartCardOf } from '#test/beds/media-card/fanartCardOf.ts';
import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { SEASON_PATH } from '#mocks/data/navigation/SEASON_PATH.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonEpisodesMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloSeasonEpisodesMappedMock.ts';
import { WatchedShowsSiloResponseMock } from '#mocks/data/users/response/WatchedShowsSiloResponseMock.ts';
import { WATCHED_SHOWS_URL } from '#mocks/data/users/WATCHED_SHOWS_URL.ts';
import type { EpisodeEntry } from '#lib/requests/models/EpisodeEntry.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { spokenParts } from '#test/beds/buttons/spokenParts.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { listRowNames } from '#test/beds/lists/listRowNames.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { EpisodesBlockProps } from './_internal/EpisodesBlockProps.ts';
import EpisodesBlock from './EpisodesBlock.svelte';

async function renderBlock(props: Partial<EpisodesBlockProps> = {}) {
  const rendered = renderComponent(EpisodesBlock, {
    props: {
      show: ShowSiloMappedMock,
      status: { kind: 'ready', data: ShowSiloSeasonEpisodesMappedMock },
      count: 10,
      ...props,
    },
  });
  await screen.findByRole('heading', { level: 2 });
  return rendered;
}

function heading() {
  return screen.getByRole('heading', { level: 2 });
}

function underInfo(row: HTMLElement): HTMLElement {
  return assertDefined(row.querySelector<HTMLElement>('.under-info'), 'no text column in the row');
}

// Trimmed, since the card's heading holds a space, never seen, before its link.
function rowTitles(container: HTMLElement) {
  return listRowNames(container).map((title) => title?.trim());
}

const FIRST_TITLE = '1x01 Freedom Day';
const SECOND_TITLE = "1x02 Holston's Pick";
const THIRD_TITLE = '1x03 Machines';

// Silo's history, which marks 1x01 and 1x02 as watched.
function serveSiloHistory() {
  servePaged({ url: WATCHED_SHOWS_URL, body: WatchedShowsSiloResponseMock });
}

// Under hide the two watched episodes leave; under fade the first of them fades.
const FILTERED = [
  {
    filter: 'hide',
    shown: (container: HTMLElement) => expect(rowTitles(container).at(0)).toBe(THIRD_TITLE),
  },
  {
    filter: 'fade',
    shown: (container: HTMLElement) =>
      expect(fadeCellOf(container, FIRST_TITLE)).toHaveClass('is-faded'),
  },
] as const;

// Holston's Pick, 1x02, aired 5 May 2023 01:00 UTC and runs 48 minutes.
const SECOND = assertDefined(ShowSiloSeasonEpisodesMappedMock.at(1));

function readyWith(episode: EpisodeEntry): Partial<EpisodesBlockProps> {
  return { status: { kind: 'ready', data: [episode] }, count: 1 };
}

describe('component: EpisodesBlock', () => {
  it('should title the block with the count in strong', async () => {
    openAt(SEASON_PATH);
    await renderBlock({ count: 10 });

    expect(heading()).toHaveTextContent('10 Episodes');
    expect(heading().querySelector('strong')).toHaveTextContent('10');
  });

  it('should read Episode for one episode', async () => {
    openAt(SEASON_PATH);
    await renderBlock({ count: 1 });

    expect(heading()).toHaveTextContent('1 Episode');
    expect(heading()).not.toHaveTextContent('Episodes');
  });

  it('should read the label alone while the count is unknown', async () => {
    openAt(SEASON_PATH);
    await renderBlock({ status: LOADING_STATUS, count: undefined });

    expect(heading()).toHaveTextContent(/^Episodes$/);
    expect(heading().querySelector('strong')).toBeNull();
  });

  it('should say so when the season has no episodes', async () => {
    openAt(SEASON_PATH);
    await renderBlock({ status: { kind: 'empty' }, count: 0 });

    expect(screen.getByText('No episodes yet.')).toBeInTheDocument();
  });

  it('should list the episodes by number, lowest first, by default', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();

    expect(rowTitles(container).slice(0, 3)).toEqual([FIRST_TITLE, SECOND_TITLE, THIRD_TITLE]);
  });

  it('should sort the episodes as the URL asks', async () => {
    openAt(`${SEASON_PATH}?episodes=votes,asc`);
    const { container } = await renderBlock();

    expect(rowTitles(container).map((title) => title?.slice(0, 4))).toEqual([
      '1x09',
      '1x07',
      '1x08',
      '1x06',
      '1x05',
      '1x04',
      '1x10',
      '1x03',
      '1x02',
      '1x01',
    ]);
  });

  it('should list Number, Air date, Rating and Votes in the sort menu', async () => {
    stubClientRects();
    openAt(SEASON_PATH);
    await renderBlock();

    await openMenuByClick('Sort: Number', 'Sort by');

    expect(readMenuRows('menuitemradio')).toEqual(['Number', 'Air date', 'Rating', 'Votes']);
  });

  it.each(['number,asc', 'aired,asc', 'rating,desc', 'votes,desc'])(
    'should leave the direction toggle unpressed at %s, its default direction',
    async (sort) => {
      openAt(`${SEASON_PATH}?episodes=${sort}`);
      await renderBlock();

      expect(screen.getByRole('button', { name: 'Sort direction' })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    },
  );

  // The column counts are CSS keyed on these properties.
  it('should lay the rows out one across at every width, with no phone divider', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();

    const grid = posterGrid(container);
    expect(posterGridColumns(grid)).toEqual(['1', '1', '1', '1']);
    expect(grid).toHaveAttribute('data-phone-divider', 'none');
  });

  // The line is CSS keyed on this mark.
  it('should draw a line between two rows', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();

    expect(posterGrid(container)).toHaveAttribute('data-row-lines', 'true');
  });

  // The gaps are CSS keyed on this mark.
  it('should keep the rows apart on phones, as from 768px up', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();

    expect(posterGrid(container)).toHaveAttribute('data-phone-gaps', 'default');
  });

  it('should fade the watched episodes under Fade watched', async () => {
    serveSiloHistory();
    openAt(`${SEASON_PATH}?fade=watched`);
    const { container } = await renderBlock();

    await waitFor(() => expect(fadeCellOf(container, FIRST_TITLE)).toHaveClass('is-faded'));
    expect(fadeCellOf(container, SECOND_TITLE)).toHaveClass('is-faded');
    expect(fadeCellOf(container, THIRD_TITLE)).not.toHaveClass('is-faded');
  });

  it('should hide the watched episodes and keep the count', async () => {
    serveSiloHistory();
    openAt(`${SEASON_PATH}?hide=watched`);
    const { container } = await renderBlock({ count: 10 });

    await waitFor(() => expect(fadeCells(container)).toHaveLength(8));
    expect(rowTitles(container).at(0)).toBe(THIRD_TITLE);
    expect(heading()).toHaveTextContent('10 Episodes');
  });

  // The user's data holds 1x01 as watched, rated and watchlisted.
  it.each([
    { state: 'rated', first: SECOND_TITLE, left: 9 },
    { state: 'watchlisted', first: SECOND_TITLE, left: 9 },
    { state: 'unwatched', first: FIRST_TITLE, left: 2 },
  ])(
    'should judge each episode by its own data under Hide $state',
    async ({ state, first, left }) => {
      serveSiloHistory();
      openAt(`${SEASON_PATH}?hide=${state}`);
      const { container } = await renderBlock();

      await waitFor(() => expect(fadeCells(container)).toHaveLength(left));
      expect(rowTitles(container).at(0)).toBe(first);
    },
  );

  it.each(FILTERED)(
    'should keep the filter under $filter while a watch refetches the history',
    async ({ filter, shown }) => {
      serveSiloHistory();
      openAt(`${SEASON_PATH}?${filter}=watched`);
      const { container } = await renderBlock();
      await waitFor(() => shown(container));
      const refetch = holdRequest({
        method: 'get',
        url: WATCHED_SHOWS_URL,
      });

      await userEvent.click(screen.getByRole('button', { name: 'Mark "Machines" as watched' }));
      await refetch.requested;
      await waitNegativeClaim();

      shown(container);
      refetch.release();
      await waitFor(() => shown(container));
    },
  );

  it("should title the row by its card alone, linked to the episode's page", async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();
    const row = fadeCellOf(container, SECOND_TITLE);

    const title = within(row).getByRole('heading');

    expect(fanartCardOf(row)).toContainElement(title);
    expect(within(title).getByRole('link', { name: SECOND_TITLE })).toHaveAttribute(
      'href',
      '/shows/silo/seasons/1/episodes/2',
    );
  });

  it("should caption the row's card, not its text column, with the episode's type, air time and runtime", async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();
    const row = fadeCellOf(container, FIRST_TITLE);

    expect(captionTags(fanartCardOf(row))).toEqual(['Series Premiere', '5 May 2023 01:00', '1h']);
    expect(underInfo(row)).not.toHaveTextContent('Series Premiere');
  });

  it('should render no type tag on an episode with no type to show', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();
    const row = fadeCellOf(container, SECOND_TITLE);

    expect(captionTags(fanartCardOf(row))).toEqual(['5 May 2023 01:00', '48m']);
  });

  it("should show the episode's overview beside its card, clamped to the image's height, with the counts after it", async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock();
    const info = underInfo(fadeCellOf(container, SECOND_TITLE));

    const overview = assertDefined(info.querySelector<HTMLElement>('.trakt-clamped-text'));
    expect(overview).toHaveTextContent(SECOND.overview);
    expect(overview).toHaveAttribute('data-fit', 'container');
    expect(follows(overview, assertDefined(info.querySelector('.trakt-episode-counts')))).toBe(
      true,
    );
  });

  it('should show the counts alone when the episode has no overview', async () => {
    openAt(SEASON_PATH);
    const { container } = await renderBlock(readyWith({ ...SECOND, overview: '' }));
    const info = underInfo(fadeCellOf(container, SECOND_TITLE));

    expect(info.querySelector('.trakt-clamped-text')).toBeNull();
    expect(info.querySelector('.trakt-episode-counts')).not.toBeNull();
  });

  it("should count each row's own comments, linked to its episode's page of them", async () => {
    openAt(SEASON_PATH);
    await renderBlock();

    const namedHrefs = screen
      .getAllByRole('link', { name: /comments?$/ })
      .map((link) => [spokenParts(link).join(' '), link.getAttribute('href')]);

    expect(namedHrefs).toHaveLength(10);
    expect(namedHrefs.slice(0, 2)).toEqual([
      ['31 comments', '/shows/silo/seasons/1/episodes/1/comments'],
      ['16 comments', '/shows/silo/seasons/1/episodes/2/comments'],
    ]);
  });
});
