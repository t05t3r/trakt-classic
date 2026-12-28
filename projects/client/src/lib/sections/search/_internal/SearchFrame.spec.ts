import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { storeRecentSearches } from '$test/beds/store/storeRecentSearches.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import SearchFrame from './SearchFrame.svelte';
import type { SearchFrameProps } from './SearchFrameProps.ts';

const children = createRawSnippet(() => ({ render: () => '<p>Results</p>' }));

const controls = createRawSnippet(() => ({
  render: () => '<button>Lists: All lists</button>',
}));

function renderFrame(overrides: Partial<SearchFrameProps> = {}) {
  const onTypeChange = vi.fn();
  const onQueryChange = vi.fn();
  const props: SearchFrameProps = {
    type: 'media',
    query: '',
    onTypeChange,
    onQueryChange,
    children,
    ...overrides,
  };
  const { container, rerender } = renderComponent(SearchFrame, { props });

  return {
    container,
    onTypeChange,
    onQueryChange,
    change: (next: Partial<SearchFrameProps>) =>
      rerender({ ...props, ...next }),
  };
}

const heading = () => screen.getByRole('heading', { level: 1 });
const typeTrigger = (type: string) =>
  screen.getByRole('button', { name: `Type: ${type}` });
const field = () => screen.getByRole('searchbox', { name: 'Search' });
const clear = () => screen.getByRole('button', { name: 'Clear' });
const queryClear = () => screen.queryByRole('button', { name: 'Clear' });
const countOf = (container: HTMLElement) =>
  container.querySelector('.search-count');

describe('component: SearchFrame', () => {
  it('should head the page with its label above the type menu, outside it', () => {
    renderFrame();

    expect(heading()).toHaveAccessibleName('Search results');
    expect(follows(heading(), typeTrigger('Shows & Movies'))).toBe(true);
    expect(heading()).not.toContainElement(typeTrigger('Shows & Movies'));
  });

  it.each(
    [
      ['media', 'Shows & Movies'],
      ['shows', 'Shows'],
      ['movies', 'Movies'],
      ['people', 'People'],
      ['lists', 'Lists'],
    ] as const,
  )('should name its section by the %s type', (type, name) => {
    renderFrame({ type });

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveAccessibleName(name);
  });

  it('should name its section between its label and Recent, whose heading ranks under it', () => {
    storeRecentSearches([{ term: 'silo', type: 'people' }]);
    renderFrame();

    const section = screen.getByRole('heading', { level: 2 });
    const recent = screen.getByRole('heading', { level: 3, name: 'Recent' });
    expect(follows(heading(), section)).toBe(true);
    expect(follows(section, recent)).toBe(true);
    expect(skippedHeadings()).toEqual([]);
  });

  it('should pass the rest of its props to the frame around the results', () => {
    renderFrame({
      controls,
      eye: { states: {}, onChange: NOOP_FN },
      next: { href: '/search?page=2', label: 'Next page' },
    });

    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lists: All lists' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fade or hide' }))
      .toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next page' }))
      .toHaveAttribute('href', '/search?page=2');
  });

  describe('type menu', () => {
    it.each(
      [
        ['media', 'Shows & Movies'],
        ['shows', 'Shows'],
        ['movies', 'Movies'],
        ['people', 'People'],
        ['lists', 'Lists'],
      ] as const,
    )('should show the %s type by its name alone', (type, name) => {
      renderFrame({ type });

      expect(typeTrigger(name)).toHaveTextContent(new RegExp(`^${name}$`));
      expect(typeTrigger(name)).toHaveAttribute('data-variant', 'title');
    });

    it('should list the five types with the shown one checked', async () => {
      stubClientRects();
      renderFrame({ type: 'people' });

      await openMenuByClick('Type: People', 'Type');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Shows & Movies',
        'Shows',
        'Movies',
        'People',
        'Lists',
      ]);
      expect(readCheckedMenuRow()).toBe('People');
    });

    it('should report the picked type', async () => {
      stubClientRects();
      const { onTypeChange } = renderFrame();

      await openMenuByClick('Type: Shows & Movies', 'Type');
      await pickMenuRadio('Lists');

      expect(onTypeChange).toHaveBeenCalledExactlyOnceWith('lists');
    });
  });

  describe('count', () => {
    it.each([
      { count: 1, text: '1 result' },
      { count: 1234, text: '1,234 results' },
    ])('should read "$text"', ({ count, text }) => {
      const { container } = renderFrame({ query: 'silo', count });

      expect(countOf(container)?.textContent?.trim()).toBe(text);
    });

    it.each([
      { scenario: 'at 0', count: 0 },
      { scenario: 'while it is unknown', count: undefined },
    ])('should not show $scenario', ({ count }) => {
      const { container } = renderFrame({ query: 'silo', count });

      expect(countOf(container)).toBeNull();
    });
  });

  it('should keep the count, the field and Recent out of every heading', () => {
    storeRecentSearches([{ term: 'silo', type: 'people' }]);
    const { container } = renderFrame({ query: 'silo', count: 2 });

    const recent = screen.getByRole('link', { name: 'silo in People' });
    [countOf(container), field(), recent].forEach((part) =>
      expect(part?.closest('h1, h2')).toBeNull()
    );
    expect(follows(typeTrigger('Shows & Movies'), field())).toBe(true);
    expect(follows(field(), recent)).toBe(true);
  });

  describe('search field', () => {
    it.each(['a', 'silo'])('should send "%s" only on Enter', async (term) => {
      const { onQueryChange } = renderFrame();

      await userEvent.type(field(), term);
      expect(onQueryChange).not.toHaveBeenCalled();

      await userEvent.keyboard('{Enter}');
      expect(onQueryChange).toHaveBeenCalledExactlyOnceWith(term);
    });

    it('should show the term on screen, and the next one when it changes', async () => {
      const { change } = renderFrame({ query: 'silo' });
      expect(field()).toHaveValue('silo');

      await userEvent.type(field(), ' draft');
      await change({ query: 'devs' });

      expect(field()).toHaveValue('devs');
    });

    it('should empty on its clear, which sends nothing and leaves the focus in it', async () => {
      const { onQueryChange } = renderFrame({ query: 'silo' });

      await userEvent.click(clear());

      expect(field()).toHaveValue('');
      expect(field()).toHaveFocus();
      expect(onQueryChange).not.toHaveBeenCalled();
    });

    it('should have no clear while it is empty', async () => {
      renderFrame();
      expect(queryClear()).not.toBeInTheDocument();

      await userEvent.type(field(), 's');

      expect(clear()).toBeInTheDocument();
    });

    it('should take the focus once the last recent search is removed', async () => {
      storeRecentSearches([{ term: 'silo', type: 'media' }]);
      renderFrame();

      await userEvent.click(
        screen.getByRole('button', { name: 'Remove silo from Recent' }),
      );

      expect(field()).toHaveFocus();
    });
  });
});
