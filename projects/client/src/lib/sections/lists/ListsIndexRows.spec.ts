import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { BuiltInListRow } from '$lib/features/lists/stores/useBuiltInListRows.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { SECOND_PERSONAL_MEDIA_LIST } from '$mocks/data/lists/SECOND_PERSONAL_MEDIA_LIST.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { posterStackSources } from '$test/beds/media/posterStackSources.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import ListsIndexRows from './ListsIndexRows.svelte';

type Lists = ReadonlyArray<MediaListSummary>;

const SLUG = ExtendedUserSettingsMappedMock.slug;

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
      slug: SLUG,
    },
  });
  await userLoaded;
}

const rowNamed = (name: string) =>
  assertDefined(
    screen.getByRole('heading', { level: 3, name })
      .closest<HTMLElement>('.trakt-list-row'),
  );

const rowNames = () =>
  screen.getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);

const countIn = (row: HTMLElement) => row.querySelector('.trakt-count-stat');

const rule = () => assertDefined(document.querySelector('hr'));

const personalLists = () =>
  assertDefined(document.querySelector('.lists-index-personal'));

describe('section: ListsIndexRows', () => {
  it('should lead with the Built-in rows, then the personal lists in rank order', async () => {
    await renderRows();

    expect(rowNames()).toEqual([
      'Watchlist',
      'Favorites',
      'Watch next',
      'Silos',
    ]);
  });

  it('should link each Built-in row to its page', async () => {
    await renderRows();

    expect(screen.getByRole('link', { name: 'Watchlist' }))
      .toHaveAttribute('href', `/users/${SLUG}/watchlist`);
    expect(screen.getByRole('link', { name: 'Favorites' }))
      .toHaveAttribute('href', `/users/${SLUG}/favorites`);
  });

  it('should describe the Built-in rows', async () => {
    await renderRows();

    expect(rowNamed('Watchlist')).toHaveTextContent(
      'Movies, shows, seasons, and episodes I plan to watch.',
    );
    expect(rowNamed('Favorites'))
      .toHaveTextContent('My favorite TV shows and movies.');
  });

  it('should credit the Built-in rows to the signed-in user, the avatar linking to the dashboard', async () => {
    await renderRows();

    const watchlist = rowNamed('Watchlist');

    expect(watchlist).toHaveTextContent('by Harry Du Bois');
    expect(watchlist.querySelector('.media-list-row-avatar-link'))
      .toHaveAttribute('href', '/dashboard');
  });

  it("should show each Built-in row's count and fan", async () => {
    await renderRows();

    expect(countIn(rowNamed('Watchlist'))).toHaveTextContent(/^69 Items$/);
    expect(posterStackSources(rowNamed('Watchlist')))
      .toEqual(WATCHLIST_POSTERS.map(({ url }) => url.thumb));
    expect(countIn(rowNamed('Favorites'))).toHaveTextContent(/^1 Items$/);
    expect(posterStackSources(rowNamed('Favorites')))
      .toEqual(FAVORITES_POSTERS.map(({ url }) => url.thumb));
  });

  it("should leave a Built-in row's count blank and its fan empty while not known", async () => {
    await renderRows({ watchlist: { posters: [] } });

    expect(countIn(rowNamed('Watchlist'))).toHaveTextContent(/^Items$/);
    expect(posterStackSources(rowNamed('Watchlist'))).toEqual([]);
  });

  it('should draw a rule between the Built-in rows and the personal lists', async () => {
    await renderRows();

    expect(follows(rowNamed('Favorites'), rule())).toBe(true);
    expect(rowNamed('Favorites')).not.toContainElement(rule());
    expect(follows(rule(), rowNamed('Watch next'))).toBe(true);
  });

  it('should link each personal row to its list, the avatar to the dashboard', async () => {
    await renderRows();

    const row = rowNamed('Watch next');

    expect(screen.getByRole('link', { name: 'Watch next' }))
      .toHaveAttribute('href', '/users/harry_du_bois/lists/watch-next');
    expect(row.querySelector('.media-list-row-avatar-link'))
      .toHaveAttribute('href', '/dashboard');
    expect(countIn(row)).toHaveTextContent(/^3 Items$/);
  });

  it('should say so when the user has no personal lists, under the Built-in rows', async () => {
    await renderRows({ status: { kind: 'empty' } });

    const empty = screen.getByText(
      'You have no personal lists yet. Create one on trakt.tv.',
    );

    expect(rowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(follows(rule(), empty)).toBe(true);
  });

  it('should read busy under the Built-in rows, with no spinner, while the personal lists load', async () => {
    await renderRows({ status: LOADING_STATUS });

    expect(rowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(document.querySelector('.trakt-status-frame'))
      .toHaveAttribute('aria-busy', 'true');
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

      expect(personalLists()).toHaveClass('is-state');
    },
  );

  it('should leave the personal rows to their own gap', async () => {
    await renderRows();

    expect(personalLists()).not.toHaveClass('is-state');
  });

  it('should offer a retry when the personal lists fail', async () => {
    const retry = vi.fn();
    await renderRows({ status: { kind: 'error', retry } });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(rowNames()).toEqual(['Watchlist', 'Favorites']);
    expect(retry).toHaveBeenCalledOnce();
  });
});
