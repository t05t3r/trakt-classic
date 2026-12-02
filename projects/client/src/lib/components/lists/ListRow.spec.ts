import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import ListRow from './ListRow.svelte';
import type { ListRowProps } from './ListRowProps.ts';

const posters = createRawSnippet(() => ({
  render: () => '<img class="fan" src="/img/poster.webp" alt="" />',
}));

const avatar = createRawSnippet(() => ({
  render: () => '<img src="/img/avatar.webp" alt="" />',
}));

function renderRow(props: Partial<ListRowProps> = {}) {
  return render(ListRow, {
    props: {
      name: 'Top Gun Collection',
      owner: 'Official List',
      description: 'Every Top Gun film.',
      count: 2,
      posters,
      avatar,
      ...props,
    },
  });
}

describe('component: ListRow', () => {
  it('should link the name to the list', () => {
    renderRow({ href: OFFICIAL_LIST_PAGE_PATH });

    expect(screen.getByRole('link', { name: 'Top Gun Collection' }))
      .toHaveAttribute('href', OFFICIAL_LIST_PAGE_PATH);
  });

  it('should link the poster fan to the list, out of the tab order', () => {
    const { container } = renderRow({ href: OFFICIAL_LIST_PAGE_PATH });

    const fanLink = container.querySelector('img.fan')?.closest('a');

    expect(fanLink).toHaveAttribute('href', OFFICIAL_LIST_PAGE_PATH);
    expect(fanLink).toHaveAttribute('tabindex', '-1');
  });

  it('should announce one link, the name', () => {
    renderRow({ href: OFFICIAL_LIST_PAGE_PATH });

    expect(screen.getAllByRole('link')).toEqual([
      screen.getByRole('link', { name: 'Top Gun Collection' }),
    ]);
  });

  it('should render the poster fan plain without an href', () => {
    const { container } = renderRow();

    expect(container.querySelector('img.fan')).toBeInTheDocument();
    expect(container.querySelector('a')).toBeNull();
  });

  it('should render the name plain without an href', () => {
    renderRow();

    expect(screen.getByRole('heading', { name: 'Top Gun Collection' }))
      .toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('should show an owner given as a string', () => {
    renderRow({ owner: 'Official List' });

    expect(screen.getByRole('heading', { name: 'Official List' }))
      .toBeInTheDocument();
  });

  it('should show an owner given as a snippet', () => {
    const owner = createRawSnippet(() => ({
      render: () => '<span>by <b>Dracid</b></span>',
    }));

    renderRow({ owner });

    expect(screen.getByRole('heading', { name: 'by Dracid' }))
      .toBeInTheDocument();
  });

  it('should show the item count, grouped, labelled Items', () => {
    renderRow({ count: 1190 });

    expect(countStat('Items')).toHaveTextContent(/^1,190 Items$/);
  });

  it('should show a count of 0 as 0', () => {
    renderRow({ count: 0 });

    expect(countStat('Items')).toHaveTextContent(/^0 Items$/);
  });

  it('should leave the item count blank while it is not known', () => {
    renderRow({ count: undefined });

    expect(countStat('Items')).toHaveTextContent(/^Items$/);
  });

  it('should show the description, clamped', () => {
    renderRow({ description: 'Every Top Gun film.' });

    expect(screen.getByText('Every Top Gun film.').closest('.is-clamped'))
      .toBeInTheDocument();
  });

  it('should render no description box for an empty description', () => {
    const { container } = renderRow({ description: '' });

    expect(container.querySelector('.list-row-overview')).toBeNull();
  });

  it('should take no variant by default', () => {
    const { container } = renderRow();

    expect(container.querySelector('.trakt-list-row'))
      .not.toHaveAttribute('data-variant');
  });

  it("should mark the detail page's variant, which drops the description and the row gap on phones", () => {
    const { container } = renderRow({ variant: 'summary' });

    expect(container.querySelector('.trakt-list-row'))
      .toHaveAttribute('data-variant', 'summary');
  });
});
