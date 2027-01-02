import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TitleFilter from './TitleFilter.svelte';

function renderFilter(term = '') {
  const set = vi.fn(() => Promise.resolve());
  const terms = { term: valueObservable(term), set };
  renderComponent(TitleFilter, { props: { terms } });

  return { set };
}

beforeEach(() => {
  stubClientRects();
});

describe('section: TitleFilter', () => {
  it('should open a field that says it filters by title', async () => {
    renderFilter();

    await openDialogByClick('Filter by title', 'Filter by title');

    expect(screen.getByRole('textbox', { name: 'Search terms' }))
      .toHaveAccessibleDescription(
        'Only display items with a title matching your search term.',
      );
  });

  it('should name its button with the term that is on', () => {
    renderFilter('silo');

    expect(screen.getByRole('button', { name: 'Filter by title: silo' }))
      .toBeInTheDocument();
  });

  it('should set the applied term', async () => {
    const { set } = renderFilter('silo');

    await applyTerm('Filter by title', 'devs');

    expect(set.mock.calls).toEqual([['devs']]);
  });
});
