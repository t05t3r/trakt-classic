import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { fadeCellOf } from '$test/beds/media/fadeCellOf.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridColumns } from '$test/beds/media/posterGridColumns.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import SortableBlock from './SortableBlock.svelte';
import type { SortableBlockProps } from './SortableBlockProps.ts';

type Thing = { number: number; key: string; name: string; isWatched: boolean };
type ThingSort = 'number' | 'name';

const PATH = '/things';

const THINGS: ReadonlyArray<Thing> = [
  { number: 2, key: 'thing-2', name: 'Beta', isWatched: true },
  { number: 1, key: 'thing-1', name: 'Gamma', isWatched: false },
  { number: 3, key: 'thing-3', name: 'Alpha', isWatched: false },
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

const item = createRawSnippet((thing: () => Thing) => ({
  render: () => `<h3>${thing().name}</h3>`,
}));

const PROPS: SortableBlockProps<Thing, ThingSort> = {
  title,
  status: { kind: 'ready', data: THINGS },
  emptyText: 'No things.',
  sort: {
    param: 'things',
    sorts: [{ by: 'number', how: 'asc' }, { by: 'name', how: 'desc' }],
    labels: { number: () => 'Number', name: () => 'Name' },
    apply,
  },
  isWatched: (thing) => thing.isWatched,
  watchedStatus: { kind: 'ready', data: THINGS },
  grid: {
    key: (thing) => thing.key,
    columns: { desktop: 1, tabletLarge: 1, tabletSmall: 1, mobile: 1 },
    phoneDivider: 'none',
    phoneGaps: 'none',
  },
  item,
};

function renderBlock(
  props: Partial<SortableBlockProps<Thing, ThingSort>> = {},
) {
  return render(SortableBlock<Thing, ThingSort>, {
    props: { ...PROPS, ...props },
  });
}

describe('component: SortableBlock', () => {
  it('should title the block with its title', () => {
    openAt(PATH);
    renderBlock();

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^Things$/);
  });

  it('should list the items in the first sort at its default direction', () => {
    openAt(PATH);
    renderBlock();

    expect(listRowNames()).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('should sort the items as the URL asks', () => {
    openAt(`${PATH}?things=name,asc`);
    renderBlock();

    expect(listRowNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(screen.getByRole('button', { name: 'Sort: Name' }))
      .toHaveTextContent(/^Sort: Name$/);
  });

  it('should lay the grid out with the columns, key, divider and phone gaps it is given', () => {
    openAt(PATH);
    const { container } = renderBlock();

    const grid = posterGrid(container);
    expect(grid).toHaveAttribute('data-phone-divider', 'none');
    expect(grid).toHaveAttribute('data-phone-gaps', 'none');
    expect(posterGridColumns(grid)).toEqual(['1', '1', '1', '1']);
  });

  it('should list the sorts in their order with the selected one checked', async () => {
    stubClientRects();
    openAt(`${PATH}?things=name,asc`);
    renderBlock();

    await openMenuByClick('Sort: Name', 'Sort by');

    expect(readMenuRows('menuitemradio')).toEqual(['Number', 'Name']);
    expect(readCheckedMenuRow()).toBe('Name');
  });

  it('should align the sort menu to the end of its trigger', async () => {
    stubClientRects();
    openAt(PATH);
    renderBlock();

    expect(await openMenuByClick('Sort: Number', 'Sort by'))
      .toHaveAttribute('data-align', 'end');
  });

  it('should sort by a chosen entry from its own default direction', async () => {
    stubClientRects();
    openAt(PATH);
    renderBlock();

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
    ({ search, sort, glyph, pressed, lit }) => {
      openAt(`${PATH}${search}`);
      renderBlock();

      const direction = screen.getByRole('button', { name: 'Sort direction' });
      expect(direction).toHaveAttribute('aria-pressed', pressed);
      expect(glyphClasses(direction)).toEqual([
        expect.stringContaining(`tabler-icon-${glyph}`),
      ]);
      expect(isTriggerChanged(`Sort: ${sort}`)).toBe(lit);
    },
  );

  it('should end the header with the eye, after the sort and its direction', () => {
    openAt(PATH);
    const { container } = renderBlock();

    expect(buttonNames(container))
      .toEqual(['Sort: Number', 'Sort direction', 'Filters']);
  });

  it('should reverse the sort from the direction toggle', async () => {
    openAt(PATH);
    renderBlock();

    await userEvent.click(
      screen.getByRole('button', { name: 'Sort direction' }),
    );

    expect(lastReplace()).toBe(`${PATH}?things=number,desc`);
  });

  it('should fade the watched items under Fade watched', () => {
    openAt(`${PATH}?fade=watched`);
    const { container } = renderBlock();

    expect(fadeCellOf(container, 'Beta')).toHaveClass('is-faded');
    expect(fadeCellOf(container, 'Gamma')).not.toHaveClass('is-faded');
  });

  it('should leave the items unfaded without a filter', () => {
    openAt(PATH);
    const { container } = renderBlock();

    expect(fadeCellOf(container, 'Beta')).not.toHaveClass('is-faded');
  });

  it('should hide the watched items under Hide watched', () => {
    openAt(`${PATH}?hide=watched`);
    renderBlock();

    expect(listRowNames()).toEqual(['Gamma', 'Alpha']);
  });

  it('should keep the header alone when Hide watched hides every item', () => {
    openAt(`${PATH}?hide=watched`);
    renderBlock({ isWatched: () => true });

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Things',
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByText('No things.')).toBeNull();
  });

  it('should set the watched filter from the eye menu', async () => {
    stubClientRects();
    openAt(`${PATH}?things=name,asc`);
    renderBlock();

    await openMenuByClick('Filters', 'Filters');
    await pickMenuRadio('Hide watched');

    expect(lastReplace()).toBe(`${PATH}?things=name,asc&hide=watched`);
  });

  it('should say so when there are no items', () => {
    openAt(PATH);
    renderBlock({ status: { kind: 'empty' } });

    expect(screen.getByText('No things.')).toBeInTheDocument();
  });
});
