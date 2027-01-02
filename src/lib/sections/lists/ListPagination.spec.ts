import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ListPagination from './ListPagination.svelte';

describe('section: ListPagination', () => {
  it.each([
    { pages: 'an unknown number of pages', total: undefined },
    { pages: 'one page', total: 1 },
  ])('should draw nothing, its gaps included, for $pages', ({ total }) => {
    const { container } = render(ListPagination, {
      props: { pages: { current: 1, total }, position: 'top' },
    });

    expect(container.querySelector('.trakt-list-pagination')).toBeNull();
  });

  it('should draw the page links past one page, named for their place', () => {
    render(ListPagination, {
      props: { pages: { current: 1, total: 2 }, position: 'bottom' },
    });

    expect(screen.getByRole('navigation', { name: 'Pagination, bottom' }))
      .toBeInTheDocument();
  });
});
