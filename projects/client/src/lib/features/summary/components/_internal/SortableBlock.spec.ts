import type { TargetCard } from '$lib/features/filters/stores/useEyeJudge.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { HERETIC_ACTIONS_TARGET } from '$mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { MATRIX_ACTIONS_TARGET } from '$mocks/data/media-actions/MATRIX_ACTIONS_TARGET.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { RATED_SEASONS_URL } from '$mocks/data/users/RATED_SEASONS_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { fadeCellOf } from '$test/beds/media/fadeCellOf.ts';
import { fadeCells } from '$test/beds/media/fadeCells.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridColumns } from '$test/beds/media/posterGridColumns.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import SortableBlock from './SortableBlock.svelte';
import type { SortableBlockProps } from './SortableBlockProps.ts';

type ThingCard = TargetCard['card'];
type Thing = { number: number; key: string; name: string } & ThingCard;
type ThingSort = 'number' | 'name';

const PATH = '/things';
const HISTORY_URLS = [WATCHED_MOVIES_URL, WATCHED_SHOWS_URL];

// The user's data holds Beta as watched and rated, and Gamma as watchlisted.
const THINGS: ReadonlyArray<Thing> = [
  {
    number: 2,
    key: 'thing-2',
    name: 'Beta',
    target: HERETIC_ACTIONS_TARGET,
  },
  {
    number: 1,
    key: 'thing-1',
    name: 'Gamma',
    target: MATRIX_ACTIONS_TARGET,
  },
  {
    number: 3,
    key: 'thing-3',
    name: 'Alpha',
    target: { ...MATRIX_ACTIONS_TARGET, id: 999_999 },
  },
];

// Reads a name as the code of its first letter, so a sort by it reads plainly.
const nameValue = ({ name }: Thing) => name.charCodeAt(0);

function apply(
  { items, sort }: { items: ReadonlyArray<Thing>; sort: SortParam<ThingSort> },
) {
  const direction = sort.how === 'asc' ? 1 : -1;
  const valueOf = sort.by === 'name'
    ? nameValue
    : (thing: Thing) => thing.number;
  return items.toSorted((a, b) => (valueOf(a) - valueOf(b)) * direction);
}

const title = createRawSnippet(() => ({ render: () => '<span>Things</span>' }));

const item = createRawSnippet((
  thing: () => Thing,
  card: () => ThingCard,
) => ({
  render: () =>
    `<div><h3>${thing().name}</h3><p>${card().target.title}</p></div>`,
}));

const PROPS: SortableBlockProps<Thing, ThingSort, ThingCard> = {
  title,
  status: { kind: 'ready', data: THINGS },
  emptyText: 'No things.',
  sort: {
    param: 'things',
    sorts: [{ by: 'number', how: 'asc' }, { by: 'name', how: 'desc' }],
    labels: { number: () => 'Number', name: () => 'Name' },
    apply,
  },
  toCard: ({ target }) => ({ target }),
  grid: {
    key: (thing) => thing.key,
    columns: { desktop: 1, tabletLarge: 1, tabletSmall: 1, mobile: 1 },
    phoneDivider: 'none',
    phoneGaps: 'none',
  },
  item,
};

async function renderBlock(
  props: Partial<SortableBlockProps<Thing, ThingSort, ThingCard>> = {},
) {
  const rendered = renderComponent(
    SortableBlock<Thing, ThingSort, ThingCard>,
    { props: { ...PROPS, ...props } },
  );
  await screen.findByRole('heading', { level: 2 });
  return rendered;
}

const block = () => screen.getByRole('region');

