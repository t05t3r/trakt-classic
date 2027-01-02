import { OFFICIAL_LIST_PAGE_PATH } from '#mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { buttonSnippet } from '#test/beds/buttons/buttonSnippet.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import ListRow from './ListRow.svelte';
import type { ListRowProps } from './ListRowProps.ts';

const posters = createRawSnippet(() => ({
  render: () => '<img class="fan" src="/img/poster.webp" alt="" />',
}));

const owner = createRawSnippet(() => ({
  render: () => '<span class="owner">by <b>Dracid</b></span>',
}));

const stats = createRawSnippet(() => ({
  render: () => '<span class="stat">2 Items</span>',
}));

function renderRow(props: Partial<ListRowProps> = {}) {
  return render(ListRow, {
    props: {
      name: 'Top Gun Collection',
      owner,
      description: 'Every Top Gun film.',
      posters,
      stats,
      ...props,
    },
  });
}

describe('component: ListRow', () => {
  it('should link the name to the list', () => {
    renderRow({ href: OFFICIAL_LIST_PAGE_PATH });

    expect(screen.getByRole('link', { name: 'Top Gun Collection' })).toHaveAttribute(
      'href',
      OFFICIAL_LIST_PAGE_PATH,
    );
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

    expect(screen.getByRole('heading', { name: 'Top Gun Collection' })).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('should show the owner under the name, before the description', () => {
    const { container } = renderRow();

    const owner = assertDefined(container.querySelector('.owner'));

    expect(follows(screen.getByRole('heading', { name: 'Top Gun Collection' }), owner)).toBe(true);
    expect(follows(owner, screen.getByText('Every Top Gun film.'))).toBe(true);
  });

  it('should show the description, clamped', () => {
    renderRow({ description: 'Every Top Gun film.' });

    expect(screen.getByText('Every Top Gun film.').closest('.is-clamped')).toBeInTheDocument();
  });

  it('should render no description box for an empty description', () => {
    const { container } = renderRow({ description: '' });

    expect(container.querySelector('.list-row-overview')).toBeNull();
  });

  it('should render the description as Markdown', () => {
    renderRow({ description: 'Every **Top Gun** film.' });

    expect(screen.getByText('Top Gun').tagName).toBe('STRONG');
  });

  it('should clamp the description to the space the row leaves it', () => {
    const { container } = renderRow();

    expect(container.querySelector('.trakt-clamped-text')).toHaveAttribute('data-fit', 'container');
  });

  it('should show the tags after the name', () => {
    const tags = createRawSnippet(() => ({
      render: () => '<span class="tag">Official List</span>',
    }));

    const { container } = renderRow({ tags });

    const name = screen.getByRole('heading', { name: 'Top Gun Collection' });

    expect(follows(name, assertDefined(container.querySelector('.tag')))).toBe(true);
  });

  it('should show the stats under the description', () => {
    const { container } = renderRow();

    expect(
      follows(
        screen.getByText('Every Top Gun film.'),
        assertDefined(container.querySelector('.stat')),
      ),
    ).toBe(true);
  });

  it("should show the actions at the stats row's end, after the stats", () => {
    const actions = buttonSnippet('Share');

    const { container } = renderRow({ actions });

    const stat = assertDefined(container.querySelector('.stat'));
    const action = screen.getByRole('button', { name: 'Share' });

    expect(follows(stat, action)).toBe(true);
    expect(stat.closest('.list-row-stats')).toContainElement(action);
  });

  it('should keep the actions out of the box in which the stats wrap', () => {
    const { container } = renderRow({ actions: buttonSnippet('Share') });

    const figures = assertDefined(container.querySelector('.list-row-figures'));

    expect(figures).toContainElement(container.querySelector('.stat'));
    expect(figures).not.toContainElement(screen.getByRole('button', { name: 'Share' }));
  });

  describe('with a rank', () => {
    const RANK = 4;

    const rankBadge = (container: HTMLElement) => {
      const badge = assertDefined(container.querySelector<HTMLElement>('.trakt-rank-badge'));
      expect(badge.textContent?.trim()).toBe(String(RANK));
      return badge;
    };

    it('should set the rank before the fan link, outside it and the fan', () => {
      const { container } = renderRow({
        rank: RANK,
        href: OFFICIAL_LIST_PAGE_PATH,
      });

      const badge = rankBadge(container);
      const fanLink = assertDefined(container.querySelector('img.fan')?.closest('a'));

      expect(fanLink).not.toContainElement(badge);
      expect(follows(badge, fanLink)).toBe(true);
    });

    it('should set the rank before a plain fan', () => {
      const { container } = renderRow({ rank: RANK });

      expect(follows(rankBadge(container), assertDefined(container.querySelector('img.fan')))).toBe(
        true,
      );
    });

    it('should leave out the rank slot by default', () => {
      const { container } = renderRow();

      expect(container.querySelector('.list-row-rank')).toBeNull();
    });
  });

  it('should render no actions box without actions', () => {
    const { container } = renderRow();

    expect(container.querySelector('.list-row-actions')).toBeNull();
  });
});
