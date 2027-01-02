import type { SearchSuggestion } from '#lib/features/search/SearchSuggestion.ts';
import { ExtendedUserSettingsMappedMock } from '#mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import SearchPanelRow from './SearchPanelRow.svelte';

const SILO: SearchSuggestion = {
  key: 'show-1',
  kind: 'show',
  href: '/shows/silo',
  title: 'Silo',
  year: 2023,
  image: undefined,
  chips: ['Drama', 'Science Fiction'],
};

const HUGH: SearchSuggestion = {
  key: 'person-1',
  kind: 'person',
  href: '/people/hugh-grant',
  title: 'Hugh Grant',
  image: undefined,
  chips: ['Age 66', 'Acting'],
};

const QUEUE: SearchSuggestion = {
  key: 'list-1',
  kind: 'list',
  href: '/users/someone/lists/queue',
  title: 'Queue',
  image: undefined,
  owner: { name: 'Some One', slug: 'someone' },
  chips: ['12 Items'],
};

const renderRow = (row: SearchSuggestion, onopen?: () => void) =>
  renderComponent(SearchPanelRow, {
    props: { row, target: { id: 'row-1', class: 'is-highlighted' }, onopen },
  });

const link = () => screen.getByRole('link');

const tags = () =>
  Array.from(link().querySelectorAll('.trakt-caption-tag'), (tag) => [
    tag.textContent?.trim(),
    tag.getAttribute('data-color'),
  ]);

describe('component: SearchPanelRow', () => {
  it.each([
    {
      name: 'a show',
      row: SILO,
      start: /^Silo 2023 Show/,
      expected: [
        ['Show', 'accent'],
        ['Drama', 'generic'],
        ['Science Fiction', 'generic'],
      ],
    },
    {
      name: 'a movie of no known year or genre',
      row: { ...SILO, kind: 'movie', year: undefined, chips: [] } as const,
      start: /^Silo Movie$/,
      expected: [['Movie', 'accent']],
    },
    {
      name: 'a person',
      row: HUGH,
      start: /^Hugh Grant Person/,
      expected: [
        ['Person', 'accent'],
        ['Age 66', 'generic'],
        ['Acting', 'generic'],
      ],
    },
    {
      name: "a user's list",
      row: QUEUE,
      start: /^Queue List Some One/,
      expected: [
        ['List', 'accent'],
        ['Some One', 'light'],
        ['12 Items', 'generic'],
      ],
    },
    {
      name: 'an official list',
      row: { ...QUEUE, kind: 'official', owner: undefined } as const,
      start: /^Queue Official List/,
      expected: [
        ['Official List', 'accent'],
        ['12 Items', 'generic'],
      ],
    },
  ])('should link $name with its tags in order', ({ row, start, expected }) => {
    renderRow(row);

    expect(link()).toHaveAttribute('href', row.href);
    expect(link()).toHaveAccessibleName(start);
    expect(tags()).toEqual(expected);
  });

  it.each([
    { name: "a person's image", row: HUGH, kind: 'person' },
    { name: "a title's image", row: SILO, kind: 'poster' },
    { name: "a list's image", row: QUEUE, kind: 'poster' },
  ])('should draw $name as a $kind', ({ row, kind }) => {
    renderRow(row);

    expect(link().querySelector('.trakt-lazy-image')).toHaveAttribute('data-kind', kind);
  });

  it("should put the day of a birthday on the accent, before the person's chips", () => {
    renderRow({ ...HUGH, birthday: new Date(1960, 8, 9) });

    expect(tags()).toEqual([
      ['Person', 'accent'],
      ['9 Sep', 'accent'],
      ['Age 66', 'generic'],
      ['Acting', 'generic'],
    ]);
    // A date that swaps is a button, which a link may not hold.
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it("should mark the viewer's own list, after its owner", async () => {
    await renderRow({
      ...QUEUE,
      owner: { name: 'Bot', slug: ExtendedUserSettingsMappedMock.slug },
    }).userLoaded;

    expect(tags().slice(1, 3)).toEqual([
      ['Bot', 'light'],
      ['Me', 'me'],
    ]);
  });

  it('should carry the id and the class of its place in the highlight', () => {
    renderRow(SILO);

    expect(link()).toHaveAttribute('id', 'row-1');
    expect(link()).toHaveClass('is-highlighted');
  });

  it.each([
    { way: 'a click', press: () => fireEvent.click(link()), times: 1 },
    {
      way: 'a modified click',
      press: () => fireEvent.click(link(), { ctrlKey: true }),
      times: 1,
    },
    {
      way: 'a middle click',
      press: () => fireEvent(link(), new MouseEvent('auxclick', { button: 1 })),
      times: 1,
    },
    {
      way: 'a right click',
      press: () => fireEvent(link(), new MouseEvent('auxclick', { button: 2 })),
      times: 0,
    },
  ])('should tell of $way $times times', async ({ press, times }) => {
    const onopen = vi.fn();
    renderRow(SILO, onopen);

    await press();

    expect(onopen).toHaveBeenCalledTimes(times);
  });
});