describe('component: SortableBlock', () => {
  it('should title the block with its title', async () => {
    openAt(PATH);
    await renderBlock();

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^Things$/);
  });

  it('should list the items in the first sort at its default direction', async () => {
    openAt(PATH);
    await renderBlock();

    expect(listRowNames()).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('should sort the items as the URL asks', async () => {
    openAt(`${PATH}?things=name,asc`);
    await renderBlock();

    expect(listRowNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(screen.getByRole('button', { name: 'Sort: Name' }))
      .toHaveTextContent(/^Sort: Name$/);
  });

  it('should lay the grid out with the columns, key, divider and phone gaps it is given', async () => {
    openAt(PATH);
    const { container } = await renderBlock();

    const grid = posterGrid(container);
    expect(grid).toHaveAttribute('data-phone-divider', 'none');
    expect(grid).toHaveAttribute('data-phone-gaps', 'none');
    expect(posterGridColumns(grid)).toEqual(['1', '1', '1', '1']);
  });

  it('should list the sorts in their order with the selected one checked', async () => {
    stubClientRects();
    openAt(`${PATH}?things=name,asc`);
    await renderBlock();

    await openMenuByClick('Sort: Name', 'Sort by');

    expect(readMenuRows('menuitemradio')).toEqual(['Number', 'Name']);
    expect(readCheckedMenuRow()).toBe('Name');
  });

  it('should align the sort menu to the end of its trigger', async () => {
    stubClientRects();
    openAt(PATH);
    await renderBlock();

    expect(await openMenuByClick('Sort: Number', 'Sort by'))
      .toHaveAttribute('data-align', 'end');
  });

  it('should sort by a chosen entry from its own default direction', async () => {
    stubClientRects();
    openAt(PATH);
    await renderBlock();

    await openMenuByClick('Sort: Number', 'Sort by');
    await pickMenuRadio('Name');

    expect(lastReplace()).toBe(`${PATH}?things=name,desc`);
  });

  it.each([
    {
      search: '',
      sort: 'Number',
      glyph: 'sort-ascending',
      pressed: 'false',
      lit: false,
    },
    {
      search: '?things=name,desc',
      sort: 'Name',
      glyph: 'sort-descending',
      pressed: 'false',
      lit: true,
    },
    {
      search: '?things=number,desc',
      sort: 'Number',
      glyph: 'sort-descending',
      pressed: 'true',
      lit: true,
    },
    {
      search: '?things=name,asc',
      sort: 'Name',
      glyph: 'sort-ascending',
      pressed: 'true',
      lit: true,
    },
  ])(
    'should show $glyph, pressed $pressed, and light the trigger $lit at $search',
    async ({ search, sort, glyph, pressed, lit }) => {
      openAt(`${PATH}${search}`);
      await renderBlock();

      const direction = screen.getByRole('button', { name: 'Sort direction' });
      expect(direction).toHaveAttribute('aria-pressed', pressed);
      expect(glyphClasses(direction)).toEqual([
        expect.stringContaining(`tabler-icon-${glyph}`),
      ]);
      expect(isTriggerChanged(`Sort: ${sort}`)).toBe(lit);
    },
  );

  it('should end the header with the eye, after the sort and its direction', async () => {
    openAt(PATH);
    const { container } = await renderBlock();

    expect(buttonNames(container))
      .toEqual(['Sort: Number', 'Sort direction', 'Fade or hide']);
  });

  it('should reverse the sort from the direction toggle', async () => {
    openAt(PATH);
    await renderBlock();

    await userEvent.click(
      screen.getByRole('button', { name: 'Sort direction' }),
    );

    expect(lastReplace()).toBe(`${PATH}?things=number,desc`);
  });

  it('should hand each cell the card of its own item', async () => {
    openAt(PATH);
    const { container } = await renderBlock();

    expect(fadeCells(container).map(({ textContent }) => textContent))
      .toEqual(['GammaThe Matrix', 'BetaHeretic', 'AlphaThe Matrix']);
  });

  it('should fade the watched items under Fade watched', async () => {
    openAt(`${PATH}?fade=watched`);
    const { container } = await renderBlock();

    await waitFor(() =>
      expect(fadeCellOf(container, 'Beta')).toHaveClass('is-faded')
    );
    expect(fadeCellOf(container, 'Gamma')).not.toHaveClass('is-faded');
  });

  it('should leave the items unfaded without a filter', async () => {
    openAt(PATH);
    const { container } = await renderBlock();

    expect(fadeCellOf(container, 'Beta')).not.toHaveClass('is-faded');
  });

  it('should hide the watched items under Hide watched', async () => {
    openAt(`${PATH}?hide=watched`);
    await renderBlock();

    await waitFor(() => expect(listRowNames()).toEqual(['Gamma', 'Alpha']));
  });

  it('should fade and hide by the states set together', async () => {
    openAt(`${PATH}?fade=rated&hide=watchlisted`);
    const { container } = await renderBlock();

    await waitFor(() => expect(listRowNames()).toEqual(['Beta', 'Alpha']));
    expect(fadeCellOf(container, 'Beta')).toHaveClass('is-faded');
    expect(fadeCellOf(container, 'Alpha')).not.toHaveClass('is-faded');
  });

  it('should keep the header alone when Hide watched hides every item', async () => {
    openAt(`${PATH}?hide=watched`);
    await renderBlock({
      status: { kind: 'ready', data: THINGS.slice(0, 1) },
    });

    await waitFor(() => expect(block()).toHaveAttribute('aria-busy', 'false'));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Things',
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByText('No things.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });

  it('should wait for no store without a filter', async () => {
    for (
      const url of [
        WATCHED_MOVIES_URL,
        DROPPED_URL,
        WATCHLIST_URL,
        RATED_SEASONS_URL,
      ]
    ) holdRequest({ method: 'get', url });
    openAt(PATH);
    await renderBlock();

    expect(block()).toHaveAttribute('aria-busy', 'false');
    expect(listRowNames()).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('should wait only for the store its filter needs', async () => {
    holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
    openAt(`${PATH}?hide=rated`);
    await renderBlock();

    await waitFor(() => expect(listRowNames()).toEqual(['Gamma', 'Alpha']));
  });

  describe.each([
    { filter: 'fade', left: ['Gamma', 'Beta', 'Alpha'], faded: ['Beta'] },
    { filter: 'hide', left: ['Gamma', 'Alpha'], faded: [] },
  ])('under $filter watched', ({ filter, left, faded }) => {
    const expectFiltered = (container: HTMLElement) => {
      expect(listRowNames()).toEqual(left);
      expect(
        left.filter((name) =>
          fadeCellOf(container, name).classList.contains('is-faded')
        ),
      ).toEqual(faded);
    };

    it.each(HISTORY_URLS)(
      'should read loading, with no item, while %s loads',
      async (url) => {
        const history = holdRequest({ method: 'get', url });
        openAt(`${PATH}?${filter}=watched`);
        const { container } = await renderBlock();

        await history.requested;
        await waitNegativeClaim();
        const whileLoading = [
          block().getAttribute('aria-busy'),
          fadeCells(container).length,
        ];
        history.release();

        await waitFor(() => expectFiltered(container));
        expect(whileLoading).toEqual(['true', 0]);
      },
    );

    it.each(HISTORY_URLS)(
      'should read the error of %s, and load it again on Retry',
      async (url) => {
        failOnce(url, rateLimited());
        openAt(`${PATH}?${filter}=watched`);
        const { container } = await renderBlock();

        const retry = await screen.findByRole('button', { name: 'Retry' });
        expect(screen.getByText(/^Trakt is rate limiting you\./))
          .toBeInTheDocument();
        expect(fadeCells(container)).toHaveLength(0);
        await userEvent.click(retry);

        await waitFor(() => expectFiltered(container));
      },
    );
  });

  it('should set a state from the eye menu', async () => {
    stubClientRects();
    openAt(`${PATH}?things=name,asc`);
    await renderBlock();

    await openEyeMenu();
    await pressMenuCheckbox('Hide Watched');

    expect(lastReplace()).toBe(`${PATH}?things=name,asc&hide=watched`);
  });

  it('should say so when there are no items', async () => {
    openAt(PATH);
    await renderBlock({ status: { kind: 'empty' } });

    expect(screen.getByText('No things.')).toBeInTheDocument();
  });
});
