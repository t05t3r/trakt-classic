import type { RecentSearch } from '$lib/features/search/stores/useRecentSearches.ts';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { DEVS_SEARCH } from '$mocks/data/search/DEVS_SEARCH.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { ariaLabelsOf } from '$test/beds/dom/ariaLabelsOf.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { storeRecentSearches } from '$test/beds/store/storeRecentSearches.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import RecentSearches from './RecentSearches.svelte';

const SILO: RecentSearch = { term: 'silo', type: 'media' };
const SILO_PEOPLE: RecentSearch = { term: 'silo', type: 'people' };

const SEARCHES = [SILO, SILO_PEOPLE, DEVS_SEARCH];

function renderRecent(
  { searches = SEARCHES, type = 'media', query = '', field }: {
    searches?: ReadonlyArray<RecentSearch>;
    type?: SearchType;
    query?: string;
    field?: HTMLElement;
  } = {},
) {
  storeRecentSearches(searches);

  return renderComponent(RecentSearches, { props: { type, query, field } });
}

const group = () => screen.getByRole('navigation', { name: 'Recent' });
const queryGroup = () => screen.queryByRole('navigation', { name: 'Recent' });
const links = () => within(group()).getAllByRole('link');
const row = (name: string) => within(group()).getByRole('link', { name });
const remove = (search: string) =>
  within(group()).getByRole('button', {
    name: `Remove ${search} from Recent`,
  });

describe('component: RecentSearches', () => {
  it('should list the searches newest first, each with its type but Shows & Movies', () => {
    renderRecent();

    expect(links().map((link) => link.textContent?.trim())).toEqual([
      'silo',
      'silo in People',
      'devs in Shows',
    ]);
  });

  it('should link each search to its results, replacing only on its own path', () => {
    openAt('/search/people?query=alan&page=2');
    renderRecent({ type: 'people', query: 'alan' });

    expect(links().map((link) => link.getAttribute('href'))).toEqual([
      '/search?query=silo',
      '/search/people?query=silo',
      '/search/shows?query=devs',
    ]);
    expect(
      links().map((link) => link.getAttribute('data-sveltekit-replacestate')),
    ).toEqual([null, '', null]);
  });

  it('should mark the search on screen alone, whatever its letter case', () => {
    renderRecent({ type: 'people', query: 'Silo' });

    expect(links().map((link) => link.getAttribute('aria-current')))
      .toEqual([null, 'page', null]);
  });

  it('should show nothing with no search kept', () => {
    renderRecent({ searches: [] });

    expect(queryGroup()).not.toBeInTheDocument();
  });

  it('should name each remove by the whole text of its row', () => {
    renderRecent();

    expect(
      ariaLabelsOf(within(group()).getAllByRole('button', { name: /^Remove/ })),
    ).toEqual([
      'Remove silo from Recent',
      'Remove silo in People from Recent',
      'Remove devs in Shows from Recent',
    ]);
  });

  it('should draw each remove without a ring', () => {
    renderRecent();

    expect(remove('silo')).toHaveAttribute('data-variant', 'ringless');
  });

  it('should remove only the search whose remove is pressed', async () => {
    renderRecent();

    await userEvent.click(remove('silo in People'));

    expect(links().map((link) => link.textContent?.trim()))
      .toEqual(['silo', 'devs in Shows']);
  });

  describe('the focus after a removal', () => {
    it.each(REMOVALS)(
      'should go to the next search, where removal $removal',
      async ({ emulate }) => {
        renderRecent({ field: mountElement('input') });
        emulate();

        await userEvent.click(remove('silo in People'));

        expect(row('devs in Shows')).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      'should go to the previous search at the end, where removal $removal',
      async ({ emulate }) => {
        renderRecent({ field: mountElement('input') });
        emulate();

        await userEvent.click(remove('devs in Shows'));

        expect(row('silo in People')).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      'should go to the field when no search is left, where removal $removal',
      async ({ emulate }) => {
        const field = mountElement('input');
        renderRecent({ searches: [SILO], field });
        emulate();

        await userEvent.click(remove('silo'));

        expect(queryGroup()).not.toBeInTheDocument();
        expect(field).toHaveFocus();
      },
    );

    it('should follow each removal made from the keyboard, down to the field', async () => {
      const field = mountElement('input');
      renderRecent({ searches: [SILO, DEVS_SEARCH], field });

      remove('silo').focus();
      await userEvent.keyboard('{Enter}');
      expect(row('devs in Shows')).toHaveFocus();

      await userEvent.tab();
      expect(remove('devs in Shows')).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(field).toHaveFocus();
    });
  });
});
