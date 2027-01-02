import { describe, expect, it } from 'vitest';
import { selectedNavItem } from './selectedNavItem.ts';
import { type NavItem, topNavItems } from './topNavItems.ts';

const selectedAt = (pathname: string, hasError = false) =>
  selectedNavItem({ pathname, hasError, items: topNavItems });

const USER_ITEMS: ReadonlyArray<NavItem<'history' | 'lists'>> = [
  {
    key: 'history',
    route: '/users/me/history',
    match: '/users/me/history',
    label: () => '',
  },
  {
    key: 'lists',
    route: '/users/me/lists',
    match: '/users/me/lists',
    label: () => '',
  },
];

describe('selectedNavItem', () => {
  describe('on a page', () => {
    it.each([
      ['/dashboard', 'dashboard'],
      ['/shows', 'shows'],
      ['/shows/trending', 'shows'],
      ['/shows/silo/seasons/1/episodes/3', 'shows'],
      ['/movies/trending', 'movies'],
      ['/movies/top-gun-maverick-2022', 'movies'],
      ['/calendars', 'calendar'],
      ['/calendars/my/shows', 'calendar'],
    ])('should select the link of %s', (pathname, key) => {
      expect(selectedAt(pathname)).toBe(key);
    });

    it.each([
      '/showsx',
      '/dashboards',
      '/users/me/history',
      '/lists/official/marvel',
      '/search',
      '/',
    ])('should select nothing on %s', (pathname) => {
      expect(selectedAt(pathname)).toBeUndefined();
    });
  });

  describe('on an error page', () => {
    it('should select nothing under a family path', () => {
      expect(selectedAt('/shows/unknown-slug', true)).toBeUndefined();
    });

    it('should select nothing at a link route', () => {
      expect(selectedAt('/dashboard', true)).toBeUndefined();
    });
  });

  it('should select the first item whose family matches', () => {
    const items: ReadonlyArray<NavItem> = [
      {
        key: 'dashboard',
        route: '/dashboard',
        match: '/shows',
        label: () => '',
      },
      {
        key: 'shows',
        route: '/shows/trending',
        match: '/shows',
        label: () => '',
      },
    ];

    expect(selectedNavItem({ pathname: '/shows', hasError: false, items }))
      .toBe('dashboard');
  });

  it('should select an item under any of its families', () => {
    const items: ReadonlyArray<NavItem<'lists'>> = [
      {
        key: 'lists',
        route: '/users/me/lists',
        match: ['/users/me/lists', '/users/me/liked-lists'],
        label: () => '',
      },
    ];

    expect(
      ['/users/me/lists', '/users/me/liked-lists/official', '/users/me/liked']
        .map((pathname) =>
          selectedNavItem({ pathname, hasError: false, items })
        ),
    ).toEqual(['lists', 'lists', undefined]);
  });

  it('should select the key of items outside the top links', () => {
    const selected: 'history' | 'lists' | undefined = selectedNavItem({
      pathname: '/users/me/lists/watched',
      hasError: false,
      items: USER_ITEMS,
    });

    expect(selected).toBe('lists');
  });

  describe("on a user's page", () => {
    const select = (pathname: string, slug?: string) =>
      selectedNavItem({ pathname, hasError: false, items: USER_ITEMS, slug });

    it.each([
      '/users/tequila_sunset/lists/watched',
      '/users/me/lists/watched',
    ])("should select the signed-in user's item on %s", (pathname) => {
      expect(select(pathname, 'tequila_sunset')).toBe('lists');
    });

    it("should select the signed-in user's item under a slug the path encodes", () => {
      expect(select('/users/zo%C3%AB/history', 'zoë')).toBe('history');
    });

    it.each([
      '/users/sorry_cop/lists/watched',
      '/users/tequila_sunset_2/lists/watched',
    ])("should select nothing on another user's %s", (pathname) => {
      expect(select(pathname, 'tequila_sunset')).toBeUndefined();
    });

    it("should select nothing on a user's slug before the signed-in slug is known", () => {
      expect(select('/users/tequila_sunset/lists/watched')).toBeUndefined();
    });
  });
});
