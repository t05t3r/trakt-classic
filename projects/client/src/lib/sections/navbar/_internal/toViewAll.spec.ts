import type { SuggestionsValues } from '$lib/features/search/stores/useSearchSuggestions.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { toViewAll } from './toViewAll.ts';

const HOME = urlAt('/');
const SILO: SuggestionsValues = { type: 'shows', term: 'silo' };
const LISTS: SuggestionsValues = { type: 'lists', term: '' };

describe('util: toViewAll', () => {
  it.each([
    { count: 1, label: 'View all <b>1</b> result' },
    { count: 50, label: 'View all <b>50</b> results' },
    { count: 51, label: 'View all <b>50+</b> results' },
  ])('should count $count results as "$label"', ({ count, label }) => {
    expect(
      toViewAll({
        section: { source: 'results', count },
        values: SILO,
        url: HOME,
      }),
    ).toEqual({
      key: 'view-all:results',
      href: '/search/shows?query=silo',
      replaceState: false,
      label,
      detail: 'in Shows',
    });
  });

  it.each(
    [
      { source: 'personal', label: 'View all <b>popular lists</b>' },
      { source: 'official', label: 'View all <b>official lists</b>' },
    ] as const,
  )('should link the $source lists as "$label"', ({ source, label }) => {
    expect(toViewAll({ section: { source }, values: LISTS, url: HOME }))
      .toEqual({
        key: `view-all:${source}`,
        href: `/search/lists?type=${source}`,
        replaceState: false,
        label,
      });
  });

  it.each(['results', 'trending', 'birthdays'] as const)(
    'should link nothing under the %s with no count',
    (source) => {
      expect(toViewAll({ section: { source }, values: SILO, url: HOME }))
        .toBeUndefined();
    },
  );

  it('should replace the results page it stands on', () => {
    const url = urlAt('/search/shows?query=dark');

    expect(
      toViewAll({
        section: { source: 'results', count: 2 },
        values: SILO,
        url,
      }),
    ).toMatchObject({ href: '/search/shows?query=silo', replaceState: true });
  });
});
