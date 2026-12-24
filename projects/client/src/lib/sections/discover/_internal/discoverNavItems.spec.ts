import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { discoverNavItems } from './discoverNavItems.ts';

describe('util: discoverNavItems', () => {
  it.each(
    [
      {
        type: 'show',
        items: [
          { label: 'Trending', href: '/shows/trending', selected: true },
          {
            label: 'Recommendations',
            href: '/shows/recommendations',
            selected: false,
          },
          { label: 'Anticipated', href: '/shows/anticipated', selected: false },
          { label: 'Popular', href: '/shows/popular', selected: false },
          {
            label: 'Favorited',
            href: '/shows/favorited/weekly',
            selected: false,
          },
          { label: 'Watched', href: '/shows/watched/weekly', selected: false },
        ],
      },
      {
        type: 'movie',
        items: [
          { label: 'Trending', href: '/movies/trending', selected: true },
          {
            label: 'Recommendations',
            href: '/movies/recommendations',
            selected: false,
          },
          {
            label: 'Anticipated',
            href: '/movies/anticipated',
            selected: false,
          },
          { label: 'Popular', href: '/movies/popular', selected: false },
          {
            label: 'Favorited',
            href: '/movies/favorited/weekly',
            selected: false,
          },
          {
            label: 'Watched',
            href: '/movies/watched/weekly',
            selected: false,
          },
          {
            label: 'Box Office',
            href: '/movies/boxoffice',
            selected: false,
          },
        ],
      },
    ] as const,
  )(
    "should link the $type lists in Classic's order, the page dropped",
    ({ type, items }) => {
      expect(
        discoverNavItems({
          view: { type, kind: 'trending' },
          url: urlAt(`/${type}s/trending?page=2`),
        }),
      ).toEqual(items);
    },
  );

  it("should select the current list's link", () => {
    const items = discoverNavItems({
      view: { type: 'movie', kind: 'popular' },
      url: urlAt('/movies/popular'),
    });

    expect(items.map(({ label, selected }) => ({ label, selected }))).toEqual([
      { label: 'Trending', selected: false },
      { label: 'Recommendations', selected: false },
      { label: 'Anticipated', selected: false },
      { label: 'Popular', selected: true },
      { label: 'Favorited', selected: false },
      { label: 'Watched', selected: false },
      { label: 'Box Office', selected: false },
    ]);
  });

  it('should select the Box Office link on the box office list', () => {
    const items = discoverNavItems({
      view: { type: 'movie', kind: 'boxoffice' },
      url: urlAt('/movies/boxoffice'),
    });

    expect(items.map(({ href, selected }) => ({ href, selected }))).toEqual([
      { href: '/movies/trending', selected: false },
      { href: '/movies/recommendations', selected: false },
      { href: '/movies/anticipated', selected: false },
      { href: '/movies/popular', selected: false },
      { href: '/movies/favorited/weekly', selected: false },
      { href: '/movies/watched/weekly', selected: false },
      { href: '/movies/boxoffice', selected: true },
    ]);
  });

  it.each(
    [
      ['fade', '?fade=watched'],
      ['hide', '?hide=watched'],
    ] as const,
  )(
    'should keep the eye at %s on every link, its page dropped',
    (_, search) => {
      const items = discoverNavItems({
        view: { type: 'show', kind: 'watched', period: 'monthly' },
        url: urlAt(`/shows/watched/monthly${search}&page=3`),
      });

      expect(items.map(({ href }) => href)).toEqual([
        `/shows/trending${search}`,
        `/shows/recommendations${search}`,
        `/shows/anticipated${search}`,
        `/shows/popular${search}`,
        `/shows/favorited/monthly${search}`,
        `/shows/watched/monthly${search}`,
      ]);
    },
  );

  it('should select the Recommendations link on a recommendations list', () => {
    const items = discoverNavItems({
      view: { type: 'show', kind: 'recommendations' },
      url: urlAt('/shows/recommendations'),
    });

    expect(items.filter(({ selected }) => selected)).toEqual([
      {
        label: 'Recommendations',
        href: '/shows/recommendations',
        selected: true,
      },
    ]);
  });

  it("should carry a period list's period on the Favorited and Watched links, selecting its own", () => {
    const items = discoverNavItems({
      view: { type: 'movie', kind: 'favorited', period: 'daily' },
      url: urlAt('/movies/favorited/daily'),
    });

    expect(
      items.filter(({ label }) => ['Favorited', 'Watched'].includes(label)),
    ).toEqual([
      { label: 'Favorited', href: '/movies/favorited/daily', selected: true },
      { label: 'Watched', href: '/movies/watched/daily', selected: false },
    ]);
  });
});
