import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { BuiltInListRow } from '#lib/features/lists/stores/useBuiltInListRows.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { OWN_MEDIA_LIST } from '#mocks/data/lists/OWN_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '#mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { SECOND_PERSONAL_MEDIA_LIST } from '#mocks/data/lists/SECOND_PERSONAL_MEDIA_LIST.ts';
import { ExtendedUserSettingsMappedMock } from '#mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { countButtons } from '#test/beds/buttons/countButtons.ts';
import { countFigures } from '#test/beds/buttons/countFigures.ts';
import { spokenParts } from '#test/beds/buttons/spokenParts.ts';
import { ariaLabelsOf } from '#test/beds/dom/ariaLabelsOf.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { captionTag } from '#test/beds/badges/captionTag.ts';
import { listRowNamed } from '#test/beds/lists/listRowNamed.ts';
import { listRowNames } from '#test/beds/lists/listRowNames.ts';
import { progressLinkList } from '#test/beds/lists/progressLinkList.ts';
import { rankBadges } from '#test/beds/media-card/rankBadges.ts';
import { posterStackSources } from '#test/beds/media/posterStackSources.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import ListsIndexRows from './ListsIndexRows.svelte';

type Lists = ReadonlyArray<MediaListSummary>;

const SLUG = ExtendedUserSettingsMappedMock.slug;

const EMPTY = 'No lists here.';

const WATCHLIST_POSTERS = PERSONAL_MEDIA_LIST.posters.slice(0, 2);
const FAVORITES_POSTERS = PERSONAL_MEDIA_LIST.posters.slice(2, 3);

const READY: SectionStatus<Lists> = {
  kind: 'ready',
  data: [SECOND_PERSONAL_MEDIA_LIST, PERSONAL_MEDIA_LIST],
};

type RenderRowsParams = {
  status?: SectionStatus<Lists>;
  watchlist?: BuiltInListRow;
  favorites?: BuiltInListRow;
};

async function renderRows({
  status = READY,
  watchlist = { count: 69, posters: WATCHLIST_POSTERS },
  favorites = { count: 1, posters: FAVORITES_POSTERS },
}: RenderRowsParams = {}) {
  const { userLoaded } = renderComponent(ListsIndexRows, {
    props: {
      builtIns: { watchlist: of(watchlist), favorites: of(favorites) },
      status: of(status),
      empty: EMPTY,
      slug: SLUG,
    },
  });
  await userLoaded;
}

const countIn = (row: HTMLElement) => spokenParts(assertDefined(countButtons(row).at(0)));

const rule = () => assertDefined(document.querySelector('hr'));

const personalLists = () =>
  assertDefined(document.querySelector('.trakt-list-rows-frame .trakt-status-frame'));

