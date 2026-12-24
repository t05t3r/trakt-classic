import type { ProgressSortBy } from '$lib/features/progress/PROGRESS_SORTS.ts';
import type { RatingFilter } from '$lib/features/media-actions/RATING_VALUES.ts';
import type { RatingsTypeFilter } from '$lib/features/ratings/RATINGS_TYPES.ts';
import { HISTORY_ITEM_URLS } from '$mocks/data/users/HISTORY_ITEM_URLS.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import type { SearchTypeSegment } from '$lib/requests/models/SearchType.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import type { DiscoverPeriod } from '$lib/requests/models/DiscoverPeriod.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { UrlBuilder } from './UrlBuilder.ts';

describe('util: UrlBuilder', () => {
  describe('dashboard', () => {
    it('should point at the dashboard', () => {
      expect(UrlBuilder.dashboard()).to.equal('/dashboard');
    });
  });

  describe('requests', () => {
    it('should point at the requests page', () => {
      expect(UrlBuilder.requests()).to.equal('/requests');
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.requests).returns.toEqualTypeOf<'/requests'>();
    });
  });

  describe('search', () => {
    it('should point at the search page', () => {
      expect(UrlBuilder.search()).to.equal('/search');
    });

    it.each(
      [
        { type: 'media', url: '/search?query=silo' },
        { type: 'shows', url: '/search/shows?query=silo' },
        { type: 'movies', url: '/search/movies?query=silo' },
        { type: 'people', url: '/search/people?query=silo' },
        { type: 'lists', url: '/search/lists?query=silo' },
      ] as const,
    )('should put the type $type in $url', ({ type, url }) => {
      expect(UrlBuilder.search({ type, query: 'silo' })).toBe(url);
    });

    it('should put a term with no type under Shows & Movies', () => {
      expect(UrlBuilder.search({ query: 'fast & furious' }))
        .toBe('/search?query=fast+%26+furious');
    });

    it('should trim the term', () => {
      expect(UrlBuilder.search({ query: '  silo ' }))
        .toBe('/search?query=silo');
    });

    it('should put the page after the term', () => {
      expect(UrlBuilder.search({ type: 'people', query: 'silo', page: 3 }))
        .toBe('/search/people?query=silo&page=3');
    });

    it('should leave an empty term and page 1 out of the URL', () => {
      expect(UrlBuilder.search({ type: 'lists', query: '', page: 1 }))
        .toBe('/search/lists');
    });

    it.each(
      [
        { watched: 'fade', url: '/search/shows?query=silo&fade=watched' },
        { watched: 'hide', url: '/search/shows?query=silo&hide=watched' },
        { watched: null, url: '/search/shows?query=silo' },
      ] as const,
    )('should keep the eye at $watched in $url', ({ watched, url }) => {
      expect(UrlBuilder.search({ type: 'shows', query: 'silo', watched }))
        .toBe(url);
    });

    it.each(
      [
        { listsType: 'official', url: '/search/lists?type=official&page=2' },
        { listsType: 'personal', url: '/search/lists?type=personal&page=2' },
        { listsType: 'all', url: '/search/lists?page=2' },
      ] as const,
    )(
      'should put the $listsType lists of no term in $url',
      ({ listsType, url }) => {
        expect(UrlBuilder.search({ type: 'lists', listsType, page: 2 }))
          .toBe(url);
      },
    );

    it('should leave the lists type out beside a term', () => {
      const params = { type: 'lists', listsType: 'official' } as const;

      expect(UrlBuilder.search({ ...params, query: 'silo' }))
        .toBe('/search/lists?query=silo');
    });

    it('should put the page before the eye', () => {
      expect(UrlBuilder.search({ query: 'silo', page: 3, watched: 'hide' }))
        .toBe('/search?query=silo&page=3&hide=watched');
    });

    it('should keep every path literal in its type', () => {
      type Path = '/search' | `/search/${SearchTypeSegment}`;

      expectTypeOf(UrlBuilder.search).returns
        .toEqualTypeOf<Path | `${Path}?${string}`>();
    });
  });

  describe('calendar', () => {
    it.each(
      [
        { view: undefined, url: '/calendars' },
        { view: { target: 'my', tab: 'shows-movies' }, url: '/calendars' },
        {
          view: { target: 'my', tab: 'premieres' },
          url: '/calendars/my/premieres',
        },
        {
          view: { target: 'all', tab: 'premieres' },
          url: '/calendars/premieres',
        },
      ] as const,
    )('should point $view at $url', ({ view, url }) => {
      expect(UrlBuilder.calendar(view)).toBe(url);
    });

    it.each(
      [
        {
          view: { target: 'my', tab: 'shows-movies' },
          url: '/calendars/my/shows-movies/2026-07-14',
        },
        {
          view: { target: 'my', tab: 'dvd' },
          url: '/calendars/my/dvd/2026-07-14',
        },
        {
          view: { target: 'all', tab: 'dvd' },
          url: '/calendars/dvd/2026-07-14',
        },
      ] as const,
    )('should point $view at $url from a start', ({ view, url }) => {
      expect(UrlBuilder.calendar({ ...view, start: '2026-07-14' })).toBe(url);
    });

    it.each(
      [
        {
          watched: 'fade',
          url: '/calendars/my/shows-movies/2026-07-14?fade=watched',
        },
        {
          watched: 'hide',
          url: '/calendars/my/shows-movies/2026-07-14?hide=watched',
        },
        { watched: null, url: '/calendars/my/shows-movies/2026-07-14' },
      ] as const,
    )('should keep the eye at $watched in $url', ({ watched, url }) => {
      expect(
        UrlBuilder.calendar({
          target: 'my',
          tab: 'shows-movies',
          start: '2026-07-14',
          watched,
        }),
      ).toBe(url);
    });

    it.each(
      [
        { view: { target: 'my', tab: 'shows-movies' }, url: '/calendars' },
        { view: { target: 'all', tab: 'dvd' }, url: '/calendars/dvd' },
      ] as const,
    )('should keep the eye on $url with no start', ({ view, url }) => {
      expect(UrlBuilder.calendar({ ...view, watched: 'hide' }))
        .toBe(`${url}?hide=watched`);
    });

    it('should take no All · Shows & Movies', () => {
      expectTypeOf({ target: 'all', tab: 'shows-movies' } as const).not
        .toExtend<Parameters<typeof UrlBuilder.calendar>[0]>();
    });
  });

  it('should not build the home route', () => {
    expect(UrlBuilder).not.toHaveProperty('home');
  });

  describe('movie', () => {
    it("should point at the movie's page", () => {
      expect(UrlBuilder.movie('heretic-2024')).to.equal('/movies/heretic-2024');
    });

    it('should type the path as a movie path', () => {
      expectTypeOf(UrlBuilder.movie).returns
        .toEqualTypeOf<`/movies/${string}`>();
    });
  });

  describe('people', () => {
    it("should point at the person's page by slug", () => {
      expect(UrlBuilder.people('joseph-kosinski')).to.equal(
        '/people/joseph-kosinski',
      );
    });

    it('should type the path as a person path', () => {
      expectTypeOf(UrlBuilder.people).returns
        .toEqualTypeOf<`/people/${string}`>();
    });
  });

  describe('discoverList', () => {
    it.each(
      [
        { view: { type: 'show', kind: 'trending' }, url: '/shows/trending' },
        { view: { type: 'movie', kind: 'trending' }, url: '/movies/trending' },
        {
          view: { type: 'show', kind: 'recommendations' },
          url: '/shows/recommendations',
        },
        {
          view: { type: 'movie', kind: 'recommendations' },
          url: '/movies/recommendations',
        },
        { view: { type: 'show', kind: 'popular' }, url: '/shows/popular' },
        { view: { type: 'movie', kind: 'popular' }, url: '/movies/popular' },
        {
          view: { type: 'show', kind: 'anticipated' },
          url: '/shows/anticipated',
        },
        {
          view: { type: 'movie', kind: 'anticipated' },
          url: '/movies/anticipated',
        },
        {
          view: { type: 'movie', kind: 'boxoffice' },
          url: '/movies/boxoffice',
        },
      ] as const,
    )('should point $view.type $view.kind at $url', ({ view, url }) => {
      expect(UrlBuilder.discoverList(view)).toBe(url);
    });

    it.each(
      [
        {
          view: { type: 'show', kind: 'watched', period: 'daily' },
          url: '/shows/watched/daily',
        },
        {
          view: { type: 'show', kind: 'favorited', period: 'weekly' },
          url: '/shows/favorited/weekly',
        },
        {
          view: { type: 'movie', kind: 'watched', period: 'monthly' },
          url: '/movies/watched/monthly',
        },
        {
          view: { type: 'movie', kind: 'favorited', period: 'all' },
          url: '/movies/favorited/all',
        },
      ] as const,
    )('should put the $view.period period in $url', ({ view, url }) => {
      expect(UrlBuilder.discoverList(view)).toBe(url);
    });

    it('should leave page 1 out of the URL', () => {
      const url = UrlBuilder.discoverList({
        type: 'show',
        kind: 'popular',
        page: 1,
      });

      expect(url).toBe('/shows/popular');
    });

    it.each(
      [
        { watched: 'fade', url: '/movies/trending?fade=watched' },
        { watched: 'hide', url: '/movies/trending?hide=watched' },
        { watched: null, url: '/movies/trending' },
      ] as const,
    )('should keep the eye at $watched in $url', ({ watched, url }) => {
      expect(
        UrlBuilder.discoverList({ type: 'movie', kind: 'trending', watched }),
      ).toBe(url);
    });

    it('should put the page before the eye', () => {
      expect(
        UrlBuilder.discoverList({
          type: 'movie',
          kind: 'watched',
          period: 'monthly',
          page: 3,
          watched: 'hide',
        }),
      ).toBe('/movies/watched/monthly?page=3&hide=watched');
    });

    it('should take no show box office', () => {
      expectTypeOf({ type: 'show', kind: 'boxoffice' } as const).not
        .toExtend<Parameters<typeof UrlBuilder.discoverList>[0]>();
    });
  });

  describe('top links', () => {
    type DiscoverPath =
      | '/shows/trending'
      | '/shows/popular'
      | '/shows/anticipated'
      | '/shows/recommendations'
      | `/shows/watched/${DiscoverPeriod}`
      | `/shows/favorited/${DiscoverPeriod}`
      | '/movies/trending'
      | '/movies/popular'
      | '/movies/anticipated'
      | '/movies/recommendations'
      | `/movies/watched/${DiscoverPeriod}`
      | `/movies/favorited/${DiscoverPeriod}`
      | '/movies/boxoffice';

    it('should keep every top-link path literal in its type', () => {
      expectTypeOf(UrlBuilder.dashboard).returns.toEqualTypeOf<'/dashboard'>();
      expectTypeOf(UrlBuilder.discoverList).returns.toEqualTypeOf<
        | DiscoverPath
        | `${DiscoverPath}?${string}`
      >();
      expectTypeOf(UrlBuilder.calendar).returns.toEqualTypeOf<
        | '/calendars'
        | `/calendars/${string}`
        | `/calendars?${string}`
        | `/calendars/${string}?${string}`
      >();
    });
  });

  describe('profile rows', () => {
    it('should point at the signed-in user pages', () => {
      expect([
        UrlBuilder.history.home(),
        UrlBuilder.progress(),
        UrlBuilder.ratings(),
        UrlBuilder.lists.home(),
        UrlBuilder.lists.liked(),
        UrlBuilder.lists.likedOfficial(),
      ]).toEqual([
        '/users/me/history',
        '/users/me/progress',
        '/users/me/ratings',
        '/users/me/lists',
        '/users/me/liked-lists',
        '/users/me/liked-lists/official',
      ]);
    });

    it('should keep every profile-row path literal in its type', () => {
      expectTypeOf(UrlBuilder.history.home).returns
        .toEqualTypeOf<
          | '/users/me/history'
          | '/users/me/history/episodes'
          | '/users/me/history/shows'
          | '/users/me/history/movies'
        >();
      expectTypeOf(UrlBuilder.ratings).returns
        .toEqualTypeOf<
          | '/users/me/ratings'
          | `/users/me/ratings/${RatingsTypeFilter}/${RatingFilter}`
        >();
      expectTypeOf(UrlBuilder.lists.home).returns
        .toEqualTypeOf<'/users/me/lists'>();
      expectTypeOf(UrlBuilder.lists.liked).returns
        .toEqualTypeOf<'/users/me/liked-lists'>();
      expectTypeOf(UrlBuilder.lists.likedOfficial).returns
        .toEqualTypeOf<'/users/me/liked-lists/official'>();
    });
  });

  describe('progress', () => {
    it.each(
      [
        { params: undefined, url: '/users/me/progress' },
        { params: { view: 'watched' }, url: '/users/me/progress' },
        {
          params: { sort: { by: 'added', how: 'asc' } },
          url: '/users/me/progress/watched/added/asc',
        },
        {
          params: { view: 'watched', sort: { by: 'title', how: 'desc' } },
          url: '/users/me/progress/watched/title/desc',
        },
        { params: { view: 'dropped' }, url: '/users/me/progress/dropped' },
        {
          params: { view: 'dropped', sort: { by: 'added', how: 'asc' } },
          url: '/users/me/progress/dropped/added/asc',
        },
        {
          params: { view: 'dropped', sort: { by: 'hidden', how: 'desc' } },
          url: '/users/me/progress/dropped/hidden/desc',
        },
      ] as const,
    )('should build $url', ({ params, url }) => {
      expect(UrlBuilder.progress(params)).toBe(url);
    });

    it.each(
      [
        {
          params: {
            sort: { by: 'added', how: 'asc' },
            hideCompleted: true,
          },
          url: '/users/me/progress/watched/added/asc?hide_completed=true',
        },
        { params: { hideCompleted: false }, url: '/users/me/progress' },
        { params: { show: 180770 }, url: '/users/me/progress?show=180770' },
        {
          params: { view: 'dropped', page: 2 },
          url: '/users/me/progress/dropped?page=2',
        },
        {
          params: {
            sort: { by: 'plays', how: 'desc' },
            hideCompleted: true,
            show: 180770,
            page: 3,
          },
          url:
            '/users/me/progress/watched/plays/desc?hide_completed=true&show=180770&page=3',
        },
      ] as const,
    )('should put the filters of $url in its search', ({ params, url }) => {
      expect(UrlBuilder.progress(params)).toBe(url);
    });

    describe('list filter', () => {
      const parse = (url: string) => new URL(url, 'http://localhost');

      it.each(
        [
          { list: 'watchlist', param: 'me/watchlist' },
          { list: 'favorites', param: 'me/favorites' },
          {
            list: { kind: 'personal', user: 'harry_du_bois', slug: '5678' },
            param: 'harry_du_bois/5678',
          },
          { list: { kind: 'official', id: 2345 }, param: '2345' },
        ] as const,
      )('should narrow the progress to the list $param', ({ list, param }) => {
        const url = parse(UrlBuilder.progress({ list }));

        expect(url.pathname).toBe('/users/me/progress');
        expect(Object.fromEntries(url.searchParams)).toEqual({ list: param });
      });

      it('should keep the list beside the show focus and the page', () => {
        const url = parse(
          UrlBuilder.progress({ list: 'watchlist', show: 180770, page: 2 }),
        );

        expect(Object.fromEntries(url.searchParams)).toEqual({
          list: 'me/watchlist',
          show: '180770',
          page: '2',
        });
      });
    });

    it('should leave page 1 out of the URL', () => {
      expect(UrlBuilder.progress({ view: 'dropped', page: 1 })).toBe(
        '/users/me/progress/dropped',
      );
    });

    it('should keep the path literal in its type', () => {
      type Path =
        | '/users/me/progress'
        | `/users/me/progress/watched/${ProgressSortBy<
          'watched'
        >}/${SortDirection}`
        | '/users/me/progress/dropped'
        | `/users/me/progress/dropped/${ProgressSortBy<
          'dropped'
        >}/${SortDirection}`;

      expectTypeOf(UrlBuilder.progress).returns
        .toEqualTypeOf<Path | `${Path}?${string}`>();
    });
  });

  describe('ratings', () => {
    it.each(
      [
        { name: 'no argument', params: undefined, path: '/users/me/ratings' },
        {
          name: 'both all',
          params: { type: 'all', rating: 'all' },
          path: '/users/me/ratings',
        },
        {
          name: 'the type only',
          params: { type: 'movies' },
          path: '/users/me/ratings/movies/all',
        },
        {
          name: 'the rating only',
          params: { rating: '8' },
          path: '/users/me/ratings/all/8',
        },
        {
          name: 'both set',
          params: { type: 'seasons', rating: '10' },
          path: '/users/me/ratings/seasons/10',
        },
      ] as const,
    )('should build $path from $name', ({ params, path }) => {
      expect(UrlBuilder.ratings(params)).toBe(path);
    });
  });

  describe('history', () => {
    it.each(HISTORY_ITEM_URLS)(
      "should open a $type's plays at Classic's URL",
      ({ type, url }) => {
        expect(UrlBuilder.history.item({ type, id: 12 })).to.equal(url);
      },
    );

    it('should narrow the history to episodes', () => {
      expect(UrlBuilder.history.home('episodes'))
        .to.equal('/users/me/history/episodes');
    });

    it('should narrow the history to shows', () => {
      expect(UrlBuilder.history.home('shows'))
        .to.equal('/users/me/history/shows');
    });

    it('should narrow the history to movies', () => {
      expect(UrlBuilder.history.home('movies'))
        .to.equal('/users/me/history/movies');
    });

    it("should narrow a type's history to a genre from a start date", () => {
      expect(
        UrlBuilder.history.genre({
          type: 'episodes',
          genre: 'science-fiction',
          startAt: '2026-06-07',
        }),
      ).to.equal(
        '/users/me/history/episodes?genres=science-fiction&start_at=2026-06-07',
      );
    });

    it("should keep a genre link's path literal in its type", () => {
      expectTypeOf(UrlBuilder.history.genre).returns.toEqualTypeOf<
        | '/users/me/history/episodes'
        | '/users/me/history/shows'
        | '/users/me/history/movies'
        | `/users/me/history/episodes?${string}`
        | `/users/me/history/shows?${string}`
        | `/users/me/history/movies?${string}`
      >();
    });

    describe('day', () => {
      it('should narrow the history to one day from its start', () => {
        expect(UrlBuilder.history.day(new Date('2026-10-05T12:00:00.000Z')))
          .to.equal('/users/me/history?start_at=2026-10-05&days=1');
      });

      it('should start at the local day east of UTC, not the UTC day', () => {
        setTimeZone('Asia/Tokyo');

        expect(UrlBuilder.history.day(new Date('2026-10-04T15:30:00.000Z')))
          .to.equal('/users/me/history?start_at=2026-10-05&days=1');
      });

      it("should keep a day link's path literal in its type", () => {
        expectTypeOf(UrlBuilder.history.day).returns.toEqualTypeOf<
          '/users/me/history' | `/users/me/history?${string}`
        >();
      });
    });
  });

  describe('landing', () => {
    it('should point at the landing page without params', () => {
      expect(UrlBuilder.landing()).to.equal('/');
    });

    it('should carry only the return path', () => {
      expect(UrlBuilder.landing({ returnTo: '/dashboard' }))
        .to.equal('/?returnTo=%2Fdashboard');
    });

    it('should carry only the error', () => {
      expect(UrlBuilder.landing({ error: 'expired' }))
        .to.equal('/?error=expired');
    });

    it('should encode a return path with its own query', () => {
      expect(UrlBuilder.landing({ returnTo: '/calendar?week=1' }))
        .to.equal('/?returnTo=%2Fcalendar%3Fweek%3D1');
    });

    it('should encode a space in the return path as a plus', () => {
      expect(UrlBuilder.landing({ returnTo: '/search?query=a b' }))
        .to.equal('/?returnTo=%2Fsearch%3Fquery%3Da+b');
    });

    it('should carry the return path and the error together', () => {
      expect(UrlBuilder.landing({ returnTo: '/dashboard', error: 'expired' }))
        .to.equal('/?returnTo=%2Fdashboard&error=expired');
    });
  });

  describe('auth', () => {
    it('should point the login at the return path', () => {
      expect(UrlBuilder.auth.login({ returnTo: '/dashboard' }))
        .to.equal('/auth/login?returnTo=%2Fdashboard');
    });

    it('should encode a login return path with its own query', () => {
      expect(UrlBuilder.auth.login({ returnTo: '/calendar?week=1' }))
        .to.equal('/auth/login?returnTo=%2Fcalendar%3Fweek%3D1');
    });

    it('should encode a space in the login return path as a plus', () => {
      expect(UrlBuilder.auth.login({ returnTo: '/search?query=a b' }))
        .to.equal('/auth/login?returnTo=%2Fsearch%3Fquery%3Da+b');
    });

    it('should point at the OAuth callback', () => {
      expect(UrlBuilder.auth.callback()).to.equal('/auth/callback');
    });

    it('should point at the logout endpoint', () => {
      expect(UrlBuilder.auth.logout()).to.equal('/auth/logout');
    });

    it('should point at the token refresh endpoint', () => {
      expect(UrlBuilder.auth.refresh()).to.equal('/auth/refresh');
    });
  });

  describe('show', () => {
    it('should point at the show page', () => {
      expect(UrlBuilder.show('silo')).to.equal('/shows/silo');
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.show).returns
        .toEqualTypeOf<`/shows/${string}`>();
    });
  });

  describe('episode', () => {
    it('should point at the episode page', () => {
      expect(UrlBuilder.episode('silo', 1, 1)).to.equal(
        '/shows/silo/seasons/1/episodes/1',
      );
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.episode).returns
        .toEqualTypeOf<
          `/shows/${string}/seasons/${number}/episodes/${number}`
        >();
    });
  });

  describe('season', () => {
    it('should point at the season page', () => {
      expect(UrlBuilder.season('silo', 3)).to.equal('/shows/silo/seasons/3');
    });

    it('should support specials (season 0)', () => {
      expect(UrlBuilder.season('silo', 0)).to.equal('/shows/silo/seasons/0');
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.season).returns
        .toEqualTypeOf<`/shows/${string}/seasons/${number}`>();
    });
  });

  describe('title lists', () => {
    const TITLES = [
      { title: UrlBuilder.movie('heretic-2024'), path: '/movies/heretic-2024' },
      { title: UrlBuilder.show('silo'), path: '/shows/silo' },
      { title: UrlBuilder.season('silo', 0), path: '/shows/silo/seasons/0' },
      {
        title: UrlBuilder.episode('silo', 1, 2),
        path: '/shows/silo/seasons/1/episodes/2',
      },
    ];

    it.each(TITLES)(
      "should point at $path's personal lists with no type segment",
      ({ title, path }) => {
        expect(UrlBuilder.titleLists(title)).toBe(`${path}/lists`);
        expect(UrlBuilder.titleLists(title, 'personal')).toBe(`${path}/lists`);
      },
    );

    it.each(['official', 'me', 'all'] as const)(
      'should put the %s type in the path',
      (type) => {
        expect(TITLES.map(({ title }) => UrlBuilder.titleLists(title, type)))
          .toEqual(TITLES.map(({ path }) => `${path}/lists/${type}`));
      },
    );

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.titleLists(UrlBuilder.movie('heretic-2024')))
        .toEqualTypeOf<
          | `/movies/${string}/lists`
          | `/movies/${string}/lists/${'official' | 'all' | 'me'}`
        >();
      expectTypeOf(UrlBuilder.titleLists(UrlBuilder.episode('silo', 1, 2)))
        .toEqualTypeOf<
          | `/shows/${string}/seasons/${number}/episodes/${number}/lists`
          | `/shows/${string}/seasons/${number}/episodes/${number}/lists/${
            | 'official'
            | 'all'
            | 'me'}`
        >();
    });
  });

  describe('lists.watchlist', () => {
    it("should point at the user's watchlist page", () => {
      expect(UrlBuilder.lists.watchlist('me')).to.equal('/users/me/watchlist');
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.lists.watchlist).returns
        .toEqualTypeOf<`/users/${string}/watchlist`>();
    });

    it('should take the user only', () => {
      expectTypeOf(UrlBuilder.lists.watchlist).parameters
        .toEqualTypeOf<[string]>();
    });
  });

  describe('lists.favorites', () => {
    it("should point at the user's favorites page", () => {
      expect(UrlBuilder.lists.favorites('me')).to.equal('/users/me/favorites');
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.lists.favorites).returns
        .toEqualTypeOf<`/users/${string}/favorites`>();
    });

    it('should take the user only', () => {
      expectTypeOf(UrlBuilder.lists.favorites).parameters
        .toEqualTypeOf<[string]>();
    });
  });

  describe('lists.official', () => {
    it('should point at the official list page by its id', () => {
      expect(UrlBuilder.lists.official(1234)).to.equal(
        '/lists/official/1234',
      );
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.lists.official).returns
        .toEqualTypeOf<`/lists/official/${number}`>();
    });

    it('should take the id only', () => {
      expectTypeOf(UrlBuilder.lists.official).parameters
        .toEqualTypeOf<[number]>();
    });
  });

  describe('users.lists', () => {
    it("should point at the user's list page", () => {
      expect(UrlBuilder.users('harry').lists('silos')).to.equal(
        '/users/harry/lists/silos',
      );
    });

    it('should keep the path literal in its type', () => {
      expectTypeOf(UrlBuilder.users('harry').lists).returns
        .toEqualTypeOf<`/users/${string}/lists/${string}`>();
    });

    it('should take the slug only', () => {
      expectTypeOf(UrlBuilder.users('harry').lists).parameters
        .toEqualTypeOf<[string]>();
    });
  });

  describe('external.imdb.season', () => {
    it("should point at the season's episode list on the show's IMDb page", () => {
      expect(UrlBuilder.external.imdb.season('tt14688458', 2)).to.equal(
        'https://www.imdb.com/title/tt14688458/episodes?season=2',
      );
    });

    it("should point the specials at the show's plain episode list", () => {
      expect(UrlBuilder.external.imdb.season('tt14688458', SPECIALS)).to.equal(
        'https://www.imdb.com/title/tt14688458/episodes',
      );
    });
  });

  describe('external.tmdb.season', () => {
    it("should point at the season's TMDB page by the show's id", () => {
      expect(UrlBuilder.external.tmdb.season({ id: '124364', season: 2 }))
        .to.equal('https://www.themoviedb.org/tv/124364/season/2');
    });
  });

  describe('external.tmdb.episode', () => {
    it("should point at the episode's TMDB page by the show's id", () => {
      expect(
        UrlBuilder.external.tmdb.episode({
          id: '124364',
          season: 1,
          episode: 1,
        }),
      ).to.equal('https://www.themoviedb.org/tv/124364/season/1/episode/1');
    });
  });
});