describe('section: ListsIndexRows', () => {
  it('should lead with the Built-in rows, then the personal lists in rank order', async () => {
    await renderRows();

    expect(listRowNames()).toEqual(['Watchlist', 'Favorites', 'Watch next', 'Silos']);
  });

  it('should link each Built-in row to its page', async () => {
    await renderRows();

    expect(screen.getByRole('link', { name: 'Watchlist' })).toHaveAttribute(
      'href',
      `/users/${SLUG}/watchlist`,
    );
    expect(screen.getByRole('link', { name: 'Favorites' })).toHaveAttribute(
      'href',
      `/users/${SLUG}/favorites`,
    );
  });

  it('should describe the Built-in rows', async () => {
    await renderRows();

    expect(listRowNamed('Watchlist')).toHaveTextContent(
      'Movies, shows, seasons, and episodes I plan to watch.',
    );
    expect(listRowNamed('Favorites')).toHaveTextContent('My favorite TV shows and movies.');
  });

  it('should credit the Built-in rows to the signed-in user, the avatar linking to the dashboard', async () => {
    await renderRows();

    const watchlist = listRowNamed('Watchlist');

    expect(watchlist).toHaveTextContent('by Harry Du Bois');
    expect(watchlist.querySelector('.owner-avatar-link')).toHaveAttribute('href', '/dashboard');
  });

  it("should show each Built-in row's count and fan", async () => {
    await renderRows();

    expect(countIn(listRowNamed('Watchlist'))).toEqual(['69', 'Items']);
    expect(posterStackSources(listRowNamed('Watchlist'))).toEqual(
      WATCHLIST_POSTERS.map(({ url }) => url.thumb),
    );
    expect(countIn(listRowNamed('Favorites'))).toEqual(['1', 'Item']);
    expect(posterStackSources(listRowNamed('Favorites'))).toEqual(
      FAVORITES_POSTERS.map(({ url }) => url.thumb),
    );
  });

  it("should leave a Built-in row's count blank and its fan empty while not known", async () => {
    await renderRows({ watchlist: {} });

    expect(countFigures(listRowNamed('Watchlist'))).toEqual(['']);
    expect(posterStackSources(listRowNamed('Watchlist'))).toEqual([]);
  });

  it("should show a dash for a Built-in row's count once it failed", async () => {
    await renderRows({ watchlist: { count: null } });

    expect(countFigures(listRowNamed('Watchlist'))).toEqual(['–']);
  });

  it("should tag no row Me, the viewer's own included", async () => {
    await renderRows({ status: { kind: 'ready', data: [OWN_MEDIA_LIST] } });

    expect(screen.queryByText('Me')).toBeNull();
  });

  it('should draw one rule between the Built-in rows and the personal lists', async () => {
    await renderRows();

    expect(document.querySelectorAll('hr')).toHaveLength(1);
    // Directly after the row, whose own line gives way to it.
    expect(listRowNamed('Favorites').nextElementSibling).toBe(rule());
    expect(follows(rule(), listRowNamed('Watch next'))).toBe(true);
  });

  it('should link each personal row to its list, the avatar to the dashboard', async () => {
    await renderRows();

    const row = listRowNamed('Watch next');

    expect(screen.getByRole('link', { name: 'Watch next' })).toHaveAttribute(
      'href',
      '/users/harry_du_bois/lists/watch-next',
    );
    expect(row.querySelector('.owner-avatar-link')).toHaveAttribute('href', '/dashboard');
    expect(countIn(row)).toEqual(['3', 'Items']);
  });

  it('should show the empty text under the Built-in rows when the user has no personal lists', async () => {
    await renderRows({ status: { kind: 'empty' } });

    const empty = screen.getByText(EMPTY);

    expect(listRowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(follows(rule(), empty)).toBe(true);
  });

  it('should read busy under the Built-in rows, with no spinner, while the personal lists load', async () => {
    await renderRows({ status: LOADING_STATUS });

    expect(listRowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(document.querySelector('.trakt-status-frame')).toHaveAttribute('aria-busy', 'true');
    expect(pendingSpinnerOf(document.body)).toBeNull();
  });

  it.each<[string, SectionStatus<Lists>]>([
    ['load', LOADING_STATUS],
    ['fail', FAILED_STATUS],
    ['are none', { kind: 'empty' }],
  ])(
    'should set the state apart from the rule, as the rows are, while the personal lists %s',
    async (_, status) => {
      await renderRows({ status });

      expect(personalLists()).toHaveClass('has-margin');
    },
  );

  it('should leave the personal rows to their own gap', async () => {
    await renderRows();

    expect(personalLists()).not.toHaveClass('has-margin');
  });

  it('should offer a retry when the personal lists fail', async () => {
    const retry = vi.fn();
    await renderRows({ status: { kind: 'error', retry } });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(listRowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(retry).toHaveBeenCalledOnce();
  });

  it("should link each Built-in row to the viewer's progress narrowed to it", async () => {
    await renderRows();

    expect(progressLinkList(listRowNamed('Watchlist'))).toBe('me/watchlist');
    expect(progressLinkList(listRowNamed('Favorites'))).toBe('me/favorites');
  });

  it("should link each personal row to the viewer's progress narrowed to it", async () => {
    await renderRows();

    expect(progressLinkList(listRowNamed('Watch next'))).toBe('harry_du_bois/6789');
    expect(progressLinkList(listRowNamed('Silos'))).toBe('harry_du_bois/5678');
  });

  it("should hold a Built-in row's progress link back while its count is not known", async () => {
    await renderRows({ watchlist: {} });

    expect(progressLinkList(listRowNamed('Watchlist'))).toBeUndefined();
  });

  it.each([
    ['Watchlist', 'list'],
    ['Favorites', 'favorite'],
  ])('should tag the %s row with its name', async (name, color) => {
    await renderRows();

    const tag = captionTag(name);

    expect(listRowNamed(name)).toContainElement(tag);
    expect(tag).toHaveAttribute('data-color', color);
  });

  it('should rank the personal rows in order, the Built-in rows unranked', async () => {
    await renderRows();

    expect(rankBadges(listRowNamed('Watchlist'))).toEqual([]);
    expect(rankBadges(listRowNamed('Favorites'))).toEqual([]);
    expect(rankBadges(listRowNamed('Watch next'))).toEqual(['1']);
    expect(rankBadges(listRowNamed('Silos'))).toEqual(['2']);
  });

  it('should offer Share on every row', async () => {
    await renderRows();

    expect(ariaLabelsOf(screen.getAllByRole('button', { name: /^Share / }))).toEqual([
      'Share "Watchlist"',
      'Share "Favorites"',
      'Share "Watch next"',
      'Share "Silos"',
    ]);
  });
});
